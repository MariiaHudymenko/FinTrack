import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/transactions", label: "Transactions" },
  { to: "/analytics", label: "Analytics" },
  { to: "/reports", label: "Reports" },
  { to: "/settings", label: "Settings" },
  { to: "/billing", label: "Billing" },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-60 bg-[#201617] text-[#f7ebe6] border-r border-[#3a2723]">
      <div className="px-6 py-5 border-b border-[#3a2723]">
        <div className="inline-flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#c49b86] flex items-center justify-center text-[#201617] font-bold">
            F
          </div>
          <div>
            <p className="font-semibold leading-tight">FinTrack</p>
            <p className="text-xs text-[#dec1b7]">AI finance</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/dashboard"}
            className={({ isActive }) =>
              [
                "block px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-[#c49b86] text-[#201617] font-medium"
                  : "text-[#f4dfd3] hover:bg-[#3a2723]",
              ].join(" ")
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-[#3a2723] text-xs text-[#c4a89f]">
        (c) {new Date().getFullYear()} FinTrack
      </div>
    </aside>
  );
}
