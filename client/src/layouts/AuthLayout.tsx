import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f5f2]">
      <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8 border border-[#e6ddd5]">
        <Outlet />
      </div>
    </div>
  );
}
