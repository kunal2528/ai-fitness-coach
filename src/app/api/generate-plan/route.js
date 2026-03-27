import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { age, weight, goal, dietType, budget } = body;

    const prompt = `
        Act as a professional Indian nutritionist and fitness trainer.

        Create a 7-day diet plan and workout plan.

        User details:
        - Age: ${age}
        - Weight: ${weight}
        - Goal: ${goal}
        - Diet: ${dietType}
        - Budget: ₹${budget}/day

        Requirements:
        - Indian foods only
        - Include breakfast, lunch, dinner, snacks
        - Mention calories and protein
        - Workout plan with exercises, sets, reps

        Return ONLY JSON in this format:
        {
        "diet": [
            {
            "day": "Monday",
            "meals": {
                "breakfast": "",
                "lunch": "",
                "dinner": "",
                "snacks": ""
            },
            "calories": "",
            "protein": ""
            }
        ],
        "workout": [
            {
            "day": "Monday",
            "focus": "",
            "exercises": [
                {
                "name": "",
                "sets": "",
                "reps": ""
                }
            ]
            }
        ]
    }`;

    const response = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are a helpful fitness coach." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    let text = response.choices[0].message.content;

    // Clean JSON (important)
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(text);
    return Response.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return Response.json(
      { success: false, error: "Something went wrong" },
      { status: 500 }
    );
  }
}