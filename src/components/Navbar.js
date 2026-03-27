"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Navbar() {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  const navItem = (icon, route) => (
    <button
      onClick={() => router.push(route)}
      className={`flex flex-col items-center ${
        path === route ? "text-purple-400 px-[10px] py-[5px] bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full" : "p-[5px] text-zinc-500"
      }`}
    >
      {icon}
    </button>
  );

  return (
    <div className="z-10 fixed bottom-4 left-1/2 -translate-x-1/2 w-[92%] bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl flex justify-around items-center py-3">

      {navItem("🏠", "/")}
      {navItem("📋", "/plan")}
      {navItem("📈", "/progress")}
      {navItem("💬", "/chat")}

      {user && (
        <div className="relative">
          <button onClick={() => setOpen(!open)}>⋯</button>

          {open && (
            <div className="absolute bottom-12 right-0 bg-zinc-900 border border-white/10 rounded-xl p-2 space-y-2">
              <button onClick={() => router.push("/profile")} className="block w-full text-left px-3 py-1">
                Profile
              </button>
              <button onClick={handleLogout} className="block w-full text-left px-3 py-1 text-red-400">
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}