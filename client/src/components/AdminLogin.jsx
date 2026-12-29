import { useState } from "react";
import { signInStaff } from "../services/auth.js";

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (!email.trim() || !password) {
        throw new Error("Enter your email and password.");
      }
      const session = await signInStaff(email.trim(), password);
      onLogin(session);
    } catch (loginError) {
      setError(loginError.message || "Staff login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-7rem)] bg-gradient-to-br from-water-50 via-white to-[#e6f5f2] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-water-100 bg-white p-6 shadow-soft sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-water-700">Authorized staff</p>
        <h1 className="mt-2 text-3xl font-black text-water-900">Staff Login</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Sign in to manage AgosCheck water advisories and community reports.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="staff-email">Email</label>
            <input
              autoComplete="email"
              className="field"
              id="staff-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="staff@example.ph"
              type="email"
              value={email}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="staff-password">Password</label>
            <div className="relative">
              <input
                autoComplete="current-password"
                className="field pr-20"
                id="staff-password"
                onChange={(event) => setPassword(event.target.value)}
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-water-800"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {error && <p className="notice-error" role="alert">{error}</p>}
          <button className="button-primary w-full" disabled={loading} type="submit">
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>
      </div>
    </section>
  );
}
