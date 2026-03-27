"use client";

import { useState } from "react";
import { useUserStore } from "@/store/useUserStore";

export default function PlanPage() {
  const user = useUserStore((state) => state.user);

  if (!user) {
    return <div className="p-4 text-white">Loading...</div>;
  }

  const plan = user.plan;

  const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const startDate = new Date(user.created_at);
  
  const start = new Date(startDate.toDateString());
  const now = new Date(nowIST.toDateString());
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  const todayIndex = diffDays % 7;

  const [openIndex, setOpenIndex] = useState(todayIndex);
  console.log(start, now, diffDays, todayIndex, openIndex);

  const weekDates = [...Array(7)].map((_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);

    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  });

  return (
    <div className="p-4 space-y-4 text-white bg-black min-h-screen pb-24">
      <h1 className="text-2xl font-bold text-center">Weekly Plan</h1>

      {plan.diet.map((day, i) => (
        <div key={i}>
          <button
            onClick={() => setOpenIndex(i)}
            className="w-full flex justify-between items-center p-4 rounded-xl bg-zinc-900"
          >
            <span>{weekDates[i]}</span>
            <span className={`transition-transform ${
              openIndex === i ? "rotate-180" : ""
            }`}>
              ⌄
            </span>
          </button>

          {openIndex === i && (
            <div className="mt-2 rounded-3xl p-[1px] bg-gradient-to-br from-purple-500 to-indigo-500">
              <div className="rounded-3xl p-4 bg-black/60 backdrop-blur-xl space-y-2">
                <p><b>Breakfast:</b> {plan.diet[i].meals.breakfast}</p>
                <p><b>Lunch:</b> {plan.diet[i].meals.lunch}</p>
                <p><b>Dinner:</b> {plan.diet[i].meals.dinner}</p>
                <p><b>Snacks:</b> {plan.diet[i].meals.snacks}</p>
              </div>
            </div>
          )}
        </div>
      ))}

    </div>
  );
}