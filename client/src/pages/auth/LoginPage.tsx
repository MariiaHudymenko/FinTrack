import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/auth";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: LoginForm) => {
    setError(null);

    try {
      await login(values.email, values.password);
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const message = err?.response?.data?.message || "Unable to sign in. Please try again.";
      setError(message);
    }
  };

  return (
    <div className="space-y-6 text-[#4a3d35]">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">Welcome back</h2>
        <p className="text-sm text-[#7d675d]">Sign in to access your dashboard</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            {...formRegister("email")}
            className="w-full border border-[#d3c6bd] rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#d8b4a0] focus:outline-none"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            {...formRegister("password")}
            className="w-full border border-[#d3c6bd] rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#d8b4a0] focus:outline-none"
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="text-sm text-red-600">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#c49b86] hover:bg-[#b58974] text-white py-2.5 rounded-lg transition disabled:opacity-70"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-[#7d675d]">
        New here?{" "}
        <Link to="/auth/register" className="font-semibold text-[#a26f5a]">
          Create an account
        </Link>
      </p>
    </div>
  );
}
