import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { UserStreak } from "@/lib/models/UserStreak";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // 2. Connect to database
    await connectDB();

    const todayStr = new Date().toISOString().split("T")[0];

    // 3. Find or create user streak
    let userStreak = await UserStreak.findOne({ userId });
    if (!userStreak) {
      userStreak = await UserStreak.create({
        userId,
        streakCount: 1,
        lastLoginDate: todayStr,
        loginDates: [todayStr],
        dailyRewards: {},
      });
    }

    // 4. Check if today's reward already exists
    // Mongoose Map retrieves items via .get()
    const cachedReward = userStreak.dailyRewards.get(todayStr);
    if (cachedReward) {
      return NextResponse.json(cachedReward);
    }

    // 5. Generate daily reward via Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const responseSchema = {
      type: "OBJECT",
      properties: {
        topic: {
          type: "STRING",
          description: "A specific nursing or medical topic name for today's daily focus (e.g. 'Glasgow Coma Scale (GCS)', 'Hypokalemia Management')"
        },
        fact: {
          type: "STRING",
          description: "A bulleted high-yield medical summary of 3-4 key points/facts about the topic, formatted in clean Markdown bullets (e.g. '* Fact 1\\n* Fact 2')."
        },
        question: {
          type: "STRING",
          description: "A direct concept-oriented multiple-choice question testing the knowledge in the fact. Do not use case study clinical scenarios."
        },
        options: {
          type: "ARRAY",
          description: "Exactly 4 different options (strings)",
          items: { type: "STRING" }
        },
        correctAnswerIndex: {
          type: "INTEGER",
          description: "The 0-based index of the correct option (0, 1, 2, or 3)"
        },
        explanation: {
          type: "STRING",
          description: "A detailed explanation of why the correct option is right and the others are incorrect."
        }
      },
      required: ["topic", "fact", "question", "options", "correctAnswerIndex", "explanation"]
    };

    const systemInstruction = `You are an elite medical professor designing daily learning rewards for students preparing for the AIIMS (All India Institute of Medical Sciences) exam.
Your task is to generate a high-yield medical learning reward for today. It must include a specific focus topic, a short bulleted fact summarizing key concept parameters (3-4 bullet points), and a single direct conceptual multiple choice question testing that fact.
Ensure the question has exactly 4 options and the correct answer index is specified (0 to 3) with a clear explanation.
Return the output in the requested JSON format.`;

    const prompt = `Generate today's daily learning reward. Select a high-yield medical or nursing topic (e.g. diagnostic criteria, nursing interventions, pharmacological mechanisms, physiological markers) that is critical for the AIIMS exam. Generate one high-yield bulleted fact and one corresponding conceptual MCQ.`;

    let response;
    let fallbackMode = false;

    try {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            systemInstruction: systemInstruction,
            temperature: 0.8,
          },
        });
      } catch (apiError: any) {
        console.warn("Daily reward generation model gemini-3.5-flash failed, attempting fallback:", apiError);
        
        const errorMsg = apiError.message || String(apiError);
        const is503 = apiError.status === 503 || apiError.statusCode === 503 || errorMsg.includes("503");
        const isHighDemand = errorMsg.includes("This model is currently experiencing high demand") || 
                             errorMsg.includes("Spikes in demand are usually temporary") ||
                             is503;

        if (isHighDemand) {
          fallbackMode = true;
          response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: responseSchema,
              systemInstruction: systemInstruction,
              temperature: 0.8,
            },
          });
        } else {
          throw apiError;
        }
      }

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from Gemini API");
      }

      const parsedData = JSON.parse(responseText);

      // Validate options count
      let options = Array.isArray(parsedData.options) ? parsedData.options : [];
      if (options.length < 4) {
        while (options.length < 4) options.push("Placeholder Option");
      } else if (options.length > 4) {
        options = options.slice(0, 4);
      }

      let correctIndex = parseInt(parsedData.correctAnswerIndex, 10);
      if (isNaN(correctIndex) || correctIndex < 0 || correctIndex > 3) {
        correctIndex = 0;
      }

      const newReward = {
        date: todayStr,
        fact: parsedData.fact || "No fact provided.",
        question: parsedData.question || "Untitled Question",
        options,
        correctAnswerIndex: correctIndex,
        explanation: parsedData.explanation || "No explanation provided.",
        userAnswerIndex: null,
      };

      // Save to userStreak's dailyRewards Map
      userStreak.dailyRewards.set(todayStr, newReward);
      await userStreak.save();

      // Return the newly created reward
      return NextResponse.json(newReward);
    } catch (apiError: any) {
      console.error("Gemini daily reward generation failed:", apiError);
      
      const errorMsg = apiError.message || String(apiError);
      const is503 = apiError.status === 503 || apiError.statusCode === 503 || errorMsg.includes("503");
      const isHighDemand = errorMsg.includes("This model is currently experiencing high demand") || 
                           errorMsg.includes("Spikes in demand are usually temporary") ||
                           is503;

      if (fallbackMode || isHighDemand) {
        return NextResponse.json(
          { error: "Model is currently experiencing high demand. Please try again later." },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: `AI generation failed: ${apiError.message || "Unknown error"}` },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Error in daily-reward endpoint:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
