"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/useUserStore";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();
  const userData = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth");
        return;
      }

      if (!userData) {
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (data) setUser(data);
      }
    };

    init();
  }, [userData]);

  if (!userData) {
    return (
      <div className="p-4 space-y-4 bg-black min-h-screen">
        <div className="h-6 bg-zinc-800 rounded animate-pulse" />
        <div className="h-40 bg-zinc-800 rounded-2xl animate-pulse" />
        <div className="h-40 bg-zinc-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const plan = userData.plan;

  const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const todayIndex = nowIST.getDay();
  const todayDiet = plan.diet[todayIndex - 1];

  const allTips = [
    "Drink at least 3L water 💧",
    "Sleep 7-8 hours 😴",
    "Avoid sugar & junk 🍔",
    "Stay consistent 🔥",
    "Protein intake is important 💪",
    "Walk daily 🚶",
  ];

  const randomTips = allTips
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.floor(Math.random() * 3) + 2);

  return (
    <div className="min-h-screen text-white relative overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-zinc-900 to-black" />
      <div className="absolute top-[-100px] left-[-50px] w-[300px] h-[300px] bg-purple-600 opacity-30 blur-[120px]" />
      <div className="absolute bottom-[-100px] right-[-50px] w-[300px] h-[300px] bg-indigo-600 opacity-30 blur-[120px]" />

      <div className="relative z-10 p-4 space-y-6 pb-24">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">
            Welcome {userData.name || "User"} 👋
          </h1>
          <p className="text-zinc-400 mt-1">
            Stay consistent. Small steps → big results.
          </p>
        </div>

        <div className="bg-black/60 border border-white/10 p-4 rounded-2xl">
          <p>🎯 Goal: {userData.goal}</p>
          <p>⚖️ Weight: {userData.weight} → {userData.desired_weight}</p>
          <p>🎂 Age: {userData.age}</p>
        </div>

        {/* AI Coach */}
        <div className="rounded-3xl p-[1px] bg-gradient-to-br from-purple-500 to-indigo-500">
          <div className="rounded-3xl p-5 bg-black/60 backdrop-blur-xl">
            <h2 className="text-lg font-semibold mb-2">🤖 AI Coach</h2>
            <p className="text-zinc-300 text-sm">
              You're on track. Keep going 💪
            </p>

            <button
              onClick={() => router.push("/chat")}
              className="w-full mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600"
            >
              Chat with Coach
            </button>
          </div>
        </div>

        {/* 🍽 Today's Diet */}
        <div className="rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 p-5">
          <h2 className="text-lg font-semibold mb-3">
            🥗 {todayDiet.day} Diet
          </h2>

          <div className="space-y-2 text-sm text-zinc-300">
            <p><b>Breakfast:</b> {todayDiet.meals.breakfast}</p>
            <p><b>Lunch:</b> {todayDiet.meals.lunch}</p>
            <p><b>Dinner:</b> {todayDiet.meals.dinner}</p>
            <p><b>Snacks:</b> {todayDiet.meals.snacks}</p>
          </div>
        </div>

        {/* 💡 Tips Block */}
        <div className="rounded-3xl bg-black/60 backdrop-blur-xl border border-white/10 p-5">
          <h2 className="text-lg font-semibold mb-2">💡 Tips</h2>

          <ul className="space-y-1 text-sm text-zinc-400">
            {randomTips.map((tip, i) => (
              <li key={i}>• {tip}</li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}