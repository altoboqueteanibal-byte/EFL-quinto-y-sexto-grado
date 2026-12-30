import { GradeLevel, GRADE_CEFR_MAP, Scenario, FullLessonPlan, LessonStageDetail } from "../types";
import { leccionesBaseData, stageTitles, OFFICIAL_LESSONS_PER_THEME, getThemeCommunicationModes } from "./curriculumData";

type GradeBand = "preschool" | "early" | "mid" | "upper";

interface GradeProfile {
  grade: GradeLevel;
  band: GradeBand;
  cefr: string;
  ageLabel: string;
  maxWordsLabel: string;
  noWriting: boolean;
}

const GRADE_PROFILES: Record<GradeLevel, GradeProfile> = {
  "pre-k": {
    grade: "pre-k",
    band: "preschool",
    cefr: GRADE_CEFR_MAP["pre-k"],
    ageLabel: "4-year-old Pre-K learners",
    maxWordsLabel: "1–2 spoken words",
    noWriting: true,
  },
  kinder: {
    grade: "kinder",
    band: "preschool",
    cefr: GRADE_CEFR_MAP["kinder"],
    ageLabel: "5-year-old Kindergarten learners",
    maxWordsLabel: "1–3 spoken words",
    noWriting: true,
  },
  "1st": {
    grade: "1st",
    band: "early",
    cefr: GRADE_CEFR_MAP["1st"],
    ageLabel: "6–7-year-old 1st Grade learners",
    maxWordsLabel: "2–4 words or short frames",
    noWriting: false,
  },
  "2nd": {
    grade: "2nd",
    band: "early",
    cefr: GRADE_CEFR_MAP["2nd"],
    ageLabel: "7–8-year-old 2nd Grade learners",
    maxWordsLabel: "short guided sentences",
    noWriting: false,
  },
  "3rd": {
    grade: "3rd",
    band: "mid",
    cefr: GRADE_CEFR_MAP["3rd"],
    ageLabel: "8–9-year-old 3rd Grade learners",
    maxWordsLabel: "2–3 simple sentences",
    noWriting: false,
  },
  "4th": {
    grade: "4th",
    band: "mid",
    cefr: GRADE_CEFR_MAP["4th"],
    ageLabel: "9–10-year-old 4th Grade learners",
    maxWordsLabel: "3–4 connected sentences",
    noWriting: false,
  },
  "5th": {
    grade: "5th",
    band: "upper",
    cefr: GRADE_CEFR_MAP["5th"],
    ageLabel: "10–11-year-old 5th Grade learners",
    maxWordsLabel: "3–5 structured sentences",
    noWriting: false,
  },
  "6th": {
    grade: "6th",
    band: "upper",
    cefr: GRADE_CEFR_MAP["6th"],
    ageLabel: "11–12-year-old 6th Grade learners",
    maxWordsLabel: "short connected paragraph (4–6 sentences)",
    noWriting: false,
  },
};

function inferGradeFromScenario(scenario: Scenario, explicitGrade?: GradeLevel): GradeLevel {
  if (explicitGrade && explicitGrade in GRADE_PROFILES) return explicitGrade;
  if (scenario.grade && scenario.grade in GRADE_PROFILES) return scenario.grade;
  const id = (scenario.id || "").toUpperCase();
  if (id.startsWith("PK_") || id.startsWith("PK-")) return "pre-k";
  if (id.startsWith("K_") || id.startsWith("K-")) return "kinder";
  if (id.startsWith("1ST_") || id.startsWith("1ST-")) return "1st";
  if (id.startsWith("2ND_") || id.startsWith("2ND-")) return "2nd";
  if (id.startsWith("3RD_") || id.startsWith("3RD-")) return "3rd";
  if (id.startsWith("4TH_") || id.startsWith("4TH-")) return "4th";
  if (id.startsWith("5TH_") || id.startsWith("5TH-")) return "5th";
  if (id.startsWith("6TH_") || id.startsWith("6TH-")) return "6th";
  return "5th";
}

export interface GradeSkillOutcome {
  skillKey: "listening" | "reading" | "speaking" | "writing" | "mediation";
  skillLabel: string;
  mode: string;
  outcome: string;
}

