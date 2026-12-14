import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsPending(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch {
      setError("Invalid username or password.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}

        <label className="block text-sm text-slate-600">
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <label className="block text-sm text-slate-600">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-slate-900 text-white rounded px-4 py-2 disabled:opacity-50"
        >
          {isPending ? "Signing in…" : "Sign in"}
        </button>

        <p className="text-sm text-slate-500">
          No account?{" "}
          <Link to="/register" className="underline">
            Create one
          </Link>
        </p>
      </form>
    </div>
  );
}
