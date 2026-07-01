import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../store/auth";

const TITLE_MAP: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/transactions": "Transactions",
  "/analytics": "Analytics",
  "/reports": "Reports",
  "/settings": "Settings",
  "/billing": "Billing",
};

export default function Topbar() {
  const location = useLocation();
  const { user } = useAuth();

  const matchedPath = Object.keys(TITLE_MAP).find((key) =>
    location.pathname.startsWith(key)
  );
  const title = matchedPath ? TITLE_MAP[matchedPath] : "FinTrack";

  return (
    <header className="h-16 px-4 md:px-8 border-b border-[#e5dad3] bg-[#fbf5f1] flex items-center justify-between">
      <div>
        <h1 className="text-lg md:text-xl font-semibold text-[#4a3d35]">{title}</h1>
        <p className="text-xs md:text-sm text-[#8e7a72]">
          Track spending, plan budgets, and stay on top of cash flow.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/transactions"
          className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#c49b86] text-white text-sm hover:bg-[#b58974] transition-colors"
        >
          + New transaction
        </Link>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-[#8e7a72]">Logged in</p>
            <p className="text-sm font-medium text-[#4a3d35]">{user?.name || "User"}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-[#c49b86] flex items-center justify-center text-white text-sm uppercase">
            {(user?.name || "U").slice(0, 2)}
          </div>
        </div>
      </div>
    </header>
  );
}
