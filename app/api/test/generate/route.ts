import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { TestPaper } from "@/lib/models/TestPaper";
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

    // 2. Parse request body
    const body = await req.json().catch(() => ({}));
    const { topic, questionsCount, paperType } = body;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const count = parseInt(questionsCount, 10);
    if (isNaN(count) || ![20, 50, 100].includes(count)) {
      return NextResponse.json(
        { error: "Questions count must be 20, 50, or 100" },
        { status: 400 }
      );
    }

    const type = paperType === "theory" ? "theory" : "clinical";

    // 3. Check for API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in the environment variables. Please add it to your .env file." },
        { status: 500 }
      );
    }

    // 4. Connect to database and create initial TestPaper with 'generating' status
    await connectDB();
    const timeLimit = count * 60; // 1 minute per question (in seconds)

    const testPaper = await TestPaper.create({
      userId: session.user.id,
      topic: topic.trim(),
      questionsCount: count,
      timeLimit,
      status: "generating",
      questions: [],
      userAnswers: new Array(count).fill(null),
      paperType: type,
    });

    // 5. Invoke Gemini API
    const ai = new GoogleGenAI({ apiKey });

    const isTheory = type === "theory";

    // Define JSON schema to enforce correct structured output from Gemini
    const responseSchema = {
      type: "OBJECT",
      properties: {
        questions: {
          type: "ARRAY",
          description: `Array containing exactly ${count} multiple choice questions`,
          items: {
            type: "OBJECT",
            properties: {
              question: {
                type: "STRING",
                description: isTheory 
                  ? "A direct theory-based, factual, or conceptual multiple choice question for the AIIMS exam (DO NOT use clinical scenarios, case studies, patient histories, or patient age/symptoms)." 
                  : "A clinical scenario-based or case study multiple choice question for the AIIMS exam (must include patient presentation, age/gender, symptoms, history, or clinical findings)."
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
                description: "A detailed description explaining why this is the correct answer and why other distractors are wrong"
              }
            },
            required: ["question", "options", "correctAnswerIndex", "explanation"]
          }
        }
      },
      required: ["questions"]
    };

    const systemInstruction = `You are a senior medical professor designing exam questions for the AIIMS (All India Institute of Medical Sciences) exam.
Your task is to generate highly realistic, ${
      isTheory 
        ? "theory-based, factual, and concept-oriented multiple choice questions (MCQs) for the requested topic. DO NOT write clinical scenarios, case studies, or patient presentations." 
        : "clinical scenario-based and case study multiple choice questions (MCQs) where each question starts with a detailed patient presentation."
    }
Each question must test deep conceptual knowledge, have exactly 4 plausible options, specify the correct option index (0 to 3), and include a detailed explanation of the clinical or theoretical reasoning.
Return exactly the number of questions requested in JSON format. Ensure all array indexes are correct.`;

    const prompt = isTheory
      ? `Generate exactly ${count} direct theory-based, factual, or concept-oriented multiple choice questions (MCQs) for AIIMS exam preparation on the topic: "${topic}". Crucial: Do not include patient case histories, scenarios, age, gender, or patient presentations. Make them conceptual, factual, and direct theoretical questions.`
      : `Generate exactly ${count} clinical scenario-based and patient case study multiple choice questions (MCQs) for AIIMS exam preparation on the topic: "${topic}". Each question must present a patient case (with age, symptoms, history, or laboratory findings) requiring clinical judgment.`;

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
            temperature: 0.7,
          },
        });
      } catch (apiError: any) {
        console.warn("Main model gemini-3.5-flash failed:", apiError);
        
        const errorMsg = apiError.message || String(apiError);
        const is503 = apiError.status === 503 || apiError.statusCode === 503 || errorMsg.includes("503");
        const isHighDemand = errorMsg.includes("This model is currently experiencing high demand") || 
                             errorMsg.includes("Spikes in demand are usually temporary") ||
                             is503;

        if (isHighDemand) {
          console.info("Switching to backup model gemini-2.5-flash due to high demand...");
          fallbackMode = true;
          response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: responseSchema,
              systemInstruction: systemInstruction,
              temperature: 0.7,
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

      // Parse JSON
      const parsedData = JSON.parse(responseText);
      
      if (!parsedData.questions || !Array.isArray(parsedData.questions)) {
        throw new Error("Invalid response format from AI model");
      }

      // Validate counts and ensure exactly 4 options per question
      const processedQuestions = parsedData.questions.map((q: any) => {
        // Ensure options array has exactly 4 items
        let options = Array.isArray(q.options) ? q.options : [];
        if (options.length < 4) {
          while (options.length < 4) options.push("Option Placeholder");
        } else if (options.length > 4) {
          options = options.slice(0, 4);
        }

        // Ensure correctAnswerIndex is within 0-3
        let correctIndex = parseInt(q.correctAnswerIndex, 10);
        if (isNaN(correctIndex) || correctIndex < 0 || correctIndex > 3) {
          correctIndex = 0;
        }

        return {
          question: q.question || "Untitled Question",
          options,
          correctAnswerIndex: correctIndex,
          explanation: q.explanation || "No explanation provided.",
        };
      });

      // 6. Update TestPaper with ready status and questions
      testPaper.questions = processedQuestions;
      testPaper.questionsCount = processedQuestions.length; // sync in case model returned fewer/more
      testPaper.userAnswers = new Array(processedQuestions.length).fill(null);
      testPaper.status = "ready";
      await testPaper.save();

      return NextResponse.json({ id: testPaper._id });
    } catch (apiError: any) {
      console.error("Gemini API or Parsing error:", apiError);
      
      // Update status to failed
      testPaper.status = "failed";
      await testPaper.save();
      
      const errorMsg = apiError.message || String(apiError);
      const is503 = apiError.status === 503 || apiError.statusCode === 503 || errorMsg.includes("503");
      const isHighDemand = errorMsg.includes("This model is currently experiencing high demand") || 
                           errorMsg.includes("Spikes in demand are usually temporary") ||
                           is503;

      if (fallbackMode || isHighDemand) {
        return NextResponse.json(
          { error: "This model is currently experiencing high demand. Please try again later." },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: `AI generation failed: ${apiError.message || "An unknown error occurred"}` },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("General error in test generation route:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
