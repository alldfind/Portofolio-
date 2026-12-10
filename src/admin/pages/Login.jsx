
import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Droplets, Lock, Mail } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email atau password tidak valid.");
      setLoading(false);
      return;
    }

    // const { data: admin, error: adminError } = await supabase
    //   .from("admin_users")
    //   .select("user_id")
    //   .eq("user_id", data.user.id)
    //   .maybeSingle();

    //   tes
    const { data: admin, error: adminError } = await supabase
  .from("admin_users")
  .select("user_id")
  .eq("user_id", data.user.id)
  .maybeSingle();

console.log("LOGIN USER ID:", data.user.id);
console.log("ADMIN DATA:", admin);
console.log("ADMIN ERROR:", adminError);

    if (adminError || !admin) {
      await supabase.auth.signOut();
      setError("Akun ini tidak memiliki akses administrator.");
      setLoading(false);
      return;
    }

    navigate("/admin");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050D18] px-5">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-[100px]" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]" />

      <div className="relative w-full max-w-md rounded-3xl border border-cyan-200/15 bg-[#0B1B2B]/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10">
            <Droplets size={32} className="text-cyan-300" />
          </div>

          <h1 className="text-2xl font-bold tracking-widest text-cyan-100">
            EndfL
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Administrator Portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#071525] px-4">
              <Mail size={18} className="text-cyan-300" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full bg-transparent py-3.5 text-white outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#071525] px-4">
              <Lock size={18} className="text-cyan-300" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent py-3.5 text-white outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 py-3.5 font-semibold text-[#061321] transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Enter Dashboard"}
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-slate-500">
          Administration System
        </p>
      </div>
    </div>
  );
}
