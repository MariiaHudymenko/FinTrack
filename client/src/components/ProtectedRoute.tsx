import { Navigate } from "react-router-dom";
import type { ReactElement } from "react";
import { useAuth } from "../store/auth";

export default function ProtectedRoute({ children }: { children: ReactElement }) {
  const { token, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!token) return <Navigate to="/auth/login" replace />;

  return children;
}
