"use client";

import { useState, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();
  const emailRef = useRef(null);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!email.includes("@")) return "Invalid email";
    if (password.length < 6) return "Password must be 6+ chars";
    return "";
  };

  const checkUserProfile = async (userId) => {
    const { data, error } = await supabase
      .from("users")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (error) return null;
    return data;
  };

  const handleAuth = async () => {
    setError("");
    setSuccess("");

    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);

    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const user = data.user;
      const profile = await checkUserProfile(user.id);

      if (profile) {
        router.push("/");
      } else {
        router.push("/onboarding");
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else {
        setSuccess("Account created. Please login.");
        setEmail("");
        setPassword("");
        setIsLogin(true);
        emailRef.current?.focus();
        setTimeout(() => setSuccess(""), 5000);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    setLoading(false);
  };

  const inputClass = "w-full p-3 rounded-xl bg-black/50 border border-white/10 focus:border-purple-500 outline-none";

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">

      <div className="w-full max-w-sm p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-4">

        <h1 className="text-2xl font-bold text-center">
          {isLogin ? "Login" : "Create Account"}
        </h1>

        <input
          ref={emailRef}
          placeholder="Email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-400 text-sm">{error}</p>}
        {success && <p className="text-green-400 text-sm">{success}</p>}

        <button
          onClick={handleAuth}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 flex justify-center"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isLogin ? "Login" : "Sign Up"}
        </button>

        <p
          className="text-center text-sm text-zinc-400 cursor-pointer"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? "Create account" : "Already have account?"}
        </p>
      </div>
    </div>
  );
}