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

    const {
      action,
      scenario,
      theme,
      grade,
      vocab,
      grammar,
      funciones,
      proyecto,
      pronunciacion,
      dlnNotes,
      weeklyHours,
      customPrompt,
    } = req.body;

    const cefrLevels: Record<string, string> = {
      "pre-k": "Pre A1.1 (Preschool, ages 4-5, pre-literacy/oral-TPR focus)",
      "kinder": "Pre A1.2 (Kindergarten, ages 5-6, emerging phonemic & oral focus)",
      "1st": "Pre A1.3 (1st Grade, emergent phonics & word recognition)",
      "2nd": "Pre A1.4 (2nd Grade, short phrases & guided decoding)",
      "3rd": "A1.1 (3rd Grade, foundational sentences & simple exchanges)",
      "4th": "A1.2 (4th Grade, expanded descriptions & cultural themes)",
      "5th": "A1.3 (5th Grade, multi-step tasks & functional communication)",
      "6th": "A2.1 (6th Grade, connected narratives, future/past & mediation)",
    };

    const gradeAgeAdaptation: Record<string, string> = {
      "pre-k": "CRITICAL: Learners are 4-year-old Pre-K students (Pre A1.1). Do NOT include independent reading/writing tests. Use listening, pointing, coloring, TPR gestures, songs, and 1-2 word oral echoes.",
      "kinder": "CRITICAL: Learners are 5-year-old Kindergarten students (Pre A1.2). Keep tasks oral, visual, tactile, and kinesthetic with single-word tracing or picture-matching only.",
      "1st": "Adapt to 1st Grade (Pre A1.3): use picture-word matching, choral repetition, simple circling, and 2-3 word frames.",
      "2nd": "Adapt to 2nd Grade (Pre A1.4): use visual prompts, word banks, short sentence completion, and guided pair exchanges.",
      "3rd": "Adapt to 3rd Grade (A1.1): use short contextualized sentences, graphic organizers, and scaffolded dialogues.",
      "4th": "Adapt to 4th Grade (A1.2): include short factual reading, descriptive sentences with 'because', and interactive role-plays.",
      "5th": "Adapt to 5th Grade (A1.3): include multi-step procedural tasks, short paragraph frames, and peer mediation.",
      "6th": "Adapt to 6th Grade (A2.1): include connected narrative/journalistic tasks, past/future/conditional frames, and authentic mediation.",
    };

    const cefrStr = cefrLevels[grade] || "CEFR Alignment";
    const gradeRule = gradeAgeAdaptation[grade] || "Adapt complexity strictly to the learner's grade and CEFR band.";

    const systemInstruction = `You are an expert English as a Foreign Language (EFL) Master Teacher and Curriculum Specialist in Panama working with the Ministerio de Educación (MEDUCA) curriculum guidelines.
You specialize in preschool to primary education (Pre-K Pre A1.1, Kinder Pre A1.2, 1st Pre A1.3, 2nd Pre A1.4, 3rd A1.1, 4th A1.2, 5th A1.3, and 6th Grade CEFR A2.1), action-oriented 6-stage lesson planning, educational neuroscience (brain-friendly learning), communicative language teaching, and differentiated instruction for students with diverse learning needs (DLN / necesidades educativas especiales).
${gradeRule}
Provide practical, high-quality, actionable output formatted cleanly in Markdown with clear sections, bullets, and concise classroom-ready examples.`;

    const contextBlock = `Grade Level: ${grade} (${cefrStr})
Weekly Periods: ${weeklyHours || 5} periods/week
Scenario: "${scenario}"
Theme: "${theme}"
Target Vocabulary: ${vocab}
Target Grammar: ${grammar}${funciones ? `\nCommunicative Functions: ${funciones}` : ""}${pronunciacion ? `\nPhonemic Focus: ${pronunciacion}` : ""}${proyecto ? `\n21st-Century Project: ${proyecto}` : ""}${dlnNotes ? `\nTeacher DLN Classroom Notes: ${dlnNotes}` : ""}`;

    let prompt = "";

    switch (action) {
      case "plan_compliance_check":
        prompt = `Conduct a comprehensive, professional MEDUCA & CEFR Pedagogical Alignment Check for this Panamanian EFL Lesson Plan:
${contextBlock}
${customPrompt ? `Additional Teacher Note / Focus: ${customPrompt}` : ""}

Evaluate these 5 dimensions specifically for ${grade} (${cefrStr}):
1. 🎯 CEFR & Developmental Appropriateness (${cefrStr})
2. ⏱️ 6-Stage Action-Oriented Flow & Timing Balance (Connecting, Clarifying, Practicing, Performing, Assessing, Synthesizing)
3. 🧠 Educational Neuroscience & Brain-Friendly Engagement (Dopamine, working memory, cognitive load, multisensory anchors)
4. 🤝 21st-Century Skills & Mediation Integration (Collaboration, visual/gestural scaffolding)
5. 📋 Formative Assessment & Differentiated Instruction (DLN adaptaciones)

Structure your response with:
- 📊 **Overall MEDUCA Alignment Score & Rating** (e.g. 96/100)
- ⭐ **Key Pedagogical Strengths** (3 bullet points)
- 💡 **Actionable Optimization Recommendations** (2 practical grade-appropriate improvements)
- 🇵🇦 **Local Panama Cultural / Communicative Connection Idea** (1 concrete activity)`;
        break;

      case "dln_accommodations":
        prompt = `Generate 5 specific, practical Differentiated Instruction & Accommodation Strategies (DLN / Adaptaciones Curriculares / DUA) for a Panamanian EFL classroom:
${contextBlock}

Provide concrete classroom adaptations calibrated for ${grade} (${cefrStr}):
1. Visual / Auditory / Kinesthetic Scaffolding
2. Students with Emerging English Proficiency
3. Students with ADHD / High Attention & Movement Needs
4. Advanced / Fast Finisher Extensions
5. Fine-Motor, Dyslexia, or Expressive Language Supports

Include ready-to-use MEDUCA-aligned classroom examples for each.`;
        break;

      case "quiz_builder":
        prompt = `Create a 5-item Formative Assessment Check + Teacher Scoring Guide specifically calibrated for **${grade} (${cefrStr})** EFL students in Panama:
${contextBlock}

${gradeRule}
Format rules by grade band:
- If Pre-K or Kinder: Design 5 **Observation / Oral / Picture-Pointing & TPR Check Stations** (Teacher says prompt -> Student points, acts out, or repeats) with a 1-5 observation rubric—NO written paragraphs or multiple-choice reading tests.
- If 1st or 2nd Grade: Design 2 Visual/Picture-Word Matching items, 2 Guided Word-Bank Fill-ins, and 1 Short Oral Response check + Teacher Key.
- If 3rd or 4th Grade: Design 2 Multiple-Choice items, 2 Sentence Frame Fill-in-the-Blank items, and 1 Guided Mini-Dialogue item + Answer Key.
- If 5th or 6th Grade: Design 2 Contextual Multiple-Choice items, 2 Sentence/Grammar Application items, and 1 Communicative Short-Answer/Mediation task + Answer Key & 1.0-5.0 MEDUCA criteria.`;
        break;

      case "roleplay_script":
        prompt = `Write 2 engaging, age-appropriate Role-Play Dialogues for **${grade} (${cefrStr})** EFL students in Panama:
${contextBlock}

${gradeRule}
- **Dialogue 1 (Guided / Scaffolded Level):** Short lines matched to ${grade} (${cefrStr}) with TPR gestures, visual prop cues, and sentence starters.
- **Dialogue 2 (Challenge / Extension Level):** Slightly richer communicative exchange for confident learners at ${grade}.
- **Teacher Stage-4 Facilitation Tip:** 1 practical neuroscience-backed technique (affective filter reduction / mirror neurons) to help shy Spanish-speaking students perform with confidence.`;
        break;

      case "neuroscience_boost":
        prompt = `Design 4 Neuroscience-Backed Teaching Strategies (Brain-Friendly EFL Techniques) specifically tailored for **${grade} (${cefrStr})** learners in Panama:
${contextBlock}

Detail concrete, grade-appropriate routines for:
1. Dopamine & Curiosity Hook (First 3 minutes)
2. Mirror Neurons & Social/TPR Modeling
3. Working Memory Load Management (Chunking & Dual Coding for ${grade})
4. Long-Term Consolidation & Emotional Closure`;
        break;

      case "l1_spanish_bridge":
        prompt = `You are an EFL Applied Linguistics Specialist advising an English teacher in Panama for **${grade} (${cefrStr})**:
${contextBlock}

Provide an expert Contrastive Analysis & Translanguaging Guide for native Spanish speakers (L1 Spanish -> L2 English) tailored to ${grade}:
1. 🗣️ **Phonological Interference Points** (e.g., /v/ vs /b/, /ʃ/ vs /tʃ/, initial 's' epenthesis, short vs long vowels) with kid-friendly mouth/tongue articulatory cues.
2. ⚠️ **Grammatical & Syntactic Negative Transfer** relevant to "${grammar}" (e.g., adjective-noun order, pro-drop subject 'It', prepositions in/on/at, auxiliary 'do/does', false cognates).
3. 🕵️ **Cognates & False Friends Radar** tied to "${vocab}".
4. 🌉 **1 Interactive 5-Minute Contrastive Drill** calibrated for ${grade}.`;
        break;

      case "custom_ideas":
      default:
        prompt = `${customPrompt || "Generate 3 creative, hands-on communicative classroom activities and warm-up games"}

Target Classroom Context:
${contextBlock}
${gradeRule}`;
        break;
    }

    // Try reliable candidate models in order of priority
    const candidateModels = ["gemini-4-hydrogen", "gemini-helium"];
    let lastError: unknown = null;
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
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`Model ${modelName} encountered an issue, trying next candidate:`, msg);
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

