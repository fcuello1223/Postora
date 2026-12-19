import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { User } from "../models/User.js";

const generateToken = (id: string) => {
  return jwt.sign({ id: id }, process.env.JWT_SECRET || "mysecretkey", {
    expiresIn: "30d",
  });
};

//Register User
//POST /api/user/register
export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      res.status(400).json({ message: "User already exists!" });
      return;
    }
    const salt = await bcrypt.genSalt(10);
    const encryptedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({
      name: name,
      email: email,
      password: encryptedPassword,
    });
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(400).json({ message: "Invalid user data!" });
    }
  } catch (error: any) {
    res
      .status(500)
      .json({ message: error?.message || "Internal server error" });
  }
};

//Login User
//POST /api/user/login
export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email });
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password!" });
    }
  } catch (error: any) {
    res
      .status(500)
      .json({ message: error?.message || "Internal server error" });
  }
};
