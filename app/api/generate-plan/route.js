import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { profile } = await req.json();

    const systemPrompt = `
You are an expert certified fitness coach and nutritionist.
Generate a **7 day** workout and diet plan personalised to the user.
Return ONLY valid JSON with this schema:

{
  "workoutPlan": [
    {
      "day": "Day 1 - Upper Body Strength",
      "exercises": [
        {
          "name": "Push Ups",
          "sets": "3",
          "reps": "12",
          "rest": "60 sec",
          "muscleGroup": "Chest & Triceps"
        }
      ]
    }
  ],
  "dietPlan": [
    {
      "type": "Breakfast",
      "description": "2 boiled eggs, 1 multigrain toast, green tea"
    }
  ],
  "tips": ["Always warm up for 5-10 minutes", "Maintain a neutral spine during squats"],
  "motivationQuote": "Short one line motivation",
  "workoutSummary": "Short text summary of workout plan in 2-3 lines.",
  "dietSummary": "Short text summary of diet plan in 2-3 lines."
}
`;

    const userPrompt = `
User Profile:
Name: ${profile.name || "N/A"}
Age: ${profile.age || "N/A"}
Gender: ${profile.gender}
Height: ${profile.height} cm
Weight: ${profile.weight} kg
Goal: ${profile.goal}
Fitness Level: ${profile.level}
Workout Location: ${profile.location}
Diet Preference: ${profile.diet}
Medical History: ${profile.medicalHistory || "N/A"}
Stress Level: ${profile.stressLevel}

Important:
- Respect medical history and avoid risky movements.
- Respect diet preference (Veg / Non-Veg / Vegan / Keto).
- Adapt intensity according to fitness level and stress.
- Provide simple exercises if Beginner or Medical issues are present.
`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in environment." },
        { status: 500 }
      );
    }

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });

    const data = await openaiRes.json();

    if (!openaiRes.ok) {
      console.error("OpenAI error", data);
      return NextResponse.json(
        { error: "OpenAI API error", details: data },
        { status: 500 }
      );
    }

    const content = data.choices[0]?.message?.content || "{}";
    const plan = JSON.parse(content);

    return NextResponse.json(plan);
  } catch (err) {
    console.error("Server error", err);
    return NextResponse.json(
      { error: "Failed to generate plan", details: String(err) },
      { status: 500 }
    );
  }
}
