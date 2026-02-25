import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../api/authApi";
import { setCredentials } from "../features/auth/authSlice";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Login failed";
};

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [login, { isLoading, error }] = useLoginMutation();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const data = await login({ email, password }).unwrap();
      dispatch(setCredentials(data));
      navigate("/");
    } catch {
      // error already surfaced through RTK query state
    }
  };

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden rounded-3xl bg-slate-950 p-6">
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/20 bg-white/95 p-6 shadow-2xl backdrop-blur">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Login</h1>
        <p className="mb-4 text-sm text-slate-600">Access your real-time commerce dashboard.</p>

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="w-full rounded-md border border-slate-300 p-2"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full rounded-md border border-slate-300 p-2"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-sm text-red-600">{getErrorMessage(error)}</p>}

          <button
            disabled={isLoading}
            className="w-full rounded-md bg-slate-900 p-2 text-white disabled:opacity-60"
            type="submit"
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