// Independent Pedagogical Audit & Calibration Endpoint (does not alter DOCX/PDF or regenerate plans)
app.post("/api/gemini/calibrate-plan", async (req, res) => {
  try {
    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        code: "NO_API_KEY",
        error: "GEMINI_API_KEY is not configured.",
      });
    }

    const { grade, cefr, totalLessons, scenario, theme, plan } = req.body || {};
    if (!plan || !Array.isArray(plan.stages) || !grade) {
      return res.status(400).json({
        code: "INVALID_INPUT",
        error: "Missing loaded lesson plan payload.",
      });
    }

    const calibrationSchema = {
      type: "object",
      properties: {
        warnings: {
          type: "array",
          items: { type: "string" },
          description: "Brief list (in Spanish) of real pedagogical misalignments found.",
        },
        patches: {
          type: "object",
          properties: {
            objetivo: { type: "string", description: "Corrected objective only if misaligned; omit if fine." },
            homework: { type: "string", description: "Corrected homework only if misaligned; omit if fine." },
            formativeAssessment: { type: "string", description: "Corrected assessment only if misaligned; omit if fine." },
            stages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  index: { type: "integer", description: "0-based stage index (0 to 5)." },
                  description: { type: "string", description: "Corrected stage description with similar length." },
                  neuroscienceTip: { type: "string", description: "Optional corrected neuroscience tip with similar length." },
                },
                required: ["index"],
              },
              description: "Only stages that truly require correction.",
            },
          },
        },
      },
      required: ["warnings", "patches"],
    };

    const systemInstruction = `You are a senior MEDUCA Panama EFL curriculum auditor.
Audit ONLY the provided in-memory lesson plan — do NOT rewrite from scratch and do NOT invent unrelated content.
Evaluate strictly:
1. Cognitive & age appropriateness for the grade level (e.g., Pre-K 4 yrs / Kinder 5 yrs MUST be oral/TPR/drawing/pointing only — zero independent writing, spelling, capitalization, punctuation, or grammar conjugation).
2. Exact alignment with MEDUCA Panama official CEFR band (${cefr || "grade CEFR"}).
3. All 5 skills balance (Listening, Speaking, Reading/visual comprehension, Writing/pre-literacy, and Mediation — NEVER reduce Mediation to Spanish translation) plus the 21st-century project.
4. Zero cross-scenario contamination (e.g., no "Buyer/Seller" or "How much is" unless the scenario is shopping/market) and lesson-count coherence (Theme has ${totalLessons || 5} official lessons; NEVER cite a Lesson > ${totalLessons || 5} and NEVER suggest a 60-minute class — periods are strictly 40 min single or 80 min double).

Output compact JSON matching the schema:
- warnings: short clear bullet strings in Spanish describing only REAL issues found (empty array if already well-aligned).
- patches: include ONLY fields that actually need correction, written in the same language as the original field (English for plan text) and keeping SIMILAR CHARACTER LENGTH so DOCX/PDF tables do not overflow.`;

    const compactPayload = {
      grade,
      cefr,
      totalLessons: totalLessons || 5,
      scenario: {
        id: scenario?.id,
        nombre: scenario?.nombre,
        vocabulario: scenario?.vocabulario,
        gramatica: scenario?.gramatica,
        funciones: scenario?.funciones,
        proyecto: scenario?.proyecto,
      },
      theme,
      plan: {
        lessonNum: plan.lessonNum,
        focus: plan.focus,
        objetivo: plan.objetivo,
        homework: plan.homework,
        formativeAssessment: plan.formativeAssessment,
        stages: plan.stages.map((st: any, index: number) => ({
          index,
          title: st.title,
          duration: st.duration,
          description: st.description,
          neuroscienceTip: st.neuroscienceTip || "",
        })),
      },
    };

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: systemInstruction,
      input: `Audit this loaded MEDUCA EFL lesson plan and return only real warnings and minimal patches:\n${JSON.stringify(compactPayload)}`,
      store: false,
      generation_config: {
        thinking_level: "low",
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: calibrationSchema,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return res.status(502).json({
        code: "EMPTY_RESPONSE",
        error: "Empty response from Gemini calibration.",
      });
    }

    const parsed = JSON.parse(rawText);
    const warnings: string[] = Array.isArray(parsed?.warnings)
      ? parsed.warnings.filter((w: unknown) => typeof w === "string" && w.trim().length > 0)
      : [];
    const patches = parsed?.patches && typeof parsed.patches === "object" ? parsed.patches : {};

    return res.json({ warnings, patches });
  } catch (error: unknown) {
    const errObj = error as { status?: number; code?: string | number; message?: string };
    const msg = errObj?.message || String(error);
    const lower = msg.toLowerCase();
    const isQuota =
      errObj?.status === 429 ||
      errObj?.code === 429 ||
      lower.includes("429") ||
      lower.includes("quota") ||
      lower.includes("resource_exhausted") ||
      lower.includes("rate limit");

    console.error("Gemini calibrate-plan error:", msg);

    if (isQuota) {
      return res.status(429).json({
        code: "QUOTA_EXCEEDED",
        error: "Cuota gratuita alcanzada, manteniendo versión local calibrada",
      });
    }

    return res.status(503).json({
      code: "NETWORK_OR_API_ERROR",
      error: "Cuota gratuita alcanzada, manteniendo versión local calibrada",
      detail: msg,
    });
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
