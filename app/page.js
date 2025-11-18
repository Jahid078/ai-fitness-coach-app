"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import jsPDF from "jspdf";

const defaultProfile = {
  name: "",
  age: "",
  gender: "Male",
  height: "",
  weight: "",
  goal: "Weight Loss",
  level: "Beginner",
  location: "Home",
  diet: "Veg",
  medicalHistory: "",
  stressLevel: "Medium"
};

export default function Home() {
  const [profile, setProfile] = useState(defaultProfile);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState("");
  const [theme, setTheme] = useState("dark");
  const [audioUrl, setAudioUrl] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [activeSection, setActiveSection] = useState("workout");

  useEffect(() => {
    const last = localStorage.getItem("fitness-plan");
    if (last) {
      const parsed = JSON.parse(last);
      setProfile(parsed.profile || defaultProfile);
      setPlan(parsed.plan || null);
      setQuote(parsed.quote || "");
    }
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    if (plan) {
      localStorage.setItem(
        "fitness-plan",
        JSON.stringify({ profile, plan, quote })
      );
    }
  }, [plan, profile, quote]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      if (theme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleGeneratePlan = async () => {
    setLoading(true);
    setImageUrl(null);
    setAudioUrl(null);
    try {
      const res = await axios.post("/api/generate-plan", { profile });
      setPlan(res.data);
      setQuote(res.data.motivationQuote || "");
    } catch (err) {
      console.error(err);
      alert("Failed to generate plan. Check your API keys on the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleReadSection = async (section) => {
    if (!plan) return;
    setActiveSection(section);
    const text =
      section === "workout"
        ? plan.workoutSummary || JSON.stringify(plan.workoutPlan)
        : plan.dietSummary || JSON.stringify(plan.dietPlan);
    try {
      const res = await axios.post("/api/tts", { text }, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      const audio = new Audio(url);
      audio.play();
    } catch (err) {
      console.error(err);
      alert("Failed to generate voice. Check your ElevenLabs API key.");
    }
  };

  const handleGenerateImage = async (prompt) => {
    try {
      const res = await axios.post("/api/generate-image", { prompt });
      setImageUrl(res.data.url);
    } catch (err) {
      console.error(err);
      alert("Failed to generate image. Check your image API key.");
    }
  };

  const handleExportPDF = () => {
    if (!plan) return;
    const doc = new jsPDF();
    let y = 10;

    doc.setFontSize(16);
    doc.text("AI Fitness Coach Plan", 10, y);
    y += 8;

    doc.setFontSize(12);
    doc.text(`Name: ${profile.name || "N/A"}`, 10, y);
    y += 6;
    doc.text(
      `Age: ${profile.age || "-"} | Gender: ${profile.gender} | Goal: ${profile.goal}`,
      10,
      y
    );
    y += 8;

    doc.text("Workout Plan:", 10, y);
    y += 6;

    plan.workoutPlan.forEach((day) => {
      doc.text(`${day.day}:`, 10, y);
      y += 5;
      day.exercises.forEach((ex) => {
        const line = `- ${ex.name} | ${ex.sets} sets x ${ex.reps} reps | Rest: ${ex.rest}`;
        doc.text(line, 12, y);
        y += 5;
        if (y > 270) {
          doc.addPage();
          y = 10;
        }
      });
      y += 3;
    });

    if (y > 260) {
      doc.addPage();
      y = 10;
    }

    doc.text("Diet Plan:", 10, y);
    y += 6;
    plan.dietPlan.forEach((meal) => {
      const line = `${meal.type}: ${meal.description}`;
      doc.text(line, 10, y);
      y += 5;
      if (y > 270) {
        doc.addPage();
        y = 10;
      }
    });

    doc.save("ai-fitness-plan.pdf");
  };

  const themeClasses =
    "min-h-screen flex justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50";

  return (
    <main className={themeClasses}>
      <div className="w-full max-w-6xl grid md:grid-cols-[1.2fr,1.1fr] gap-6">
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur p-5 md:p-6 shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
              AI Fitness Coach
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setTheme((t) => (t === "dark" ? "light" : "dark"))
                }
                className="px-3 py-1 text-xs rounded-full border border-slate-600 bg-slate-800 hover:bg-slate-700"
              >
                {theme === "dark" ? "☀ Light" : "🌙 Dark"}
              </button>
            </div>
          </div>
          <p className="text-xs md:text-sm text-slate-300 mb-4">
            Fill your details and let AI craft a personalized{" "}
            <span className="font-semibold text-emerald-400">
              workout & diet plan
            </span>{" "}
            for you.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs md:text-sm">
            <div>
              <label className="block text-slate-300 mb-1">Name</label>
              <input
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Age</label>
              <input
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
                name="age"
                value={profile.age}
                onChange={handleChange}
                type="number"
                min="10"
                max="80"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Gender</label>
              <select
                name="gender"
                value={profile.gender}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Height (cm)
              </label>
              <input
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
                name="height"
                value={profile.height}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Weight (kg)
              </label>
              <input
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
                name="weight"
                value={profile.weight}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Goal</label>
              <select
                name="goal"
                value={profile.goal}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Weight Loss</option>
                <option>Muscle Gain</option>
                <option>Fat Loss & Toning</option>
                <option>General Fitness</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Fitness Level
              </label>
              <select
                name="level"
                value={profile.level}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Workout Location
              </label>
              <select
                name="location"
                value={profile.location}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Home</option>
                <option>Gym</option>
                <option>Outdoor</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Diet Preference
              </label>
              <select
                name="diet"
                value={profile.diet}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Veg</option>
                <option>Non-Veg</option>
                <option>Vegan</option>
                <option>Keto</option>
              </select>
            </div>
            <div className="col-span-2 md:col-span-3">
              <label className="block text-slate-300 mb-1 text-xs">
                Medical History (optional)
              </label>
              <textarea
                name="medicalHistory"
                value={profile.medicalHistory}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5 text-xs"
                placeholder="E.g. knee pain, back issues, diabetes etc."
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">
                Stress Level
              </label>
              <select
                name="stressLevel"
                value={profile.stressLevel}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-2 py-1.5"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="px-4 py-2 rounded-2xl bg-emerald-500 text-slate-950 font-semibold text-xs md:text-sm shadow hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Generating plan..." : "Generate AI Plan"}
            </button>
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="px-4 py-2 rounded-2xl border border-slate-600 text-xs md:text-sm hover:bg-slate-800"
            >
              🔁 Regenerate Plan
            </button>
            <button
              onClick={handleExportPDF}
              disabled={!plan}
              className="px-4 py-2 rounded-2xl border border-slate-600 text-xs md:text-sm hover:bg-slate-800 disabled:opacity-50"
            >
              📄 Export as PDF
            </button>
          </div>

          {quote && (
            <div className="mt-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs md:text-sm">
              <div className="font-semibold mb-1">Daily Motivation 💬</div>
              <p className="text-emerald-100 italic">“{quote}”</p>
            </div>
          )}
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur p-4 md:p-5 shadow-xl flex flex-col"
        >
          {!plan ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 text-sm">
              <p className="mb-2">Your AI plan will appear here.</p>
              <p className="text-xs">
                Once generated, you can listen to it, export as PDF, or see
                images of each exercise / meal.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm md:text-base font-semibold">
                  Personalized Plan
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReadSection("workout")}
                    className="px-3 py-1 rounded-full text-xs border border-slate-600 hover:bg-slate-800"
                  >
                    🔊 Workout
                  </button>
                  <button
                    onClick={() => handleReadSection("diet")}
                    className="px-3 py-1 rounded-full text-xs border border-slate-600 hover:bg-slate-800"
                  >
                    🔊 Diet
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto space-y-4 pr-1 text-xs md:text-sm">
                <div>
                  <div className="font-semibold mb-1">
                    🏋️ Workout Plan (Clickable exercises → image)
                  </div>
                  <div className="space-y-2">
                    {plan.workoutPlan.map((day, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-700 bg-slate-900/80 p-2"
                      >
                        <div className="font-semibold text-emerald-300 mb-1">
                          {day.day}
                        </div>
                        <ul className="space-y-1">
                          {day.exercises.map((ex, idx) => (
                            <li
                              key={idx}
                              className="flex justify-between gap-2 cursor-pointer hover:bg-slate-800/80 px-1 py-0.5 rounded-lg"
                              onClick={() =>
                                handleGenerateImage(
                                  `${ex.name} gym exercise, realistic`
                                )
                              }
                            >
                              <span>
                                {ex.name}{" "}
                                <span className="text-slate-400 text-[11px]">
                                  ({ex.muscleGroup})
                                </span>
                              </span>
                              <span className="text-slate-300 text-[11px]">
                                {ex.sets} x {ex.reps} • Rest {ex.rest}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold mb-1">
                    🥗 Diet Plan (Click meals → image)
                  </div>
                  <div className="space-y-2">
                    {plan.dietPlan.map((meal, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-700 bg-slate-900/80 p-2 cursor-pointer hover:bg-slate-800/80"
                        onClick={() =>
                          handleGenerateImage(
                            `${meal.description}, high-quality food photo`
                          )
                        }
                      >
                        <div className="font-semibold text-amber-300">
                          {meal.type}
                        </div>
                        <p className="text-slate-200 text-[12px]">
                          {meal.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold mb-1">💡 Tips & Posture</div>
                  <ul className="list-disc list-inside text-slate-200 space-y-1">
                    {plan.tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {imageUrl && (
                <div className="mt-3">
                  <div className="text-xs text-slate-300 mb-1">
                    Visual preview generated by AI 👇
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-slate-700 max-h-56">
                    <img
                      src={imageUrl}
                      alt="AI generated"
                      className="w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </motion.section>
      </div>
    </main>
  );
}
