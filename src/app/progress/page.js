"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ProgressPage() {
  const [logs, setLogs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [weight, setWeight] = useState("");

  // ✅ INIT
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user;

      if (!currentUser) return;

      setUser(currentUser);

      const { data: profileData } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", currentUser.id)
        .single();

      setProfile(profileData);

      const { data: weightData } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: true });

      setLogs(weightData || []);
    };

    init();
  }, []);

  // ✅ SAVE (NO DUPLICATE)
  const handleSave = async () => {
    if (!weight || weight <= 0) return alert("Enter valid weight");

    const today = new Date().toDateString();

    const existing = logs.find(
      (l) => new Date(l.created_at).toDateString() === today
    );

    if (existing) {
      await supabase
        .from("weight_logs")
        .update({ weight: Number(weight) })
        .eq("id", existing.id);
    } else {
      await supabase.from("weight_logs").insert([
        {
          user_id: user.id,
          weight: Number(weight),
        },
      ]);
    }

    setShowModal(false);
    setWeight("");

    const { data } = await supabase
      .from("weight_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    setLogs(data || []);
  };

  // ✅ STREAK CALCULATION
  const calculateStreak = () => {
    if (!logs.length) return 0;

    let streak = 1;

    for (let i = logs.length - 1; i > 0; i--) {
      const curr = new Date(logs[i].created_at);
      const prev = new Date(logs[i - 1].created_at);

      const diff =
        (curr - prev) / (1000 * 60 * 60 * 24);

      if (diff <= 1.5) streak++;
      else break;
    }

    return streak;
  };

  const streak = calculateStreak();

  // ✅ GOAL PROGRESS
  let goalProgress = 0;

  if (logs.length && profile) {
    const start = logs[0].weight;
    const current = logs[logs.length - 1].weight;
    const target = Math.abs(start - profile.desired_weight);

    let progress = 0;

    if (profile.goal === "Slim") {
      progress = start - current;
    } else if (profile.goal === "Bulky") {
      progress = current - start;
    } else {
      progress = Math.abs(start - current);
    }

    goalProgress = Math.max(
      0,
      Math.min((progress / target) * 100, 100)
    );
  }

  // ✅ CHART
  const chartData = logs.map((l) => ({
    date: new Date(l.created_at).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
    weight: l.weight,
  }));

  return (
    <div className="min-h-screen text-white bg-black p-4 space-y-6 pb-24">

      <h1 className="text-2xl font-bold text-center">
        Your Progress 📊
      </h1>

      {/* 🔥 STREAK */}
      <div className="bg-black/60 border border-white/10 p-4 rounded-2xl text-center">
        <p className="text-zinc-400 text-sm">🔥 Current Streak</p>
        <p className="text-2xl font-bold">{streak} days</p>
      </div>

      {/* 🎯 GOAL TRACKER */}
      <div className="bg-black/60 border border-white/10 p-4 rounded-2xl">
        <p className="text-zinc-400 text-sm mb-2">
          Goal Progress
        </p>

        <div className="w-full bg-zinc-800 rounded-full h-3">
          <div
            className="bg-purple-600 h-3 rounded-full"
            style={{ width: `${goalProgress}%` }}
          />
        </div>

        <p className="text-sm mt-2">
          {Math.round(goalProgress)}% completed
        </p>
      </div>

      {/* BUTTON */}
      <button
        onClick={() => setShowModal(true)}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600"
      >
        + Log Weight
      </button>

      {/* CHART */}
      <div className="bg-black/60 border border-white/10 p-4 rounded-2xl">
        <h2 className="mb-4 font-semibold">
          Weight Progress
        </h2>

        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#a855f7"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">

          <div className="bg-zinc-900 p-6 rounded-2xl w-[90%] max-w-sm space-y-4">

            <h2 className="text-lg font-semibold">
              Log Weight
            </h2>

            <input
              type="number"
              placeholder="Enter weight"
              className="w-full p-3 rounded-xl bg-black border border-white/10"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="w-full py-2 bg-zinc-700 rounded-xl"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="w-full py-2 bg-purple-600 rounded-xl"
              >
                Save
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}