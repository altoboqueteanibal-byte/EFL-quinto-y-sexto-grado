import { Scenario, FullLessonPlan, LessonStageDetail } from "../types";
import { leccionesBaseData, stageTitles } from "./curriculumData";

export function generateLessonPlan(
  lessonNum: number,
  theme: string,
  scenario: Scenario
): FullLessonPlan {
  const base = leccionesBaseData.find((l) => l.num === lessonNum) || leccionesBaseData[0];
  const vocabList = scenario.vocabulario.split(", ").slice(0, 6).join(", ");
  const grammar = scenario.gramatica;
  const project = scenario.proyecto;
  const pron = scenario.pronunciacion;
  const funcs = scenario.funciones;

  let stages: LessonStageDetail[] = [];
  let homework = "";
  let formativeAssessment = "";

  switch (lessonNum) {
    case 1: // Listening & Language Foundations
      stages = [
        {
          title: stageTitles[0],
          description: `Engage students with a 2-minute audio clip or video related to "${theme}". Ask: "What sounds or words did you hear?" Activate prior knowledge by showing physical flashcards or realia of ${vocabList}. Use Total Physical Response (TPR) gestures to introduce core verbs.`,
          duration: "10 min",
          neuroscienceTip: "Auditory Novelty & Attention Capture: Varying pitch, sound effects, and physical gestures stimulates dopamine release and activates the reticular activating system (RAS) for heightened focus.",
        },
        {
          title: stageTitles[1],
          description: `Present the listening focus task. Explain that students will listen to a short conversation about ${theme}. Introduce key target structures: ${grammar}. Model the active listening strategy: "Listen for key words and main ideas first." Highlight target phonemes: ${pron}.`,
          duration: "10 min",
          neuroscienceTip: "Cognitive Load Chunking: Presenting audio in 30-second segments with visual anchors prevents working memory overload and strengthens phonetic neural maps.",
        },
        {
          title: stageTitles[2],
          description: `Distribute a graphic listening worksheet (matching images to audio cues, gap-fill). Have students predict answers with a partner using sentence starters: "I think I will hear..." and "The main idea is...". Review key vocabulary pronunciation together.`,
          duration: "12 min",
          neuroscienceTip: "Predictive Coding in the Brain: Pre-reading questions and image prediction activate neural schema, making subsequent auditory recognition significantly faster and more accurate.",
        },
        {
          title: stageTitles[3],
          description: `Play the audio track twice. First pass: students circle recognized vocabulary words on their bingo/checklists. Second pass: students complete the guided comprehension items. In pairs, students turn to their buddy to verify answers and orally reconstruct the main message.`,
          duration: "15 min",
          neuroscienceTip: "Social Brain Activation: Buddy checks activate the prefrontal cortex and social neural circuits, lowering language anxiety (affective filter) and boosting retention.",
        },
        {
          title: stageTitles[4],
          description: `Review listening answers as a whole class using visual board checks. Conduct a quick oral check: "Who can tell me one keyword from the recording?" Administer a 2-question Exit Ticket: write 1 key vocabulary word and 1 main fact heard.`,
          duration: "8 min",
          neuroscienceTip: "Retrieval Practice & Dopamine Reinforcement: Immediate post-task retrieval cements synaptic connections and delivers a feeling of competence.",
        },
        {
          title: stageTitles[5],
          description: `Lead a short meta-cognitive reflection: "Which listening strategy helped you understand today (pictures, keywords, or buddy help)?" Connect today's listening input directly to the upcoming project: "${project}". Preview Lesson 2.`,
          duration: "5 min",
          neuroscienceTip: "Metacognitive Executive Function: Self-reflecting on learning strategies strengthens prefrontal executive networks and promotes a growth mindset.",
        },
      ];
      homework = `Listen to 1 English word from daily life or media, write it down, and draw a picture representing "${theme}".`;
      formativeAssessment = "Observation checklist during pair check, Exit Ticket (1 keyword + 1 main idea), listening worksheet accuracy score.";
      break;

    case 2: // Reading & Understanding Concepts
      stages = [
        {
          title: stageTitles[0],
          description: `Display a colorful illustrated reading passage or infographic on the board depicting "${theme}". Conduct a picture walk: "What is happening in image A?" Review vocabulary words (${vocabList}) using a K-W-L (Know, Want to know, Learned) visual chart.`,
          duration: "10 min",
          neuroscienceTip: "Visual Schema Priming: Processing visual images prior to text activates the occipital and temporal lobes, creating a conceptual scaffolding for reading comprehension.",
        },
        {
          title: stageTitles[1],
          description: `Introduce the short reading text about ${theme}. Demonstrate reading strategies aloud (scanning for bold keywords, underlining target grammar: ${grammar}). Model correct pronunciation and phrasing for target sounds (${pron}).`,
          duration: "10 min",
          neuroscienceTip: "Dual-Coding Theory: Pairing written text with teacher vocal modeling and gesture creates dual visual-auditory memory traces in long-term memory.",
        },
        {
          title: stageTitles[2],
          description: `Provide students with a structured reading guide containing True/False statements, text-matching, and sentence frames ("According to the text, ____"). Students read silently, then buddy-read sentences aloud with a classmate.`,
          duration: "12 min",
          neuroscienceTip: "Safe Oral Rehearsal: Buddy reading provides a low-stress environment that reduces cortisol levels, enabling smooth speech production and fluency practice.",
        },
        {
          title: stageTitles[3],
          description: `In small cooperative teams of 3-4, students locate 3 specific facts in the text related to ${funcs}. Teams write their findings on a mini whiteboard/poster using target vocabulary (${vocabList}) and present 1 sentence to the class.`,
          duration: "15 min",
          neuroscienceTip: "Cooperative Learning & Kinesthetic Engagement: Physical movement and group synthesis activate motor cortex pathways, increasing alertness and memory consolidation.",
        },
        {
          title: stageTitles[4],
          description: `Collect group whiteboards or check worksheets. Conduct a quick 'Thumbs Up/Thumbs Down' comprehension check on 3 key text facts. Students complete a 2-item fill-in-the-blank assessment using the target grammar.`,
          duration: "8 min",
          neuroscienceTip: "Immediate Feedback Loop: Correcting misconceptions right after reading prevents incorrect information from consolidating in synaptic connections.",
        },
        {
          title: stageTitles[5],
          description: `Ask students: "How did scanning help you find facts quickly?" Discuss how reading about ${theme} gives useful ideas for crafting the ${project}. Praise team effort and collaboration.`,
          duration: "5 min",
          neuroscienceTip: "Positive Emotional Anchoring: Verbal praise triggers dopamine release, associating English reading tasks with positive feelings.",
        },
      ];
      homework = `Reread the class story to a family member and circle 3 target vocabulary words in your textbook.`;
      formativeAssessment = "K-W-L chart participation, reading guide correctness, team whiteboard fact-finding rubric.";
      break;

    case 3: // Productive & Interactive Speaking
      stages = [
        {
          title: stageTitles[0],
          description: `Warm up with an interactive "Mix & Mingle" or "Find Someone Who..." speaking activity using physical picture cards of ${vocabList}. Model a quick 2-line dialogue with a student volunteer using polite expressions (${funcs}).`,
          duration: "10 min",
          neuroscienceTip: "Limbic System Activation & Movement: Gentle physical activity increases blood flow and oxygen supply to the brain, optimizing cognitive readiness for language output.",
        },
        {
          title: stageTitles[1],
          description: `Display target speaking sentence frames on the board (e.g., "I need ____, please." / "How much is ____?"). Explicitly model pronunciation, intonation, and stress patterns for ${pron}. Practice choir repetition with rhythmic clapping.`,
          duration: "10 min",
          neuroscienceTip: "Rhythmic Auditory Motor Entrainment: Clapping and rhythmic repetition synchronize brainwaves in the auditory cortex, making speech patterns easier to memorize.",
        },
        {
          title: stageTitles[2],
          description: `Assign pair roles (e.g., Buyer/Seller, Student A/Student B). Provide role-play cue cards with images and key target grammar (${grammar}). Pairs practice their dialogue 3 times, swapping roles on the 3rd attempt.`,
          duration: "12 min",
          neuroscienceTip: "Spaced Motor Practice: Repeated oral practice across role swaps strengthens motor speech pathways in Broca's area without causing mental fatigue.",
        },
        {
          title: stageTitles[3],
          description: `Pair Performance Time! Student pairs present their 3-line dialogue to another pair or in front of the class. Encourage natural gestures, eye contact, and loud, clear voices when expressing ${funcs}.`,
          duration: "15 min",
          neuroscienceTip: "Mirror Neurons & Observational Learning: Watching peers perform activates mirror neuron networks in observing students, reinforcing language patterns.",
        },
        {
          title: stageTitles[4],
          description: `Assess speaking performance using a 3-criteria checklist (Fluency, Vocabulary Use, Pronunciation). Provide immediate positive feedback ("Glow and Grow"). Peer assessment: classmates give 1 star for good volume.`,
          duration: "8 min",
          neuroscienceTip: "Peer Recognition & Social Reward: Receiving positive peer feedback releases oxytocin and serotonin, reinforcing communication confidence.",
        },
        {
          title: stageTitles[5],
          description: `Reflect on speaking growth: "What was easy about speaking today? What word will you practice more?" Connect dialogue fluency to the final presentation of the ${project}.`,
          duration: "5 min",
          neuroscienceTip: "Growth Mindset Reflection: Reframing mistakes as stepping stones builds resilience and neural adaptability in language learning.",
        },
      ];
      homework = `Practice your 2-line dialogue with a friend or family member at home using target words.`;
      formativeAssessment = "Teacher 3-point speaking rubric (Fluency, Vocab, Clarity), peer star feedback cards.";
      break;

    case 4: // Grammar in Context & Vocabulary Deepening
      stages = [
        {
          title: stageTitles[0],
          description: `Activate grammatical consciousness through a 3-minute inductive sentence game on the board based on "${theme}". Students identify patterns in contrasting sample sentences (${grammar}). Highlight target vocabulary words (${vocabList}).`,
          duration: "10 min",
          neuroscienceTip: "Inductive Pattern Recognition: The human brain is an organic pattern detector; discovering grammar rules through guided examples activates the striatum and deepens semantic retention.",
        },
        {
          title: stageTitles[1],
          description: `Explicitly clarify the target grammar rule (${grammar}) using color-coded sentence building blocks (Subjects in Blue, Verbs in Green, Objects/Time in Orange). Model positive, negative, and question forms using vocabulary from "${theme}". Practice target pronunciation and rhythm (${pron}).`,
          duration: "10 min",
          neuroscienceTip: "Color-Coded Semantic Chunking: Visual color differentiation reduces cognitive working memory load and accelerates syntax mastery in young language learners.",
        },
        {
          title: stageTitles[2],
          description: `Distribute a grammar structure puzzle worksheet (sentence unscramble, verb conjugation transformations, and word matrix). Students complete the first 3 items in pairs with teacher modeling.`,
          duration: "12 min",
          neuroscienceTip: "Scaffolded Guided Practice: Transitioning from teacher modeling to collaborative pair practice prevents affective filter spikes and builds syntax confidence.",
        },
        {
          title: stageTitles[3],
          description: `Interactive Syntax Relay or Board Game: In small teams of 3-4, students roll a dice or draw a vocabulary card and orally formulate a grammatically correct sentence using the target structure (${grammar}) to earn team points.`,
          duration: "15 min",
          neuroscienceTip: "Gamified Neural Engagement: Mild competitive gamification triggers dopamine release, promoting rapid syntactic retrieval and enthusiastic peer reinforcement.",
        },
        {
          title: stageTitles[4],
          description: `Formative Grammar Check: 3-item quick check on mini-whiteboards or slips. Students write 1 complete affirmative sentence and 1 question related to "${theme}".`,
          duration: "8 min",
          neuroscienceTip: "Targeted Formative Feedback: Immediate verification prevents erroneous neural synaptic patterns from consolidating into fossilized language habits.",
        },
        {
          title: stageTitles[5],
          description: `Synthesize grammar takeaways: "How does using ${grammar} help us express ${funcs}?" Connect today's grammatical accuracy to writing for the upcoming project: "${project}".`,
          duration: "5 min",
          neuroscienceTip: "Purposeful Metalinguistic Awareness: Explicitly linking grammar to communicative utility cements motivation and linguistic competence.",
        },
      ];
      homework = `Write 3 original sentences in your English notebook using target grammar (${grammar}) and vocabulary from "${theme}".`;
      formativeAssessment = "Whiteboard quick check (3 target sentences), error-correction checklist, oral relay accuracy.";
      break;

    case 5: // Guided Writing & Project Drafting
      stages = [
        {
          title: stageTitles[0],
          description: `Brainstorm writing ideas on the board using a Mind Map centered around "${theme}". Elicit action verbs and target nouns from students (${vocabList}). Write student suggestions clearly in a color-coded word bank.`,
          duration: "10 min",
          neuroscienceTip: "Mind Mapping & Semantic Networking: Visual mind maps activate both hemispheres, stimulating semantic memory associations prior to linear writing.",
        },
        {
          title: stageTitles[1],
          description: `Introduce the Writing Frame template (Introduction, 2-3 Detail Sentences, Closing). Model how to construct complete sentences using target grammar (${grammar}). Emphasize capital letters, spacing, and final punctuation.`,
          duration: "10 min",
          neuroscienceTip: "Scaffolded Cognitive Working Memory: Providing structural writing frames frees up cognitive capacity so students can focus on vocabulary selection and accuracy.",
        },
        {
          title: stageTitles[2],
          description: `Students work individually or in pairs to draft their 3-5 sentences using the word bank and sentence starters. Teacher circulates providing targeted mini-lessons on capitalization, spelling (${pron}), and grammar structure.`,
          duration: "12 min",
          neuroscienceTip: "Zone of Proximal Development (ZPD): Teacher scaffolding during drafting prevents frustration and strengthens sentence-construction pathways.",
        },
        {
          title: stageTitles[3],
          description: `Students transfer their finalized draft onto their project material (e.g., poster sheet, newsletter section, card) for the ${project}. They draw and color an accompanying illustration that matches their written text.`,
          duration: "15 min",
          neuroscienceTip: "Multimodal Synthesis: Combining graphic art with text writing engages both visual-spatial and linguistic regions, enhancing memory durability.",
        },
        {
          title: stageTitles[4],
          description: `Conduct a Peer Editing Gallery Walk: students place drafts on desks and use a simple checklist (Capitals? Punctuation? Target Vocab?) to leave 1 supportive sticky note for a classmate.`,
          duration: "8 min",
          neuroscienceTip: "Active Critical Evaluation: Reviewing peer work engages metacognition and allows students to spot errors in a constructive, non-threatening way.",
        },
        {
          title: stageTitles[5],
          description: `Students polish their writing based on peer feedback. Teacher praises writing accuracy and effort. Preview Lesson 6 (Mediation & Collaborative Project Finalization).`,
          duration: "5 min",
          neuroscienceTip: "Completion Satisfaction & Endorphins: Finishing a tangible written draft creates a sense of accomplishment and prepares the brain for presentation.",
        },
      ];
      homework = `Review your written draft, practice reading it aloud smoothly, and ensure your drawing is fully colored.`;
      formativeAssessment = "Writing rubric (Mechanics, Target Grammar, Vocabulary, Neatness), Peer Editing checklist sticky notes.";
      break;

    case 6: // Mediation & 21st-Century Project Collaboration
      stages = [
        {
          title: stageTitles[0],
          description: `Welcome class to "Project Collaboration & Mediation Station!" Review key unit concepts from "${theme}". Explain the role of Mediation: helping others understand English using gestures, visuals, simple words, and friendly explanations.`,
          duration: "10 min",
          neuroscienceTip: "Mediation & Empathetic Communication: Teaching students to mediate language activates empathy circuits (temporoparietal junction) and deepens conceptual mastery.",
        },
        {
          title: stageTitles[1],
          description: `Demonstrate 2 clear Mediation Strategies: (1) Visual Support (pointing to poster parts while speaking) and (2) Paraphrasing / Simplifying ("This means..."). Review the project collaborative criteria with the whole class.`,
          duration: "10 min",
          neuroscienceTip: "Explicit Modeling of Social Strategy: Observing clear strategy demonstrations lowers performance anxiety and clarifies expectations.",
        },
        {
          title: stageTitles[2],
          description: `Teams collaborate on finalizing their ${project}. Each member practices their presentation role and decides which visual or gesture mediation cue they will use to assist their team members.`,
          duration: "12 min",
          neuroscienceTip: "Rehearsal & Anxiety Reduction: Rehearsing speech right before public performance dampens amygdala reactivity and boosts executive composure.",
        },
        {
          title: stageTitles[3],
          description: `Rehearsal Simulation & Peer Coaching: Student pairs present to another pair in a 'Dress Rehearsal' circle. Peers provide 1 compliment and 1 friendly mediation tip using target vocabulary (${vocabList}).`,
          duration: "15 min",
          neuroscienceTip: "Peer Coaching Neural Synergy: Giving and receiving low-stakes peer feedback builds metacognitive monitoring and team trust.",
        },
        {
          title: stageTitles[4],
          description: `Team Readiness Check: Teacher checks off group readiness for the final project showcase using a collaborative checklist.`,
          duration: "8 min",
          neuroscienceTip: "Structured Milestone Verification: Confirming readiness provides a psychological anchor of confidence before formal evaluation.",
        },
        {
          title: stageTitles[5],
          description: `Wrap-up and preview Period 7 (Final Showcase, Assessment & Celebration). Celebrate team collaboration with a high-energy chant.`,
          duration: "5 min",
          neuroscienceTip: "Anticipatory Excitement: Creating positive anticipation fosters high dopamine state for the final synthesis lesson.",
        },
      ];
      homework = `Practice your project presentation lines in front of a mirror or family member.`;
      formativeAssessment = "Collaborative Mediation Checklist, Peer Rehearsal Feedback, Team Readiness Score.";
      break;

    case 7: // Assessment, Remediation & Celebration
    default:
      stages = [
        {
          title: stageTitles[0],
          description: `Welcome class to "Grand Unit Showcase & Celebration!" Energize the class with a quick 3-minute vocabulary cheer covering "${theme}" words (${vocabList}). Outline the celebration and presentation stations.`,
          duration: "10 min",
          neuroscienceTip: "Positive Affect & Memory Consolidation: Starting an evaluation session with celebration and rhythm primes the brain for optimal recall without anxiety.",
        },
        {
          title: stageTitles[1],
          description: `Teacher reviews the 1.0–5.0 MEDUCA Scoring Rubric (Vocabulary, Grammar, Fluency, Mediation) and sets a supportive, respectful audience atmosphere.`,
          duration: "10 min",
          neuroscienceTip: "Transparent Criteria Clarity: Clear assessment expectations eliminate uncertainty, reducing cortisol levels during oral presentations.",
        },
        {
          title: stageTitles[2],
          description: `Project Showcase Exhibition: Groups present their final ${project} to the classroom audience or rotated guest tables. Students speak with confidence using target grammar (${grammar}).`,
          duration: "12 min",
          neuroscienceTip: "Authentic Audience Encoding: Presenting to peers locks linguistic knowledge into long-term episodic memory via social valence.",
        },
        {
          title: stageTitles[3],
          description: `Targeted Remediation & Extension Stations: While teacher records rubric scores, students complete either: (Station A) Remediation puzzle/match cards for difficult sounds (${pron}), or (Station B) Creative extension challenge writing a dialogue bonus.`,
          duration: "15 min",
          neuroscienceTip: "Differentiated Neuroplasticity: Providing leveled consolidation tasks ensures both struggling and advanced learners remain in their optimal zone of cognitive growth.",
        },
        {
          title: stageTitles[4],
          description: `Self-Assessment & Metacognitive Synthesis: Students complete a Unit Self-Reflection sheet: "What I learned in ${theme}", "My favorite English word", and circle their effort star (1 to 5).`,
          duration: "8 min",
          neuroscienceTip: "Metacognitive Self-Appraisal: Structured self-assessment strengthens anterior cingulate cortex activity and develops lifelong learning agency.",
        },
        {
          title: stageTitles[5],
          description: `Unit Graduation Celebration! Award MEDUCA Certificate badges and praise student growth and dedication. Official sign-off of the unit weekly plan.`,
          duration: "5 min",
          neuroscienceTip: "Dopaminergic Closure & Pride: Formal recognition releases dopamine and oxytocin, instilling intrinsic motivation and pride in English learning.",
        },
      ];
      homework = `Share your MEDUCA English Certificate or project with your family and teach them 3 new words!`;
      formativeAssessment = "MEDUCA 1.0–5.0 Official Rubric, Self-Assessment reflection sheet, Unit Portfolio Completion.";
      break;
  }

  return {
    lessonNum,
    focus: base.focus,
    objetivo: base.objetivo,
    stages,
    homework,
    formativeAssessment,
    teacherComments: "(To be completed by teacher post-instruction)",
  };
}
