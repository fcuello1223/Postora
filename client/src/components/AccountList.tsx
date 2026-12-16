import { AlertCircle, CheckCircle, Plus, Unplug } from "lucide-react";
import { Fragment } from "react";

import { PLATFORMS } from "../assets/assets";

interface AccountListProps {
  accounts: any[];
  onDisconnect: (accountId: string) => Promise<void>;
}

const AccountList = ({ accounts, onDisconnect }: AccountListProps) => {
  const handleDisconnect = async (accountId: string) => {
    const confirm = window.confirm(
      "Are you sure you want to disconnect this account?",
    );
    if (!confirm) {
      return;
    }
    await onDisconnect(accountId);
  };

  if (accounts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center px-6 py-20">
        <div className="size-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
          <Plus className="size-6 text-slate-500 opacity-50" />
        </div>
        <p className="text-slate-700 text-lg">No accounts connected</p>
        <p className="text-slate-400 text-sm text-center max-w-xs mt-1">
          Connect your first social media platform to start scheduling and
          automating your content!
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {accounts.map((account, index) => {
        const platform = PLATFORMS.find(
          (platform) => platform.id === account.platform,
        );
        if (!platform) {
          return null;
        }
        return (
          <div
            key={index}
            className="group bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition-all"
          >
            <div className="size-12 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
              <platform.icon className="size-6 text-slate-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900 truncate">{account.handle}</div>
              <div className="text-slate-500 text-sm mt-0.5">
                {platform.name}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {account.status === "connected" ? (
                <Fragment>
                  <CheckCircle className="size-4 text-emerald-500" />
                  <span className="text-xs text-emerald-600">Connected</span>
                </Fragment>
              ) : (
                <Fragment>
                  <AlertCircle className="size-4 text-amber-500" />
                  <span className="text-xs text-amber-600">Disconnected</span>
                </Fragment>
              )}
            </div>
            <button
              onClick={() => handleDisconnect(account._id)}
              title="Disconnect account"
              className="ml-2 p-1.5 rounded-lg text-slate-300 group-hover:text-red-500 transition-all"
            >
              <Unplug className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default AccountList;
