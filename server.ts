import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI on the server
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// EFL Teacher Assistant Endpoint powered by Gemini
app.post("/api/gemini/assist", async (req, res) => {
  try {
    const ai = getGenAI();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured. Please ensure your API key is attached in Settings > Secrets.",
      });
    }

    const { action, scenario, theme, grade, vocab, grammar, customPrompt } = req.body;

    const systemInstruction = `You are an expert English as a Foreign Language (EFL) Master Teacher and Curriculum Specialist in Panama working with the Ministerio de Educación (MEDUCA) curriculum guidelines.
You specialize in CEFR levels A1.3 (5th Grade) and A2.1 (6th Grade), action-oriented 6-stage lesson planning, educational neuroscience (brain-friendly learning), communicative language teaching, and differentiated instruction for students with diverse learning needs (DLN / necesidades educativas especiales).
Provide practical, high-quality, actionable output formatted cleanly in Markdown with clear sections, emojis, and bullet points.`;

    let prompt = "";

    switch (action) {
      case "plan_compliance_check":
        prompt = `Conduct a comprehensive, professional MEDUCA & CEFR Pedagogical Alignment Check for this Panamanian EFL Lesson Plan:
Grade Level: ${grade} (${grade === "6th" ? "CEFR A2.1" : "CEFR A1.3"})
Scenario: "${scenario}"
Theme: "${theme}"
Target Vocabulary: ${vocab}
Target Grammar: ${grammar}
${customPrompt ? `Additional Teacher Note / Focus: ${customPrompt}` : ""}

Please evaluate and analyze the following 5 dimensions:
1. 🎯 CEFR & Linguistic Appropriateness for Panamanian 5th/6th Graders
2. ⏱️ 6-Stage Action-Oriented Flow & Timing Balance (Connecting, Clarifying, Practicing, Performing, Assessing, Synthesizing)
3. 🧠 Educational Neuroscience & Brain-Friendly Engagement (Dopamine, working memory, cognitive load)
4. 🤝 21st Century Skills & Mediation Integration (Collaboration, visual/gestural scaffolding)
5. 📋 Formative Assessment & Differentiated Instruction (DLN adaptaciones)

Structure your response with:
- 📊 **Overall MEDUCA Alignment Score & Rating** (e.g. 98/100 - Exemplary Standard)
- ⭐ **Key Pedagogical Strengths** (3 bullet points)
- 💡 **Actionable Optimization Recommendations** (2 practical suggestions)
- 🇵🇦 **Local Panama Cultural / Communicative Connection Idea** (1 creative tip)`;
        break;

      case "dln_accommodations":
        prompt = `Generate 5 specific, highly practical Differentiated Instruction and Accommodation Strategies (DLN / Adaptaciones Curriculares) for an EFL classroom in Panama for:
Grade: ${grade}
Scenario: "${scenario}"
Theme: "${theme}"
Target Grammar: ${grammar}
Target Vocabulary: ${vocab}

Provide accommodations for:
1. Visual / Auditory Learners
2. Students with Low English Proficiency / Beginners
3. Students with ADHD / High Attention Needs
4. Advanced / Fast Finisher Students
5. Motor / Fine Skills or Writing Difficulties

Include practical MEDUCA-aligned examples for each.`;
        break;

      case "quiz_builder":
        prompt = `Create a 5-question Formative Assessment Quiz + Answer Key for 5th/6th grade EFL students in Panama on:
Scenario: "${scenario}"
Theme: "${theme}"
Vocabulary: ${vocab}
Grammar: ${grammar}

Include:
1. 2 Multiple-Choice Questions
2. 2 Fill-in-the-Blank Sentence Questions
3. 1 Short Answer / Dialogue Completion Question
4. Answer Key with explanations and grading criteria.`;
        break;

      case "roleplay_script":
        prompt = `Write 2 short, fun, pair-work Role-Play Dialogues suitable for Panama EFL students (${grade}) based on:
Scenario: "${scenario}"
Theme: "${theme}"
Key Vocab: ${vocab}
Grammar: ${grammar}

Dialogue 1: Basic level (with sentence starters and visual cues)
Dialogue 2: Challenge level (slightly more expressive)

Add a brief "Teacher Tip" on how to guide students during Stage 4 (Performance) using neuroscience-backed confidence boosters.`;
        break;

      case "neuroscience_boost":
        prompt = `Explain 4 Neuroscience-Backed Teaching Strategies (Brain-Friendly EFL Techniques) specifically tailored for teaching this lesson in Panama:
Scenario: "${scenario}"
Theme: "${theme}"

Detail how to optimize:
1. Dopamine & Motivation (Reward systems, curiosity triggers)
2. Mirror Neurons & Social Learning (Peer modeling, gestures, TPR)
3. Working Memory Load Management (Chunking, multi-sensory input)
4. Long-term Memory Consolidation (Retrieval practice, exit tickets)`;
        break;

      case "custom_ideas":
      default:
        prompt = customPrompt || `Generate 3 creative, hands-on communicative classroom activities and warm-up games for:
Grade: ${grade}
Scenario: "${scenario}"
Theme: "${theme}"
Vocab: ${vocab}
Grammar: ${grammar}`;
        break;
    }

    // Try reliable candidate models in order of priority
    const candidateModels = ["gemini-flash-latest", "gemini-3.7-flash", "gemini-3.1-flash-lite"];
    let lastError: any = null;
    let generatedText: string | null = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });

        if (response && response.text) {
          generatedText = response.text;
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} encountered an issue, trying next candidate:`, err.message || err);
      }
    }

    if (generatedText) {
      return res.json({ result: generatedText });
    }

    // If all remote attempts failed, throw the last error
    throw lastError || new Error("Unable to receive generation from Gemini models at this moment.");
  } catch (error: any) {
    console.error("Gemini Assistant error:", error);
    let userFriendlyMsg = error.message || "Failed to process request with AI Assistant";
    try {
      const parsed = JSON.parse(userFriendlyMsg);
      if (parsed?.error?.message) {
        userFriendlyMsg = parsed.error.message;
      }
    } catch {
      // not json, keep original message
    }
    res.status(500).json({ error: userFriendlyMsg });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MEDUCA Planner server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