export function getGradeSkillOutcomes(
  gradeLevel: GradeLevel | undefined,
  scenario: Scenario,
  theme: string,
  themeIndex: number = 0
): GradeSkillOutcome[] {
  const resolved = inferGradeFromScenario(scenario, gradeLevel);
  const profile = GRADE_PROFILES[resolved];
  const modes = getThemeCommunicationModes(themeIndex);
  const vocabSample = scenario.vocabulario.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 4).join(", ") || theme;
  const shortGrammar = scenario.gramatica.split(",")[0]?.trim() || scenario.gramatica;
  const shortProject = scenario.proyecto.split("-")[0]?.trim() || scenario.proyecto;
  const isInteractive = themeIndex > 0;

  if (profile.band === "preschool") {
    return [
      {
        skillKey: "listening",
        skillLabel: "1. Listening",
        mode: modes.listening,
        outcome: `Students can recognize key "${theme}" words (${vocabSample}) from songs or short audio by pointing, waving, or doing TPR gestures (${profile.cefr}).`,
      },
      {
        skillKey: "reading",
        skillLabel: "2. Reading / Pre-Reading",
        mode: "Picture-Walk & Sound Awareness",
        outcome: `Students can follow a short picture story about "${theme}", match images, and echo initial sounds (${scenario.pronunciacion}) orally.`,
      },
      {
        skillKey: "speaking",
        skillLabel: "3. Speaking",
        mode: modes.speaking,
        outcome: `Students can imitate and exchange ${profile.maxWordsLabel} with friendly gestures during playful "${theme}" routines.`,
      },
      {
        skillKey: "writing",
        skillLabel: "4. Pre-Literacy & Project Prep",
        mode: "Drawing & Tactile Expression",
        outcome: `Students can draw, color, or trace shapes for "${shortProject}" and orally name ${profile.maxWordsLabel} (no independent writing required).`,
      },
      {
        skillKey: "mediation",
        skillLabel: "5. Mediation & Project",
        mode: modes.mediation,
        outcome: `Students can help a classmate understand "${theme}" words by pointing to visuals, showing real objects, and acting out gestures during "${shortProject}".`,
      },
    ];
  }

  if (profile.band === "early") {
    return [
      {
        skillKey: "listening",
        skillLabel: "1. Listening",
        mode: modes.listening,
        outcome: isInteractive
          ? `Students can respond to simple questions and classroom prompts about "${theme}" (${vocabSample}) with visual cues and gestures.`
          : `Students can identify key words (${vocabSample}) and simple spoken instructions about "${theme}" using pictures and TPR.`,
      },
      {
        skillKey: "reading",
        skillLabel: "2. Reading",
        mode: modes.reading,
        outcome: `Students can recognize familiar words, target sounds (${scenario.pronunciacion}), and simple ideas in illustrated mini-texts about "${theme}".`,
      },
      {
        skillKey: "speaking",
        skillLabel: "3. Speaking",
        mode: modes.speaking,
        outcome: isInteractive
          ? `Students can participate in a short 2-line partner exchange about "${theme}" using picture cards and ${profile.maxWordsLabel}.`
          : `Students can name items and say ${profile.maxWordsLabel} about "${theme}" using modeled frames (${shortGrammar}).`,
      },
      {
        skillKey: "writing",
        skillLabel: "4. Writing & Project Prep",
        mode: modes.writing,
        outcome: `Students can label drawings and copy or complete ${profile.maxWordsLabel} about "${theme}" using a visual word bank to prepare "${shortProject}".`,
      },
      {
        skillKey: "mediation",
        skillLabel: "5. Mediation & Project",
        mode: modes.mediation,
        outcome: `Students can share "${shortProject}" and help peers understand key ideas using pointing, gestures, and simple English cues.`,
      },
    ];
  }

  return [
    {
      skillKey: "listening",
      skillLabel: "1. Listening",
      mode: modes.listening,
      outcome: isInteractive
        ? `Students can understand and respond to interactive spoken exchanges and questions about "${theme}" using visual supports.`
        : `Students can identify key vocabulary (${vocabSample}) and main ideas from short spoken input about "${theme}" (${profile.cefr}).`,
    },
    {
      skillKey: "reading",
      skillLabel: "2. Reading",
      mode: modes.reading,
      outcome: `Students can locate key details, target structures (${shortGrammar}), and phonemic patterns (${scenario.pronunciacion}) in contextualized texts about "${theme}".`,
    },
    {
      skillKey: "speaking",
      skillLabel: "3. Speaking",
      mode: modes.speaking,
      outcome: isInteractive
        ? `Students can exchange information and interact in guided dialogues about "${theme}" producing ${profile.maxWordsLabel}.`
        : `Students can present ideas about "${theme}" orally using ${profile.maxWordsLabel} and clear pronunciation.`,
    },
    {
      skillKey: "writing",
      skillLabel: "4. Writing & Project Prep",
      mode: modes.writing,
      outcome: `Students can produce ${profile.maxWordsLabel} using ${shortGrammar} and a word bank to draft and organize "${shortProject}".`,
    },
    {
      skillKey: "mediation",
      skillLabel: "5. Mediation & Project",
      mode: modes.mediation,
      outcome: `Students can collaborate to present "${shortProject}" using non-verbal cues, visual aids, and simple English paraphrasing (not Spanish translation).`,
    },
  ];
}

export function getSociolinguisticDescriptor(
  gradeLevel: GradeLevel | undefined,
  scenario: Scenario,
  theme: string
): string {
  const resolved = inferGradeFromScenario(scenario, gradeLevel);
  const profile = GRADE_PROFILES[resolved];
  if (profile.band === "preschool") {
    return `Polite greetings, waiting turns with picture cards, sharing materials during "${theme}", smiling eye contact, and applauding classmates' efforts in Panamanian classroom routines.`;
  }
  if (profile.band === "early") {
    return `Respectful turn-taking in pairs, using polite classroom phrases ("please", "thank you"), listening quietly during "${theme}" activities, and valuing classmates' drawings and Panamanian context.`;
  }
  return `Active collaboration, respectful turn-taking, constructive peer feedback, appropriate register for "${theme}" (${scenario.nombre}), and cultural appreciation of Panamanian contexts.`;
}

function getNextLessonCue(lessonNum: number, totalLessons: number, project: string): string {
  if (lessonNum < totalLessons) {
    return `Preview Lesson ${lessonNum + 1} so students connect today's microtask to "${project}".`;
  }
  return `Celebrate completing the 5-lesson Theme sequence and display "${project}" in the classroom.`;
}

