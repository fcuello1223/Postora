import { Request, Response } from "express";

import zernio from "../config/zernio.js";

import { AuthRequest } from "../middlewares/authMiddleware.js";

import { Account } from "../models/Account.js";
import { User } from "../models/User.js";

//Helper function to ensure user has a Zernio profile
const getOrCreateZernioProfile = async (user: any): Promise<string> => {
  try {
    const result = await zernio.profiles.listProfiles();
    const data = result.data as any;

    const profiles: any[] = Array.isArray(data)
      ? data
      : data?.profiles || data?.data || [];
    
    if (profiles.length > 0) {
      const profileId = profiles[0]._id || profiles[0].id;
      await User.findByIdAndUpdate(user._id, { zernioProfileId: profileId });
      return profileId;
    }

    const createResult = await zernio.profiles.createProfile({
      body: { name: `${user.name || user.email}'s workspace` } as any,
    });

    const createdProfile =
      (createResult.data as any)?.profile || createResult.data;
    
    const profileId = createdProfile?._id || createdProfile.id;

    if (!profileId) {
      throw new Error("Failed to create Zernio profile (no ID returned)");
    }

    await User.findByIdAndUpdate(user._id, { zernioProfileId: profileId });

    return profileId;
  } catch (error: any) {
    console.error("getOrCreateZernioProfile Error", error?.message || error);
    throw error;
  }
};

//Generate OAuth authorization URL
//GET /api/oauth/:platform/url
export const generateAuthUrl = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { platform } = req.params;
    const profileId = await getOrCreateZernioProfile(req.user);
    const origin = req.headers.origin;
    const redirectUrl = `${origin}/accounts`;
    const result = await zernio.connect.getConnectUrl({
      path: { platform: platform as any },
      query: {
        profileId: profileId,
        redirect_url: redirectUrl,
      },
    });
    const data = result.data as any;
    console.log("getConnectUrl response: ", JSON.stringify(data, null, 2));
    const authUrl = data.authUrl;
    if (!authUrl) {
      throw new Error(
        `Zernio returned no authUrl. Full response: ${JSON.stringify(data)}`,
      );
    }
    res.json({ url: authUrl });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: error?.message || "Internal server error" });
  }
};

//Sync connected accounts from Zernio into MongoDB
//GET /api/oauth/sync
export const syncAccounts = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const profileId = getOrCreateZernioProfile(req.user);

    const result = await zernio.accounts.listAccounts({
      query: { profileId: profileId } as any,
    });

    const data = result.data as any;

    const zernioAccounts: any[] =
      data?.accounts || (Array.isArray(data) ? data : []);

    const supportedPlatforms = ["twitter", "linkedin", "facebook", "instagram"];

    const syncedAccounts = [];

    for (const zernioAccount of zernioAccounts) {
      const zernioAccountId = zernioAccount._id || zernioAccount.id;

      if (!zernioAccountId) {
        console.warn("Skipping account with no ID: ", zernioAccount);
        continue;
      }

      const rawPlatform = (
        zernioAccount.platform ||
        zernioAccount.type ||
        ""
      ).toLowerCase();
      const normalizedPlatform = supportedPlatforms.find((platform) =>
        rawPlatform.includes(platform),
      );

      if (!normalizedPlatform) {
        console.log(`Skipping unsupported platform: ${rawPlatform}`);
        continue;
      }

      const account = await Account.findByIdAndUpdate(
        {
          zernioAccountId: zernioAccountId,
        },
        {
          user: req.user._id,
          platform: normalizedPlatform,
          handle:
            zernioAccount.username ||
            zernioAccount.name ||
            zernioAccount.handle ||
            "Unknown",
          zernioAccountId: zernioAccountId,
          status: "connected",
          avatarUrl:
            zernioAccount.avatarUrl ||
            zernioAccount.picture ||
            zernioAccount.profile_image_url,
        },
        {
          upsert: true,
          returnDocument: "after",
        },
      );

      syncedAccounts.push(account);

      res.json(syncedAccounts);
    }
  } catch (error: any) {
    res
      .status(500)
      .json({ message: error?.message || "Internal server error" });
  }
};
