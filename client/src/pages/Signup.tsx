import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useSignupMutation } from "../api/authApi";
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

  return "Signup failed";
};

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [signup, { isLoading, error }] = useSignupMutation();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const data = await signup({ name, email, password }).unwrap();
      dispatch(setCredentials(data));
      navigate("/");
    } catch {
      // error already surfaced through RTK query state
    }
  };

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden rounded-3xl bg-indigo-950 p-6">
      <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-fuchsia-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-cyan-400/25 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/20 bg-white/95 p-6 shadow-2xl backdrop-blur">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Signup</h1>
        <p className="mb-4 text-sm text-slate-600">Create your customer/admin account.</p>

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="w-full rounded-md border border-slate-300 p-2"
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            {isLoading ? "Creating account..." : "Signup"}
          </button>
        </form>
      </div>
    </div>
  );
}