export function generateLessonPlan(
  lessonNum: number,
  theme: string,
  scenario: Scenario,
  gradeLevel?: GradeLevel,
  totalLessons: number = OFFICIAL_LESSONS_PER_THEME,
  themeIndex: number = 0
): FullLessonPlan {
  const safeTotal = Math.max(1, Math.min(OFFICIAL_LESSONS_PER_THEME, totalLessons || OFFICIAL_LESSONS_PER_THEME));
  const safeLesson = Math.max(1, Math.min(OFFICIAL_LESSONS_PER_THEME, lessonNum || 1));
  const resolvedGrade = inferGradeFromScenario(scenario, gradeLevel);
  const profile = GRADE_PROFILES[resolvedGrade];
  const isPreschool = profile.band === "preschool";
  const isEarly = profile.band === "early";
  const isInteractive = themeIndex > 0;
  const modes = getThemeCommunicationModes(themeIndex);
  const outcomes = getGradeSkillOutcomes(resolvedGrade, scenario, theme, themeIndex);

  const base = leccionesBaseData.find((l) => l.num === safeLesson) || leccionesBaseData[0];
  const vocabList = scenario.vocabulario.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 6).join(", ");
  const grammar = scenario.gramatica;
  const project = scenario.proyecto;
  const pron = scenario.pronunciacion;
  const funcs = scenario.funciones;
  const nextCue = getNextLessonCue(safeLesson, safeTotal, project);
  const timings = base.stageTimings;
  const currentOutcome = outcomes[safeLesson - 1] || outcomes[0];

  let objetivo = base.objetivo;
  let focus = base.focus;
  let stages: LessonStageDetail[] = [];
  let homework = "";
  let formativeAssessment = "";

  switch (safeLesson) {
    case 1: // Lesson 1: Listening & Language Foundations
      focus = `Listening & Language Foundations (${modes.listening})`;
      if (isPreschool) {
        objetivo = `recognize and respond physically (point, wave, or echo ${profile.maxWordsLabel}) to key "${theme}" words from a song or short audio (${profile.cefr})`;
      } else if (isInteractive) {
        objetivo = `listen and respond interactively to simple questions and prompts about "${theme}" using visual supports and gestures (${profile.cefr})`;
      } else {
        objetivo = `identify key vocabulary (${vocabList}) and main ideas from spoken input about "${theme}" using visual supports and TPR (${profile.cefr})`;
      }
      stages = [
        {
          title: stageTitles[0],
          description: isPreschool
            ? `Engage: Greet ${profile.ageLabel} with a lively song and puppet related to "${theme}". Model: Show big picture cards or realia (${vocabList}) and perform one TPR action per word. Clarify: Point slowly and invite children to echo and mirror each gesture together.`
            : `Engage: Play a short audio hook or show a mystery picture tied to "${theme}" and ask "What words or sounds did you notice?" Model: Present flashcards/realia of ${vocabList} with clear TPR gestures. Clarify: Check understanding quickly by having learners point or match words to images.`,
          duration: timings[0],
          neuroscienceTip: "Auditory Novelty & Attention Capture: Varying pitch, sound effects, and physical gestures stimulates dopamine release and activates the reticular activating system (RAS) for heightened focus.",
        },
        {
          title: stageTitles[1],
          description: isPreschool
            ? `Play a short 15–20 second rhythmic chant about "${theme}" featuring ${grammar} in oral context only. Model pointing to the matching picture when hearing target words and highlight friendly sounds (${pron}).`
            : `Present the ${modes.listening.toLowerCase()} listening task for "${theme}". Introduce target structure in context: ${grammar}. Model active listening for key words first and highlight target phonemes (${pron}).`,
          duration: timings[1],
          neuroscienceTip: "Cognitive Load Chunking: Presenting audio in short segments with visual anchors prevents working memory overload and strengthens phonetic neural maps.",
        },
        {
          title: stageTitles[2],
          description: isPreschool
            ? `Gather in a circle with large picture mats for "${theme}". Teacher names a picture aloud; learners touch, point, or hold up the matching card together as a joyful group rehearsal.`
            : isEarly
            ? `Distribute a visual listening sheet (picture-matching or circle-the-word cues). Have partners point and predict which words (${vocabList}) they expect to hear before playing the audio.`
            : `Distribute a graphic listening organizer (matching images to cues or gap-fill). Have partners predict what they will hear using sentence starters: "I think I will hear..." and review key pronunciation together.`,
          duration: timings[2],
          neuroscienceTip: "Predictive Coding in the Brain: Visual prediction activates neural schema, making subsequent auditory recognition significantly faster and more accurate.",
        },
        {
          title: stageTitles[3],
          description: isPreschool
            ? `Microtask 1: Play the song or short audio twice. Pass 1: children perform the TPR action each time they hear a target word (${vocabList}). Pass 2: small groups lift the matching picture card and echo ${profile.maxWordsLabel}.`
            : isInteractive
            ? `Microtask 1 (Interactive Listening): Play or read the short exchange twice. Partners respond to teacher/peer audio prompts by selecting the matching visual cue, checking answers together, and answering 1 simple follow-up prompt.`
            : `Microtask 1 (Receptive Listening): Play the audio track twice. First pass: students circle recognized keywords on their visual checklist. Second pass: students complete guided items and compare ideas in pairs.`,
          duration: timings[3],
          neuroscienceTip: "Social Brain Activation: Guided peer checks activate social neural circuits, lowering language anxiety (affective filter) and boosting retention.",
        },
        {
          title: stageTitles[4],
          description: isPreschool
            ? `Run a playful oral pointing check: teacher calls 3 target words from "${theme}" and observes whether learners point accurately or echo with smiles and thumbs up (no writing required).`
            : isEarly
            ? `Review listening answers visually on the board. Quick check: students hold up the matching picture card and circle 1 keyword they heard on their sheet.`
            : `Review answers with visual board checks. Provide immediate feedback on key listening cues and have learners record 1 key word + 1 main idea on a quick Exit Ticket.`,
          duration: timings[4],
          neuroscienceTip: "Retrieval Practice & Dopamine Reinforcement: Immediate post-task retrieval cements synaptic connections and delivers a feeling of competence.",
        },
        {
          title: stageTitles[5],
          description: isPreschool
            ? `Close with a goodbye chant using 2 favorite words from "${theme}" and a group clap. Note in Teacher Comments where to resume if splitting across periods. ${nextCue}`
            : `Lead metacognitive reflection: "Which listening clue helped you most today (pictures, keywords, or partner help)?" Connect today's input to "${project}". ${nextCue}`,
          duration: timings[5],
          neuroscienceTip: "Metacognitive Executive Function: Positive reflection strengthens executive networks and promotes a growth mindset.",
        },
      ];
      homework = isPreschool
        ? `At home, sing or say 1–2 "${theme}" words aloud to a family member while pointing to a picture or real object.`
        : isEarly
        ? `Draw a picture representing "${theme}" and practice saying 2 target words aloud with a family member.`
        : `Listen to 1 English word from daily life or media, note it down, and sketch an icon representing "${theme}".`;
      formativeAssessment = isPreschool
        ? "Visual & oral observation checklist (pointing accuracy, TPR participation, 1–2 word echo)."
        : "Observation checklist during pair check, listening organizer accuracy, and brief Exit Ticket.";
      break;

    case 2: // Lesson 2: Reading & Phonemic Awareness
      focus = isPreschool
        ? "Picture-Walk Comprehension & Sound Awareness"
        : "Reading & Phonemic Awareness";
      if (isPreschool) {
        objetivo = `follow a short picture story about "${theme}", match images, and echo target sounds (${pron}) orally (${profile.cefr})`;
      } else if (isInteractive) {
        objetivo = `read and interact with a short contextualized text about "${theme}" to identify key details and target sounds (${pron}) (${profile.cefr})`;
      } else {
        objetivo = `identify key words, phonemic patterns (${pron}), and main ideas from a contextualized text about "${theme}" (${profile.cefr})`;
      }
      stages = [
        {
          title: stageTitles[0],
          description: isPreschool
            ? `Engage: Open a large picture book or visual cards about "${theme}". Model: Conduct a slow picture walk naming target words (${vocabList}) and exaggerating friendly sounds (${pron}). Clarify: Invite children to point, echo, and act out each image.`
            : `Engage: Display an illustrated reading passage or infographic depicting "${theme}" for a quick picture walk ("What do you see?"). Model: Point out bold keywords (${vocabList}) and tap out target sounds (${pron}). Clarify: Verify meaning visually using a quick K-W-L or thumbs-up check.`,
          duration: timings[0],
          neuroscienceTip: "Visual Schema Priming: Processing images prior to language activates occipital and temporal lobes, creating conceptual scaffolding for comprehension.",
        },
        {
          title: stageTitles[1],
          description: isPreschool
            ? `Tell a 4-panel visual story about "${theme}" using expressive voice and gestures (${funcs}). Emphasize ${pron} through playful sound repetition while pointing to each picture.`
            : `Introduce the short reading text about "${theme}" with a brief phonemic awareness warm-up (${pron}). Model scanning for keywords and noticing target patterns (${grammar}) aloud.`,
          duration: timings[1],
          neuroscienceTip: "Dual-Coding Theory: Pairing visuals with teacher vocal modeling and phonemic rhythm creates dual memory traces in long-term memory.",
        },
        {
          title: stageTitles[2],
          description: isPreschool
            ? `Give each pair big picture cards from the story. As teacher retells a line aloud, children sequence 2–3 cards or tap the matching picture with a buddy.`
            : isEarly
            ? `Provide an illustrated word-to-picture matching sheet and 2 simple choral sentences about "${theme}". Learners circle target words and practice reading aloud with a buddy.`
            : `Provide a structured reading guide with True/False items, sound-word sorting (${pron}), and sentence frames ("According to the text, ____"). Students read silently, then buddy-read aloud.`,
          duration: timings[2],
          neuroscienceTip: "Safe Oral Rehearsal: Guided partner tasks reduce cortisol levels, enabling confident comprehension and phonemic practice.",
        },
        {
          title: stageTitles[3],
          description: isPreschool
            ? `Microtask 2 (Story Corner): learners sort picture cards for "${theme}" into a happy basket and act out 1 gesture per picture while echoing ${profile.maxWordsLabel}.`
            : isEarly
            ? `Microtask 2 (Word & Picture Hunt): in pairs or trios, students match 3 picture clues with key words (${vocabList}) related to ${funcs} and share 1 short phrase orally.`
            : `Microtask 2 (Text Evidence Challenge): in cooperative teams of 3–4, students locate 3 specific ideas related to ${funcs}, organize them on a mini whiteboard/poster using (${vocabList}), and share 1 sentence with the class.`,
          duration: timings[3],
          neuroscienceTip: "Cooperative Learning & Kinesthetic Engagement: Physical movement and group synthesis activate motor cortex pathways, increasing alertness and memory consolidation.",
        },
        {
          title: stageTitles[4],
          description: isPreschool
            ? `Play "Thumbs Up / Gentle Wave": teacher shows a story picture and says a matching or silly word; learners respond visually and orally with no written test.`
            : isEarly
            ? `Quick 'Thumbs Up/Thumbs Down' check on 3 picture-text statements plus circling 2 target vocabulary words and 1 sound match correctly.`
            : `Conduct a quick comprehension check on 3 text facts, give immediate corrective feedback, and check 1 phonemic pattern (${pron}) using mini-whiteboards.`,
          duration: timings[4],
          neuroscienceTip: "Immediate Feedback Loop: Gentle immediate checking prevents misconceptions from consolidating in synaptic connections.",
        },
        {
          title: stageTitles[5],
          description: isPreschool
            ? `Sing a quick recap rhyme pointing to the favorite story card of "${theme}". Link the story to "${project}". ${nextCue}`
            : `Ask students: "Which reading or sound strategy helped you understand fast?" Link key ideas from "${theme}" to "${project}". ${nextCue}`,
          duration: timings[5],
          neuroscienceTip: "Positive Emotional Anchoring: Warm praise triggers dopamine release, associating English comprehension tasks with joy.",
        },
      ];
      homework = isPreschool
        ? `Show the story picture (or draw a favorite part of "${theme}") to a family member and say 1–2 English words.`
        : isEarly
        ? `Read the illustrated mini-card with a family member and point to 3 target words from "${theme}".`
        : `Reread the class text to a family member and underline 3 target words plus 1 word with the target sound (${pron}).`;
      formativeAssessment = isPreschool
        ? "Picture-card matching & oral response observation checklist (no reading/writing test)."
        : isEarly
        ? "Picture-word matching accuracy, phonemic recognition, and partner participation checklist."
        : "K-W-L participation, reading guide accuracy, and team fact-finding check.";
      break;

    case 3: // Lesson 3: Speaking (Productive in Theme 1 / Interactive in Theme 2)
      focus = `Speaking: ${modes.speaking} Tasks`;
      if (isPreschool) {
        objetivo = `imitate and exchange ${profile.maxWordsLabel} with gestures in a playful "${theme}" routine (${profile.cefr})`;
      } else if (isInteractive) {
        objetivo = `interact in a guided partner dialogue about "${theme}" using ${profile.maxWordsLabel} and target frames (${grammar}) (${profile.cefr})`;
      } else {
        objetivo = `produce ${profile.maxWordsLabel} about "${theme}" using target frames (${grammar}) and clear pronunciation (${pron}) (${profile.cefr})`;
      }
      stages = [
        {
          title: stageTitles[0],
          description: isPreschool
            ? `Engage: Pass a soft ball or puppet in Circle Time while greeting happily. Model: Hold up 1 "${theme}" picture card (${vocabList}) and say the word with a gesture. Clarify: Learners echo chorally and show the gesture back.`
            : `Engage: Run a brief "Mix & Mingle" card warm-up using pictures of ${vocabList}. Model: Demonstrate a short ${isInteractive ? "2-line interactive exchange" : "productive mini-statement"} reflecting ${funcs}. Clarify: Check meaning and intonation before pair practice.`,
          duration: timings[0],
          neuroscienceTip: "Limbic System Activation & Movement: Gentle physical play increases blood flow and oxygen supply to the brain, optimizing readiness for oral output.",
        },
        {
          title: stageTitles[1],
          description: isPreschool
            ? `Model 2 very short oral expressions tied to "${theme}" (${funcs}) using a puppet and big smile. Practice choral echo with clapping rhythm for ${pron}—no board text copying.`
            : `Display scenario-aligned speaking frames tailored to "${funcs}" and "${grammar}" (${vocabList}). Model pronunciation, intonation, and stress for ${pron} with rhythmic clapping.`,
          duration: timings[1],
          neuroscienceTip: "Rhythmic Auditory-Motor Entrainment: Clapping and rhythmic echo synchronize auditory cortex patterns, making spoken chunks easier to retain.",
        },
        {
          title: stageTitles[2],
          description: isPreschool
            ? `Puppet Partner Turn-Taking: in pairs with picture cards, Partner A shows a card and makes the gesture; Partner B names it (${profile.maxWordsLabel}) and swaps cards twice.`
            : `Assign context-appropriate roles tied directly to "${theme}" (never unrelated templates). Provide visual cue cards with target grammar (${grammar}) so pairs rehearse 3 times and swap roles.`,
          duration: timings[2],
          neuroscienceTip: "Spaced Motor Practice: Repeated oral turns across role swaps strengthen speech pathways in Broca's area without causing mental fatigue.",
        },
        {
          title: stageTitles[3],
          description: isPreschool
            ? `Microtask 3 (Show-and-Tell Circle): willing pairs share their picture card and say ${profile.maxWordsLabel} with friendly gestures while classmates cheer and wave.`
            : isInteractive
            ? `Microtask 3 (Interactive Exchange): pairs perform a short turn-taking dialogue about "${theme}" using visual cards and gestures for ${funcs}.`
            : `Microtask 3 (Productive Mini-Presentation): students share ${profile.maxWordsLabel} orally using visual support cards, clear voices, and natural gestures for ${funcs}.`,
          duration: timings[3],
          neuroscienceTip: "Mirror Neurons & Observational Learning: Watching peers succeed activates mirror neuron networks, reinforcing target language naturally.",
        },
        {
          title: stageTitles[4],
          description: isPreschool
            ? `Positive observation check (Participation, Gesture Match, Clear Echo) using star stickers or high-fives—gentle, playful praise only.`
            : `Assess speaking with a 3-criteria checklist (Fluency, Vocabulary Use, Pronunciation). Share immediate "Glow and Grow" feedback plus encouraging peer stars.`,
          duration: timings[4],
          neuroscienceTip: "Peer Recognition & Social Reward: Receiving encouraging feedback releases oxytocin and serotonin, building communication confidence.",
        },
        {
          title: stageTitles[5],
          description: isPreschool
            ? `Quick circle mirror cheer: repeat our favorite word from "${theme}" softly then happily. Link today's speaking game to "${project}". ${nextCue}`
            : `Reflect on speaking growth: "Which phrase felt easy today? What will you practice before our project?" ${nextCue}`,
          duration: timings[5],
          neuroscienceTip: "Growth Mindset Reflection: Framing practice positively builds resilience and neural adaptability in language learning.",
        },
      ];
      homework = isPreschool
        ? `Play the greeting/pointing game from "${theme}" with a family member using 2 favorite English words.`
        : `Practice your short "${theme}" speaking lines with a friend or family member using target vocabulary.`;
      formativeAssessment = isPreschool
        ? "Playful oral participation & gesture-matching observation rubric (no written grading)."
        : "Teacher 3-point speaking rubric (Fluency, Vocabulary, Clarity) and peer star feedback.";
      break;

    case 4: // Lesson 4: Writing & 21st-Century Project Preparation (Pre-Literacy for Pre-K/Kinder)
      focus = isPreschool
        ? "Pre-Literacy Drawing, Tracing & Project Prep"
        : `Writing (${modes.writing}) & Project Preparation`;
      if (isPreschool) {
        objetivo = `draw, color, or trace shapes for "${project}" and orally name ${profile.maxWordsLabel} about "${theme}" (${profile.cefr})`;
      } else if (isEarly) {
        objetivo = `label pictures and copy or complete ${profile.maxWordsLabel} about "${theme}" using a word bank to prepare "${project}" (${profile.cefr})`;
      } else {
        objetivo = `write ${profile.maxWordsLabel} using ${grammar} and target vocabulary (${vocabList}) to prepare "${project}" (${profile.cefr})`;
      }
      stages = [
        {
          title: stageTitles[0],
          description: isPreschool
            ? `Engage: Pass safe classroom objects or big picture cards of "${theme}" (${vocabList}) in a mystery bag. Model: Choose one item and show how to draw or trace a big happy shape for "${project}". Clarify: Invite children to pick their favorite item and name it aloud.`
            : isEarly
            ? `Engage: Build a visual Mind Map of "${theme}" on the board with sketches (${vocabList}). Model: Label one picture using simple letter spacing and ${grammar}. Clarify: Confirm everyone knows which word-bank words fit "${project}".`
            : `Engage: Brainstorm ideas in a color-coded Mind Map for "${theme}" (${vocabList}). Model: Show how to organize key ideas into a ${modes.writing.toLowerCase()} draft for "${project}" using ${grammar}. Clarify: Review success criteria (clarity, target structures, project fit).`,
          duration: timings[0],
          neuroscienceTip: "Semantic Networking: Visual anchors and concrete objects activate both brain hemispheres before expressive output.",
        },
        {
          title: stageTitles[1],
          description: isPreschool
            ? `Model simple fine-motor pre-literacy creation: drawing, finger-tracing big shapes, or pasting a picture cutout for "${theme}" while saying target words (${pron}) aloud—no letters, spelling, or punctuation drills.`
            : isEarly
            ? `Model copying 2–3 key vocabulary words or completing 1–2 short word-bank frames about "${theme}" next to a matching sketch. Focus on clear spacing and visual cues.`
            : `Present the ${modes.writing.toLowerCase()} frame (Opening, supporting details, Closing) calibrated to ${profile.maxWordsLabel}. Model target grammar (${grammar}), connectors, and clear mechanics.`,
          duration: timings[1],
          neuroscienceTip: "Scaffolded Cognitive Working Memory: Providing clear visual models frees mental energy so learners succeed joyfully at their level.",
        },
        {
          title: stageTitles[2],
          description: isPreschool
            ? `Guided Art & Expression Time: children draw, color, or glue textures for "${project}". Teacher circulates asking "What is this?" to elicit ${profile.maxWordsLabel} and celebrates every mark.`
            : isEarly
            ? `Guided Labeling & Mini-Frames: students illustrate "${theme}" and trace/copy ${profile.maxWordsLabel} from the word bank with friendly teacher support.`
            : `Drafting & Project Prep: students draft ${profile.maxWordsLabel} individually or in pairs using the word bank and sentence frames. Teacher circulates with quick mini-coaching on ${grammar} and spelling (${pron}).`,
          duration: timings[2],
          neuroscienceTip: "Zone of Proximal Development (ZPD): Gentle teacher scaffolding during creative work prevents frustration and builds expression confidence.",
        },
        {
          title: stageTitles[3],
          description: isPreschool
            ? `Microtask 4 (Project Craft Piece): children assemble their drawing/sticker card for "${project}" and practice pointing to name one favorite item with a buddy.`
            : `Microtask 4 (Project Draft Artifact): students transfer their revised words/text onto the "${project}" card, poster panel, or mini-book and add matching visuals so teams are ready for Lesson 5.`,
          duration: timings[3],
          neuroscienceTip: "Multimodal Synthesis: Combining art with language engages visual-spatial and linguistic regions, strengthening memory durability.",
        },
        {
          title: stageTitles[4],
          description: isPreschool
            ? `Smile Gallery Walk: children admire classmates' "${theme}" drawings and point to one picture they like while echoing its English name—zero peer editing or punctuation checklists.`
            : isEarly
            ? `Buddy Show & Compliment: pairs show their labeled drawings, read 1 word aloud, and place a star sticker on a friend's page.`
            : `Peer Editing Check: partners use a concise checklist (Target Vocabulary? Target Structure ${grammar}? Clear Layout?) and give 1 supportive sticky-note suggestion.`,
          duration: timings[4],
          neuroscienceTip: "Positive Social Evaluation: Sharing work in a safe gallery walk boosts intrinsic pride and gentle attention to detail.",
        },
        {
          title: stageTitles[5],
          description: isPreschool
            ? `Praise every child's fine-motor art and oral sharing! Hang drawings safely for the Lesson 5 "${project}" celebration. ${nextCue}`
            : `Reflect: "Is our written draft ready to share and explain to others in Lesson 5?" Polish one detail based on buddy feedback. ${nextCue}`,
          duration: timings[5],
          neuroscienceTip: "Completion Satisfaction & Endorphins: Finishing a tangible artifact creates pride and readiness for the project showcase.",
        },
      ];
      homework = isPreschool
        ? `Show your "${theme}" drawing (or add one color) at home and point to name 1–2 English words for family.`
        : isEarly
        ? `Finish coloring your "${theme}" project card and say your labeled words aloud at home.`
        : `Review your draft for "${project}", finish neat visuals, and practice reading your lines aloud smoothly.`;
      formativeAssessment = isPreschool
        ? "Fine-motor art participation & oral naming observation checklist (no writing/spelling/punctuation rubric)."
        : isEarly
        ? "Word-bank labeling accuracy, visual neatness, and project-card readiness checklist."
        : "Writing rubric (Grammar, Vocabulary, Mechanics, Project Readiness) and Peer Editing note.";
      break;

    case 5: // Lesson 5: Finalization of 21st-Century Project with Emphasis on Mediation
    default:
      focus = `21st-Century Project Showcase & Mediation (${modes.mediation})`;
      if (isPreschool) {
        objetivo = `share "${project}" using gestures, pointing, and ${profile.maxWordsLabel} to help classmates understand "${theme}" (${profile.cefr})`;
      } else {
        objetivo = `collaborate to finalize and present "${project}" using non-verbal and simple English mediation strategies (${modes.mediation} — not Spanish translation) (${profile.cefr})`;
      }
      stages = [
        {
          title: stageTitles[0],
          description: isPreschool
            ? `Engage: Welcome children to the "Helper Showcase Circle!" with a joyful "${theme}" cheer. Model: Show how good friends help each other understand English by pointing and acting out a card. Clarify: Remind everyone of friendly listening ears and big claps.`
            : `Engage: Welcome class to the "21st-Century Project & Mediation Showcase!" with a quick vocabulary energizer (${vocabList}). Model: Demonstrate 2 CEFR ${modes.mediation} strategies—visual pointing and simple English paraphrasing ("It is a..." / "In other words...", not translating to Spanish). Clarify: Review the clear showcase criteria together.`,
          duration: timings[0],
          neuroscienceTip: "Mediation & Empathetic Communication: Helping peers understand meaning activates empathy circuits (temporoparietal junction) and deepens conceptual mastery.",
        },
        {
          title: stageTitles[1],
          description: isPreschool
            ? `Model 2 kid-friendly mediation moves using the "${project}" visuals: (1) Show & Point clearly, and (2) Act It Out with a happy gesture while saying ${profile.maxWordsLabel}.`
            : `Review final showcase steps and transparent 1.0–5.0 MEDUCA evaluation criteria (Vocabulary, Structure, Fluency, and ${modes.mediation} Mediation). Confirm balanced team roles.`,
          duration: timings[1],
          neuroscienceTip: "Transparent Criteria Clarity: Clear expectations eliminate uncertainty and reduce cortisol during presentations.",
        },
        {
          title: stageTitles[2],
          description: isPreschool
            ? `Mini Rehearsal Circle: in pairs, children hold up their "${project}" artwork, practice one pointing gesture, and echo ${profile.maxWordsLabel} with a supportive buddy.`
            : `Team Finalization & Dress Rehearsal: groups assemble their "${project}", choose a mediation cue (visual aid, gesture, or simple English paraphrase), and run a quick 1-minute practice pass.`,
          duration: timings[2],
          neuroscienceTip: "Rehearsal & Anxiety Reduction: Gentle rehearsal prior to sharing dampens amygdala reactivity and boosts composure.",
        },
        {
          title: stageTitles[3],
          description: isPreschool
            ? `Final Showcase Circle: learners hold up their "${project}" craft and share ${profile.maxWordsLabel} with pointing/gestures while classmates applaud and echo warmly.`
            : `21st-Century Project Showcase: teams present "${project}" using target grammar (${grammar}), visuals, and authentic English mediation cues while audience peers engage with 1 question or thumbs-up check.`,
          duration: timings[3],
          neuroscienceTip: "Authentic Audience Encoding: Sharing with peers locks linguistic knowledge into long-term episodic memory.",
        },
        {
          title: stageTitles[4],
          description: isPreschool
            ? `Feelings Star Check & Praise: children point to or color 1–3 happy stars showing how much fun they had learning "${theme}" words and helping friends.`
            : `Evaluation & Peer/Self Feedback: teacher logs performance with the MEDUCA checklist/rubric; learners complete a brief self/peer check highlighting one strength and one mediation strategy used.`,
          duration: timings[4],
          neuroscienceTip: "Peer Recognition & Feedback Loop: Supportive feedback releases oxytocin and serotonin, turning assessment into growth.",
        },
        {
          title: stageTitles[5],
          description: `Metacognitive Celebration: ask learners "What can you now do in English about '${theme}'?" Award effort stars/badges and celebrate completing this 5-lesson Theme! ${nextCue}`,
          duration: timings[5],
          neuroscienceTip: "Dopaminergic Closure & Pride: Formal recognition reinforces intrinsic motivation and lasting positive association with English.",
        },
      ];
      homework = isPreschool
        ? `Take your "${project}" artwork or celebration star home and teach a family member 2 favorite "${theme}" words with gestures!`
        : `Share "${project}" with your family and explain 3 key ideas from "${theme}" in English using a visual or gesture.`;
      formativeAssessment = isPreschool
        ? "Helper-gesture mediation checklist, oral showcase participation, and happy-star self-check."
        : "MEDUCA 1.0–5.0 Project & Mediation Rubric (visual cue, gesture, simple English paraphrasing) plus self/peer reflection.";
      break;
  }

  return {
    lessonNum: safeLesson,
    focus,
    objetivo,
    outcome: currentOutcome.outcome,
    periodsRange: base.defaultPeriods || "2–3 períodos",
    communicationMode: currentOutcome.mode,
    themeModeSummary: modes.themeSummary,
    mediationType: modes.mediation,
    stages,
    homework,
    formativeAssessment,
    teacherComments: "(Record where instruction stopped today, which period to resume next, and any DUA/DLN adjustments — MEDUCA Guía, p. 19)",
  };
}

