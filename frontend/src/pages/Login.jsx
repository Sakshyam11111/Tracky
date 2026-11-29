import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { errorMessage } from "../services/api";
import { Button, ErrorBox, inputClass } from "../components/ui";

export default function Login({ mode = "login" }) {
  const { user, authenticate } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await authenticate(mode, email, password); navigate("/", { replace: true }); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return <div className="flex min-h-screen items-center justify-center p-6">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-2 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 p-2 text-white"><Activity size={22} /></div>
        <span className="text-xl font-bold tracking-tight">Trackly</span>
      </div>
      <div><h1 className="text-xl font-semibold">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-1 text-sm text-slate-500">{isRegister ? "Start with consent-based analytics." : "Sign in to your dashboard."}</p></div>
      <ErrorBox message={error} />
      <input className={inputClass} type="email" required autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={inputClass} type="password" required minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} placeholder={isRegister ? "Password (min 8 characters)" : "Password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      <Button type="submit" disabled={busy} className="w-full">{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</Button>
      <p className="text-center text-sm text-slate-500">
        {isRegister ? <>Already have an account? <Link className="font-medium text-blue-600" to="/login">Sign in</Link></>
          : <>New here? <Link className="font-medium text-blue-600" to="/register">Create an account</Link></>}
      </p>
    </form>
  </div>;
}
