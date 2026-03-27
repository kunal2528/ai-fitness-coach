"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function Onboarding() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    age: "",
    weight: "",
    desiredWeight: "",
    goal: "",
    dietType: "",
    workoutType: "",
    exercise: "",
    likedFood: "",
    dislikedFood: "",
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name) e.name = "Required";
    if (!form.age) e.age = "Required";
    if (!form.weight) e.weight = "Required";
    if (!form.desiredWeight) e.desiredWeight = "Required";
    if (!form.goal) e.goal = "Required";
    if (!form.dietType) e.dietType = "Required";
    if (!form.workoutType) e.workoutType = "Required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    const res = await api.post("/generate-plan", {
      age: form.age,
      weight: form.weight,
      goal: form.goal,
      dietType: form.dietType,
    });

    await supabase.from("users").insert([{
      user_id: user.id,
      name: form.name,
      age: Number(form.age),
      weight: Number(form.weight),
      desired_weight: Number(form.desiredWeight),
      goal: form.goal,
      diet_type: form.dietType,
      workout_type: form.workoutType,
      exercise_frequency: form.exercise
        ? `${form.exercise} days/week`
        : null,
      liked_food: form.likedFood,
      disliked_food: form.dislikedFood,
      plan: res.data.data,
    }]);

    router.push("/");
  };

  const input =
    "w-full p-3 rounded-xl bg-black/50 border border-white/10 focus:border-purple-500 outline-none";

  return (
    <div className="min-h-screen bg-black text-white p-4 flex justify-center">

      <div className="w-full max-w-md space-y-5">

        <h1 className="text-2xl font-bold text-center">
          Your path to get fit 💪
        </h1>

        {/* REQUIRED */}
        {[
          ["name", "Name"],
          ["age", "Age"],
          ["weight", "Current Weight"],
          ["desiredWeight", "Desired Weight"],
        ].map(([key, label]) => (
          <div key={key}>
            <label>{label} <span className="text-red-400">*</span></label>
            <input
              className={input}
              value={form[key]}
              onChange={(e) =>
                setForm({ ...form, [key]: e.target.value })
              }
            />
            {errors[key] && (
              <p className="text-red-400 text-sm">{errors[key]}</p>
            )}
          </div>
        ))}

        {/* SELECTS */}
        <select className={input} onChange={(e)=>setForm({...form,goal:e.target.value})}>
          <option value="">Goal *</option>
          <option>Slim</option>
          <option>Bulky</option>
          <option>Fit</option>
        </select>

        <select className={input} onChange={(e)=>setForm({...form,dietType:e.target.value})}>
          <option value="">Diet *</option>
          <option>veg</option>
          <option>non-veg</option>
        </select>

        <select className={input} onChange={(e)=>setForm({...form,workoutType:e.target.value})}>
          <option value="">Workout *</option>
          <option>Home</option>
          <option>Gym</option>
          <option>Yoga</option>
          <option>Walk</option>
        </select>

        {/* OPTIONAL */}
        <input
          type="number"
          min="0"
          max="7"
          placeholder="Exercise days (0-7)"
          className={input}
          onChange={(e)=>setForm({...form,exercise:e.target.value})}
        />

        <input placeholder="Liked food (optional)" className={input}
          onChange={(e)=>setForm({...form,likedFood:e.target.value})}
        />

        <input placeholder="Disliked food (optional)" className={input}
          onChange={(e)=>setForm({...form,dislikedFood:e.target.value})}
        />

        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 flex justify-center"
        >
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
            : "Generate Plan"}
        </button>

      </div>
    </div>
  );
}