export interface StudentLearningSupports {
  ageBandLabel: string;
  cefr: string;
  attentionWindow: string;
  visualMaterials: string[];
  languageScaffolds: string[];
  cognitivePacing: string[];
  duaSupports: string[];
  iCanChecks: string[];
}

export function getStudentLearningSupports(
  gradeLevel: GradeLevel | undefined,
  lessonNum: number,
  scenario: Scenario,
  theme: string
): StudentLearningSupports {
  const resolved = inferGradeFromScenario(scenario, gradeLevel);
  const profile = GRADE_PROFILES[resolved];
  const vocabItems = scenario.vocabulario.split(",").map((w) => w.trim()).filter(Boolean);
  const wordBank = vocabItems.slice(0, 6).join(" • ") || theme;
  const shortGrammar = scenario.gramatica.split(",")[0].trim();
  const shortProject = scenario.proyecto.split("-")[0].trim();

  if (profile.band === "preschool") {
    return {
      ageBandLabel: profile.ageLabel,
      cefr: profile.cefr,
      attentionWindow: "5–8 min por actividad + pausa motora/canción",
      visualMaterials: [
        `Tarjetas grandes ilustradas (flashcards A4) y objetos reales para "${theme}" (${wordBank}).`,
        "Títere o peluche guía para modelar saludos y reducir ansiedad al hablar.",
        "Crayolas gruesas, papel grande, pegatinas y láminas para colorear o pegar (motricidad gruesa/fina inicial).",
        `Audio corto o canción rítmica con gestos TPR para reforzar ${scenario.pronunciacion}.`,
      ],
      languageScaffolds: [
        `Eco oral corto de ${profile.maxWordsLabel}: el docente modela lento con gesto y el grupo repite jugando.`,
        `Sin lectura ni escritura independiente: la comprensión se demuestra señalando, actuando o eligiendo tarjeta.`,
        `Mediación inicial (sin traducir): "Look!", "Point here!", mostrar la imagen e imitar el gesto para ayudar a un compañero.`,
      ],
      cognitivePacing: [
        "Dividir la clase en micro-bloques de 5–8 minutos alternando sentado en círculo y movimiento.",
        "Limitar vocabulario activo del día a 3–4 palabras concretas con doble codificación (imagen + gesto).",
        "Reforzar con rutina predecible (canción de inicio → juego con tarjetas → arte → canción de cierre).",
      ],
      duaSupports: [
        "Inglés emergente / silencioso: aceptar señalización, sonrisa o gesto TPR como evidencia válida antes del habla.",
        "Atención / energía alta (TDAH): asignar rol de ayudante (repartir tarjetas, sostener el títere) y pausas de salto/estiramiento.",
        "Motricidad fina / NEE: usar crayolas triangulares gruesas, pegatinas grandes o tarjetas laminadas en lugar de recortes complejos.",
        "Extensión (avanzados): invitar a nombrar 2 palabras juntas o guiar el gesto del grupo frente al círculo.",
      ],
      iCanChecks: [
        `Puedo señalar o imitar palabras clave de "${theme}" al escuchar la canción.`,
        `Puedo repetir ${profile.maxWordsLabel} con ayuda de una tarjeta o títere.`,
        `Puedo dibujar/decorar y mostrar mi trabajo de "${shortProject}" con un gesto amable.`,
      ],
    };
  }

  if (profile.band === "early") {
    return {
      ageBandLabel: profile.ageLabel,
      cefr: profile.cefr,
      attentionWindow: "8–10 min por actividad + pausa activa de 1 min",
      visualMaterials: [
        `Flashcards ilustradas con palabra visible en letra imprenta grande (${wordBank}).`,
        "Banco de palabras en cartel visible en el aula + tira visual de apoyo para sonidos.",
        `Hoja visual con espacio amplio para dibujar, emparejar palabra-imagen y copiar 2–3 palabras clave.`,
        `Objetos concretos o tarjetas de roles (Partner A / Partner B) para "${shortProject}".`,
      ],
      languageScaffolds: [
        `Banco de palabras visible: ${wordBank}.`,
        `Marcos orales/escritos cortos: "I see ___.", "Look at ___.", "${shortGrammar}".`,
        `Mediación básica en inglés: señalar la ilustración y decir "This is ___." (sin depender de traducción al español).`,
      ],
      cognitivePacing: [
        "Modelar siempre 1 ejemplo completo con la clase antes de pedir trabajo en parejas.",
        "Priorizar reconocimiento palabra-imagen y copiado guiado antes de producir frases sueltas.",
        "Incluir una pausa kinestésica breve entre la práctica auditiva y la actividad de dibujo/etiquetado.",
      ],
      duaSupports: [
        "Inglés emergente: emparejar con compañero guía y permitir responder señalando o usando el banco de palabras.",
        "TDAH / movimiento: alternar trabajo en mesa con búsqueda de tarjetas pegadas en la pared.",
        "Dislexia / motricidad fina: letra grande espaciada, renglones anchos, código de color y trazado opcional.",
        "Extensión (avanzados): agregar 1 palabra extra al dibujo o completar una segunda frase corta.",
      ],
      iCanChecks: [
        `Puedo identificar y repetir palabras clave de "${theme}" con ayuda de imágenes.`,
        `Puedo etiquetar o completar ${profile.maxWordsLabel} usando el Banco de Palabras.`,
        `Puedo compartir mi idea con un compañero usando una frase corta y un gesto.`,
      ],
    };
  }

  if (profile.band === "mid") {
    return {
      ageBandLabel: profile.ageLabel,
      cefr: profile.cefr,
      attentionWindow: "10–12 min por bloque + chequeo rápido entre pares",
      visualMaterials: [
        `Tarjetas temáticas y organizador gráfico visual (mapa de ideas o tabla simple) para "${theme}".`,
        `Póster de referencia gramatical codificado por color (${shortGrammar}).`,
        `Guía impresa/digital de lectura corta y banco de palabras (${wordBank}).`,
        `Materiales de elaboración para "${shortProject}" (cartulina, marcadores, tarjetas de rol).`,
      ],
      languageScaffolds: [
        `Banco de vocabulario temático: ${wordBank}.`,
        `Marcos de oración guiados: "Today we use ___.", "According to the picture/text, ___.", "${shortGrammar}".`,
        `Estrategias de mediación CEFR: apoyar con visuales, dar un ejemplo simple en inglés o repetir más despacio (no solo traducir).`,
      ],
      cognitivePacing: [
        "Segmentar audios/lecturas en partes breves con una pregunta guía visible antes de empezar.",
        "Usar 'Piensa–Compara–Comparte' (Think-Pair-Share) antes de pedir respuestas en plenaria.",
        "Verificar comprensión con mini-pizarras o pulgares arriba/abajo para corregir a tiempo.",
      ],
      duaSupports: [
        "Inglés emergente: ofrecer lista de opciones reducida (2–3 opciones) y marcos de respuesta con inicio impreso.",
        "TDAH / atención: dividir la tarea en pasos numerados marcables con ✓ y turnos activos en equipo.",
        "Dislexia / escritura: fuente clara, apoyo de diccionario visual/flashcards y opción de dictar al compañero.",
        "Extensión (avanzados): redactar 1 oración adicional con detalle o liderar el rol de mediador del equipo.",
      ],
      iCanChecks: [
        `Puedo reconocer ideas principales y usar ${wordBank.split(" • ").slice(0, 3).join(", ")} en contexto.`,
        `Puedo formar ${profile.maxWordsLabel} aplicando ${shortGrammar}.`,
        `Puedo ayudar a un compañero a entender mi proyecto "${shortProject}" usando apoyo visual y gestos.`,
      ],
    };
  }

  // Upper primary: 5th & 6th Grade (A1.3 – A2.1)
  return {
    ageBandLabel: profile.ageLabel,
    cefr: profile.cefr,
    attentionWindow: "12–15 min por fase + metacognición y coevaluación",
    visualMaterials: [
      `Infografía, lectura contextualizada o audio breve sobre "${theme}" vinculado al contexto panameño.`,
      `Banco léxico y guía de fonemas (${scenario.pronunciacion}) + rúbrica MEDUCA 1.0–5.0 visible desde el inicio.`,
      `Organizador gráfico (web conceptual / esquema de párrafo) y plantillas de revisión entre pares.`,
      `Recursos de producción para el proyecto del siglo XXI: "${shortProject}".`,
    ],
    languageScaffolds: [
      `Banco de vocabulario de unidad: ${wordBank}.`,
      `Conectores y marcos A1.3–A2.1: "First, ... Next, ... Finally, ..." | "We use ___ because ___." | "${shortGrammar}".`,
      `Mediación comunicativa auténtica: parafrasear en inglés sencillo ("In other words..."), usar ejemplos y señalar apoyos visuales sin reducir la mediación a traducir al español.`,
    ],
    cognitivePacing: [
      "Activar conocimientos previos antes del input y fraccionar tareas complejas en pasos claros (modelo → práctica guiada → desempeño).",
      "Incluir coevaluación con criterios transparentes (claridad, vocabulario, estructura y mediación) para reducir ansiedad.",
      "Cerrar con reflexión metacognitiva (¿qué estrategia me ayudó más a comunicarme hoy?).",
    ],
    duaSupports: [
      "Inglés emergente: proveer plantilla de párrafo con espacios clave, audio más lento (0.85x) y apoyo de compañero.",
      "TDAH / autorregulación: asignar rol concreto (coordinador, cronometrista, mediador visual) y lista de pasos visibles.",
      "Dislexia / escritura: permitir esquema visual previo, banco ortográfico a la vista y borrador antes de pasar al proyecto.",
      "Extensión (avanzados): ampliar el texto con una pregunta/opinión propia o entrevistar a otro equipo en inglés.",
    ],
    iCanChecks: [
      `Puedo comprender y resumir información clave de "${theme}" (audio y texto).`,
      `Puedo producir ${profile.maxWordsLabel} aplicando ${shortGrammar} y vocabulario de unidad.`,
      `Puedo mediar y presentar "${shortProject}" con apoyo visual, claridad y respeto a la audiencia.`,
    ],
  };
}

