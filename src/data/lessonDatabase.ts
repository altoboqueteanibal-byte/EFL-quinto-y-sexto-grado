import { GradeLevel, LessonMaterialData, Scenario } from "../types";

export interface ScenarioMaterialsBank {
  scenarioId: string;
  grade: GradeLevel;
  scenarioName: string;
  theme: string;
  listening: {
    title: string;
    speakers: string[];
    lines: { speaker: string; text: string }[];
    questions: { question: string; answer: string; options: string[] }[];
    tprActions: string[];
  };
  reading: {
    title: string;
    storyText: string;
    comprehensionQuestions: { question: string; answer: string; type: "mc" | "open"; options?: string[] }[];
    vocabularySpotlight: { word: string; meaning: string }[];
  };
  speaking: {
    scenarioContext: string;
    lines: { speaker: string; text: string; audioHint?: string }[];
    phonemeDrill: { sound: string; words: string[]; minimalPair: string };
  };
  writing: {
    prompt: string;
    writingModel: string;
    sentenceStarters: string[];
    graphicOrganizerType: string;
  };
  project: {
    title: string;
    steps: string[];
    mediationPhrases: string[];
    rubricCriteria: { criterion: string; level5: string; level3: string; level1: string }[];
  };
}

export const detailedLessonDatabase: Record<string, ScenarioMaterialsBank> = {
  // Pre-Kinder PK_S1: Meeting New Friends
  "pre-k-PK_S1": {
    scenarioId: "PK_S1",
    grade: "pre-k",
    scenarioName: "Meeting New Friends",
    theme: "Hello, Friend!",
    listening: {
      title: "Audio Track PK.1: The Welcome Puppet Song",
      speakers: ["Teacher Ana", "Puppet Squeaky", "Children"],
      lines: [
        { speaker: "Teacher Ana", text: "Hello boys and girls! Welcome to school!" },
        { speaker: "Puppet Squeaky", text: "Hello friends! My name is Squeaky!" },
        { speaker: "Children", text: "Hello Squeaky! Good morning!" },
        { speaker: "Puppet Squeaky", text: "What is your name?" },
        { speaker: "Teacher Ana", text: "I am Teacher Ana. Let's sing our friendship song together!" },
      ],
      questions: [
        { question: "What is the puppet's name?", answer: "Squeaky", options: ["Squeaky", "Tommy", "Rocky"] },
        { question: "What greeting do the children say?", answer: "Hello", options: ["Goodbye", "Hello", "Good night"] },
        { question: "What is the teacher's name?", answer: "Teacher Ana", options: ["Teacher Maria", "Teacher Ana", "Teacher Carlos"] },
      ],
      tprActions: [
        "Wave right hand high in the air while saying 'Hello!'",
        "Point to chest with two thumbs while saying 'My name is...'",
        "Shake hands gently with a friend on 'Friends!'",
      ],
    },
    reading: {
      title: "Picture Walk: Welcome to Our Classroom!",
      storyText: "Look at the colorful picture card! Squeaky the friendly monkey is holding a red apple. He waves with a big happy smile. The children sit in a circle on the soft rug. They point to their name badges with bright stickers. Squeaky says: 'Hello, friends!'",
      comprehensionQuestions: [
        { question: "Who is holding the red apple?", answer: "Squeaky the monkey", type: "open" },
        { question: "Where do the children sit?", answer: "In a circle on the rug", type: "open" },
        { question: "What do the children wear on their shirts?", answer: "Their name badges with stickers", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Hello (greeting)", meaning: "A friendly word we say when we see someone" },
        { word: "Friend (noun)", meaning: "Someone we play and share with at preschool" },
        { word: "Name (noun)", meaning: "What people call you (e.g., Sofia, Mateo)" },
      ],
    },
    speaking: {
      scenarioContext: "Two preschool friends meet on the playground rug and exchange greetings with puppet props.",
      lines: [
        { speaker: "Friend 1", text: "Hello! My name is Sofia.", audioHint: "Cheerful greeting with wave" },
        { speaker: "Friend 2", text: "Hi Sofia! I am Mateo.", audioHint: "Smiling response" },
        { speaker: "Friend 1", text: "Nice to meet you, Mateo!", audioHint: "Gentle high five" },
        { speaker: "Friend 2", text: "Let's play with blocks!", audioHint: "Happy invitation" },
      ],
      phonemeDrill: {
        sound: "/h/ in 'hello' and /f/ in 'friend'",
        words: ["hello", "hi", "hand", "friend", "fun"],
        minimalPair: "Soft breath /h/ vs lip-teeth friction /f/",
      },
    },
    writing: {
      prompt: "Decorate your personal Friendship Name Badge with colored stickers and trace your first initial.",
      writingModel: "Badge: [PHOTO] - Hello, My Name is SOFIA! ⭐",
      sentenceStarters: [
        "Hello, I am...",
        "My favorite color is...",
        "I like to play with...",
      ],
      graphicOrganizerType: "Name Badge Shape Card with Tactile Borders",
    },
    project: {
      title: "My Name Tag Badge & Friendship Welcome Circle",
      steps: [
        "Step 1: Choose your favorite color cardstock badge shape (star, circle, heart).",
        "Step 2: Paste your smiling photo or self-portrait drawing in the center.",
        "Step 3: Decorate the borders with tactile foam stickers and trace your name initial.",
        "Step 4: Stand proudly in the Friendship Circle, wave to classmates, and announce: 'Hello! I am [Name]!'",
      ],
      mediationPhrases: [
        "'Look at my badge!'",
        "'My name is [Name]!'",
        "'High five, friend!'",
      ],
      rubricCriteria: [
        { criterion: "Greeting & Name Clarity", level5: "Confidently says 'Hello, I am [Name]' with loud, cheerful voice.", level3: "States name with teacher prompting or whisper.", level1: "Smiles or points to badge with gesture support." },
        { criterion: "Friendly Gestures (Mediation)", level5: "Enthusiastically waves and smiles during circle showcase.", level3: "Uses a slight hand wave with teacher modeling.", level1: "Observes peers quietly." },
        { criterion: "Badge Craftsmanship", level5: "Badge is colorful, neatly decorated, and student's photo/name is clearly featured.", level3: "Badge is decorated with basic shapes.", level1: "Badge completed with 1:1 adult assistance." },
      ],
    },
  },

  // Kindergarten K_S1: Kindergarten Welcome & Feelings
  "kinder-K_S1": {
    scenarioId: "K_S1",
    grade: "kinder",
    scenarioName: "Kindergarten Welcome & Feelings",
    theme: "Hello Again, Friends!",
    listening: {
      title: "Audio Track K.1: The Morning Feelings Check-In",
      speakers: ["Teacher Carlos", "Camila", "Diego"],
      lines: [
        { speaker: "Teacher Carlos", text: "Good morning kindergarteners! How do you feel today?" },
        { speaker: "Camila", text: "Good morning Teacher Carlos! I am so excited to be at school!" },
        { speaker: "Diego", text: "I was a little sleepy this morning, but now I am happy!" },
        { speaker: "Teacher Carlos", text: "Wonderful! Let's spin our Classroom Feelings Wheel!" },
      ],
      questions: [
        { question: "How does Camila feel today?", answer: "Excited", options: ["Excited", "Sad", "Angry"] },
        { question: "How does Diego feel now?", answer: "Happy", options: ["Sleepy", "Happy", "Hungry"] },
        { question: "What classroom tool will they spin?", answer: "Feelings Wheel", options: ["Clock", "Feelings Wheel", "Globe"] },
      ],
      tprActions: [
        "Reach arms to the sky and jump for 'Excited!'",
        "Place both hands over heart and take a deep breath for 'Calm'",
        "Smile big and flash two thumbs up for 'Happy!'",
      ],
    },
    reading: {
      title: "Illustrated Story: Leo the Lion's First Day",
      storyText: "Leo the Lion arrives at kindergarten. His backpack is shiny blue. At first, Leo feels shy. His teacher smiles and gives him a welcome sticker. Leo sees blocks and paints. He meets Mia the monkey. Leo smiles and says: 'I am happy now!'",
      comprehensionQuestions: [
        { question: "What color is Leo's backpack?", answer: "Shiny blue", type: "open" },
        { question: "How did Leo feel at first?", answer: "Shy", type: "open" },
        { question: "How does Leo feel after meeting Mia?", answer: "Happy", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Happy (adj.)", meaning: "Feeling joyful and smiling bright" },
        { word: "Excited (adj.)", meaning: "Full of energy and eager to play and learn" },
        { word: "Calm (adj.)", meaning: "Feeling peaceful and relaxed in our classroom" },
      ],
    },
    speaking: {
      scenarioContext: "Two kindergarten students use the Feelings Wheel to share their mood during morning check-in.",
      lines: [
        { speaker: "Student 1", text: "Good morning! How are you today?", audioHint: "Friendly inquiry" },
        { speaker: "Student 2", text: "I am happy and excited! How are you?", audioHint: "Joyful smile" },
        { speaker: "Student 1", text: "I am calm and ready to learn.", audioHint: "Relaxed tone" },
        { speaker: "Student 2", text: "Let's be great helpers today!", audioHint: "Team fist bump" },
      ],
      phonemeDrill: {
        sound: "/h/ in 'happy' and /s/ in 'sad'",
        words: ["happy", "hello", "help", "sad", "smile", "school"],
        minimalPair: "Aspirated /h/ vs unvoiced sibilant /s/",
      },
    },
    writing: {
      prompt: "Draw your face on the Feelings Wheel and circle the emotion word that matches how you feel today.",
      writingModel: "My Kindergarten Feeling: I am HAPPY today! [DRAWING: Big Smile 😊]",
      sentenceStarters: [
        "Today I feel...",
        "I am ready to...",
        "My smile is...",
      ],
      graphicOrganizerType: "4-Quadrant Emotion Face Mat (Happy, Excited, Calm, Sleepy)",
    },
    project: {
      title: "Feelings Wheel Chart & Kindergarten Welcome Banner",
      steps: [
        "Step 1: Color each quadrant of your Feelings Wheel (Yellow = Excited, Green = Happy, Blue = Calm).",
        "Step 2: Draw expressive eyes and smiles on each quadrant.",
        "Step 3: Attach a colorful clothespin with your name and photo.",
        "Step 4: Spin the wheel and present to your partner: 'I am happy because school is fun!'",
      ],
      mediationPhrases: [
        "'Are you okay, friend?'",
        "'Look, I am happy!'",
        "'I can help you!'",
      ],
      rubricCriteria: [
        { criterion: "Emotion Expression", level5: "Expresses feelings clearly using 'I am [happy/excited/calm]' with accurate pronunciation.", level3: "Identifies feeling with single-word response ('happy').", level1: "Points to emotion emoji with nonverbal gesture." },
        { criterion: "Social Interaction & Empathy", level5: "Asks partner 'How are you?' and responds with friendly posture.", level3: "Answers when asked with prompting.", level1: "Observes partner interaction." },
        { criterion: "Wheel Presentation", level5: "Neatly moves clothespin to correct quadrant and shares reason.", level3: "Presents wheel with teacher help.", level1: "Holds up wheel for display." },
      ],
    },
  },

  // 5th Grade S1: Following Instructions at School
  "5th-S1": {
    scenarioId: "S1",
    grade: "5th",
    scenarioName: "Following Instructions at School",
    theme: "Let's Make a Poster!",
    listening: {
      title: "Audio Track 1.1: Craft Time with Teacher Elena",
      speakers: ["Teacher Elena", "Mateo", "Sofia"],
      lines: [
        { speaker: "Teacher Elena", text: "Good morning class! Today we are making our English classroom poster." },
        { speaker: "Mateo", text: "Teacher, what materials do we need first?" },
        { speaker: "Teacher Elena", text: "First, take out your colored paper and scissors. Next, cut the paper along the dotted lines." },
        { speaker: "Sofia", text: "Should we glue the pictures now?" },
        { speaker: "Teacher Elena", text: "Then, paste the pictures with glue. Finally, write your name at the top with a blue marker!" },
      ],
      questions: [
        { question: "What is the first step according to Teacher Elena?", answer: "Take out paper and scissors", options: ["Take out paper and scissors", "Write your name", "Clean the desk"] },
        { question: "What tool is used to cut the paper?", answer: "Scissors", options: ["Glue", "Scissors", "Ruler"] },
        { question: "What is the final step in making the poster?", answer: "Write your name at the top", options: ["Fold the paper", "Write your name at the top", "Throw away the trash"] },
      ],
      tprActions: [
        "Mime holding scissors and making 3 cutting motions ('Cut, cut, cut')",
        "Mime opening a glue stick and pressing paper ('Paste, paste')",
        "Raise hand and pretend to write with a marker in the air ('Write your name!')",
      ],
    },
    reading: {
      title: "The Step-by-Step Art Workshop at Escuela República de Panamá",
      storyText: "Every Friday, Grade 5 students have an English art workshop. Carlos and his team want to make a colorful poster about school rules. First, Carlos folds the green cardboard in half. Next, Ana cuts out drawings of students raising their hands. Then, David carefully glues the images onto the poster. Finally, they use colorful markers to write: 'Be kind, listen carefully, and raise your hand.' Their teacher hangs the poster on the classroom wall for everyone to see.",
      comprehensionQuestions: [
        { question: "What day does the class have the English art workshop?", answer: "Every Friday", type: "mc", options: ["Every Monday", "Every Friday", "On weekends"] },
        { question: "What is the first action Carlos does with the cardboard?", answer: "He folds the green cardboard in half.", type: "open" },
        { question: "Which school rule did the team write on their poster?", answer: "'Be kind, listen carefully, and raise your hand.'", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Fold (v.)", meaning: "To bend one part of paper over another part" },
        { word: "Paste / Glue (v.)", meaning: "To stick things together using adhesive" },
        { word: "Cardboard (n.)", meaning: "Thick, stiff paper used for making posters or boxes" },
      ],
    },
    speaking: {
      scenarioContext: "Two classmates are preparing their English poster station and giving each other instructions.",
      lines: [
        { speaker: "Student A", text: "Hello! First, can you pass me the scissors, please?", audioHint: "Polite imperative tone" },
        { speaker: "Student B", text: "Sure! Here are the scissors. Next, what do we cut?", audioHint: "Clear rising question" },
        { speaker: "Student A", text: "Cut the yellow circles. Then, let's paste them here.", audioHint: "Sequenced direction" },
        { speaker: "Student B", text: "Great idea! Finally, I will write our title with the marker.", audioHint: "Enthusiastic completion" },
      ],
      phonemeDrill: {
        sound: "/p/ vs /b/ & /s/ in sequencing words",
        words: ["Paper", "Paste", "Poster", "Scissors", "Start"],
        minimalPair: "Paste vs. Base | Pen vs. Ben",
      },
    },
    writing: {
      prompt: "Write a 4-step 'How-To Guide' explaining how to make a craft or organize your school desk.",
      writingModel: "How to Make a School Badge:\nFirst, take a piece of white paper.\nNext, draw your favorite school subject with a pencil.\nThen, color the picture and cut the circle with scissors.\nFinally, paste the badge on your notebook.",
      sentenceStarters: [
        "First, I take...",
        "Next, we cut / fold...",
        "Then, you paste...",
        "Finally, decorate with...",
      ],
      graphicOrganizerType: "4-Box Sequential Process Flowchart (First ➡️ Next ➡️ Then ➡️ Finally)",
    },
    project: {
      title: "Classroom 'How-To' Illustrated Guide Poster",
      steps: [
        "Step 1: Choose a school activity (Making a card, folding an origami bird, or sharpening pencils).",
        "Step 2: Write 4 sequenced imperative sentences using First, Next, Then, and Finally.",
        "Step 3: Draw and color 4 matching instructional pictures.",
        "Step 4: Present your guide to a partner using gestures to mediate each step.",
      ],
      mediationPhrases: [
        "'Let me show you: this picture means fold the paper.'",
        "'In simple words, you must cut here.'",
        "'Do you need help with the glue? Like this!'",
      ],
      rubricCriteria: [
        { criterion: "Sequencing & Grammar", level5: "Uses 4 sequencing words (First, Next...) with correct imperatives perfectly.", level3: "Uses 2-3 sequencing words with minor grammar errors.", level1: "Missing sequencing words or unclear instructions." },
        { criterion: "Pronunciation & Clarity", level5: "Pronounces /p/, /f/, and /s/ clearly with intelligible phrasing.", level3: "Intelligible with occasional pronunciation hesitations.", level1: "Difficult to understand due to frequent mispronunciations." },
        { criterion: "Mediation & Peer Support", level5: "Uses clear gestures, pointing, and paraphrasing to help partner understand.", level3: "Uses some visual gestures when prompted.", level1: "Does not use gestures or mediation strategies." },
      ],
    },
  },

  // 5th Grade S3: The Local Farm Stand (Mercadito)
  "5th-S3": {
    scenarioId: "S3",
    grade: "5th",
    scenarioName: "The Local Farm Stand",
    theme: "How Much Are the Bananas?",
    listening: {
      title: "Audio Track 3.1: Morning at Boquete Agricultural Market",
      speakers: ["Vendor Don Checho", "Lucia"],
      lines: [
        { speaker: "Vendor Don Checho", text: "Good morning! Welcome to the farm stand. We have fresh tropical fruits today." },
        { speaker: "Lucia", text: "Good morning! I need some fruits for breakfast. How much are the ripe papayas?" },
        { speaker: "Vendor Don Checho", text: "The papayas are one dollar each, very sweet and fresh from the farm!" },
        { speaker: "Lucia", text: "I would like two papayas, please. And how much are the bananas?" },
        { speaker: "Vendor Don Checho", text: "The bananas are fifty cents per bunch. Would you like some avocados too?" },
        { speaker: "Lucia", text: "Yes, please! Here is three dollars. Thank you, Don Checho!" },
      ],
      questions: [
        { question: "Where does the conversation take place?", answer: "At the farm stand / agricultural market", options: ["At the school library", "At the farm stand", "At the beach"] },
        { question: "How much are the papayas?", answer: "One dollar each", options: ["Fifty cents", "One dollar each", "Two dollars"] },
        { question: "How many papayas does Lucia buy?", answer: "Two papayas", options: ["One papaya", "Two papayas", "Three papayas"] },
      ],
      tprActions: [
        "Mime holding a basket and picking fruits ('Put in the basket')",
        "Hold out imaginary coins / balboas and ask 'How much?'",
        "Give a thumbs up and say 'Fresh and delicious!'",
      ],
    },
    reading: {
      title: "Fresh Harvest at the Mercado de Abastos",
      storyText: "Every Saturday morning, families visit the local farm stand in Chiriquí. The farmers display colorful fresh produce in wooden crates. You can find ripe yellow bananas, sweet red watermelons, green avocados, and juicy papayas. Customers use polite expressions like 'I would like three pineapples, please' and 'How much are the plantains?'. Buying local fruits supports Panamanian farmers and provides healthy nutrition for growing children.",
      comprehensionQuestions: [
        { question: "When do families visit the local farm stand?", answer: "Every Saturday morning", type: "mc", options: ["Every Saturday morning", "On Monday nights", "During recess"] },
        { question: "Name three tropical fruits mentioned in the reading.", answer: "Bananas, watermelons, avocados, papayas, pineapples, plantains", type: "open" },
        { question: "Why is buying from local farm stands beneficial?", answer: "It supports Panamanian farmers and provides healthy nutrition.", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Farm Stand (n.)", meaning: "A small outdoor stall where farmers sell fresh crops" },
        { word: "Bunch (n.)", meaning: "A group of things growing together, like bananas or grapes" },
        { word: "Balboa / Dollar (n.)", meaning: "The currency units used in Panama" },
      ],
    },
    speaking: {
      scenarioContext: "A customer visits a fruit and vegetable stall to inquire about prices and buy produce.",
      lines: [
        { speaker: "Customer", text: "Good afternoon! Can I have three ripe mangoes, please?", audioHint: "Polite request intonation" },
        { speaker: "Vendor", text: "Of course! They are fifty cents each. Anything else today?", audioHint: "Friendly welcoming vendor voice" },
        { speaker: "Customer", text: "Yes, how much is the big pineapple?", audioHint: "Clear WH-question pitch" },
        { speaker: "Vendor", text: "The pineapple is one dollar and twenty-five cents.", audioHint: "Informative pricing" },
        { speaker: "Customer", text: "Perfect. Here is three dollars. Keep the change!", audioHint: "Satisfied closing" },
      ],
      phonemeDrill: {
        sound: "/p/ in 'papaya', /b/ in 'banana', /m/ in 'mango'",
        words: ["Papaya", "Plantain", "Banana", "Balboa", "Mango", "Market"],
        minimalPair: "Peach vs. Beach | Pear vs. Bear",
      },
    },
    writing: {
      prompt: "Design a colorful price menu for a Panamanian fruit stand and write 3 complete customer requests.",
      writingModel: "Panama Fresh Fruit Stand Menu:\n1. Sweet Papayas - $1.00 each\n2. Ripe Bananas - $0.50 per bunch\n3. Golden Pineapples - $1.50 each\n\nDialogue Sentences:\n- I would like two papayas and one pineapple, please.\n- How much are the bananas today?\n- The total is three dollars and fifty cents.",
      sentenceStarters: [
        "I would like [quantity] [fruit], please.",
        "How much is the [singular item]?",
        "How much are the [plural items]?",
        "Can I have [item], please?",
      ],
      graphicOrganizerType: "Bilingual Produce Price Board & Shopping Basket Organizer",
    },
    project: {
      title: "Mercadito Tropical Role-Play & Produce Board",
      steps: [
        "Step 1: In pairs, draw and cut out 5 local Panamanian fruits (mango, banana, papaya, pineapple, avocado).",
        "Step 2: Create a Price Board with Balboa / Dollar amounts.",
        "Step 3: Practice the role-play: 1 student is the Vendor, 1 is the Customer.",
        "Step 4: Present the simulated market transaction to the class using play money and fruit cards.",
      ],
      mediationPhrases: [
        "'Point to the fruit you want if you forget the English word.'",
        "'Fifty cents means half a balboa (medio dólar).'",
        "'Let me count the change with you: one, two, three.'",
      ],
      rubricCriteria: [
        { criterion: "Price & Polite Formulas", level5: "Uses 'How much...', 'I would like...', and 'Please/Thank you' fluently.", level3: "Asks prices correctly with occasional prompt needed.", level1: "Relies on single words without sentence frames." },
        { criterion: "Vocabulary & Currency", level5: "Accurately names 5+ fruits and numbers with correct pronunciation.", level3: "Names 3-4 fruits with slight hesitation.", level1: "Misidentifies key fruit vocabulary." },
        { criterion: "Interactive Mediation", level5: "Assists partner with price gestures and clear item pointing.", level3: "Uses visual props effectively.", level1: "No use of visual aids or props." },
      ],
    },
  },

  // 6th Grade S1: Our Community News
  "6th-S1": {
    scenarioId: "S1",
    grade: "6th",
    scenarioName: "Our Community News",
    theme: "Reporting From the School!",
    listening: {
      title: "Audio Track 1.1: Live Broadcast from the School Cultural Fair",
      speakers: ["Reporter Gabriela", "Director Morales"],
      lines: [
        { speaker: "Reporter Gabriela", text: "Good afternoon, viewers! This is Gabriela reporting live from the annual Cultural Fair at Escuela Central." },
        { speaker: "Director Morales", text: "Welcome Gabriela! We are thrilled to celebrate our district's rich history today." },
        { speaker: "Reporter Gabriela", text: "Director Morales, what exciting events took place this morning?" },
        { speaker: "Director Morales", text: "Students danced traditional cumbia, cooked delicious sancocho, and built a heritage museum exhibit in the gym." },
        { speaker: "Reporter Gabriela", text: "That sounds fantastic! Over two hundred parents visited the school today. Back to the studio!" },
      ],
      questions: [
        { question: "What is Gabriela's role in the broadcast?", answer: "News reporter / Student journalist", options: ["School nurse", "News reporter", "Bus driver"] },
        { question: "What traditional dance did the students perform?", answer: "Cumbia", options: ["Ballet", "Cumbia", "Hip hop"] },
        { question: "How many parents visited the cultural fair?", answer: "Over two hundred parents", options: ["Fifty parents", "Over two hundred parents", "Ten parents"] },
      ],
      tprActions: [
        "Hold an imaginary microphone and speak with broadcaster intonation",
        "Point to a pretend camera and signal '3, 2, 1, Action!'",
        "Mime holding a notepad and jotting down breaking news notes",
      ],
    },
    reading: {
      title: "Young Journalists Chronicle Anton's Bull-Festival Tradition",
      storyText: "Last weekend, 6th-grade students from Coclé worked as junior reporters for the community bulletin. They interviewed local artisans who created handcrafted wooden toys and colorful festival masks. 'We learned that our community was founded over two centuries ago,' explained student reporter Roberto. The team took high-resolution photographs, recorded voice interviews, and wrote short articles about traditional gastronomy. Their news article will be published in both the school magazine and the municipal library display.",
      comprehensionQuestions: [
        { question: "Who did the junior reporters interview in Coclé?", answer: "Local artisans making wooden toys and masks", type: "open" },
        { question: "Where will the finished news article be published?", answer: "In the school magazine and municipal library display", type: "mc", options: ["On television only", "In the school magazine and municipal library display", "In a sports store"] },
        { question: "What past-tense action verbs are used in the story?", answer: "worked, interviewed, created, learned, explained, took, recorded, wrote", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Reporter (n.)", meaning: "A person who investigates and reports news stories" },
        { word: "Headline (n.)", meaning: "The bold heading at the top of a newspaper article" },
        { word: "Heritage (n.)", meaning: "Valuable traditions and history passed down from ancestors" },
      ],
    },
    speaking: {
      scenarioContext: "A news anchor interviews a classmate about a memorable school event that happened last week.",
      lines: [
        { speaker: "Anchor", text: "Welcome to Community News! What event did your class organize last Friday?", audioHint: "Professional broadcast delivery" },
        { speaker: "Guest", text: "Last Friday, we organized a community park cleanup and tree planting day.", audioHint: "Informative past tense response" },
        { speaker: "Anchor", text: "That is wonderful! How many trees did students plant in the park?", audioHint: "Engaged investigative question" },
        { speaker: "Guest", text: "We planted twenty native mahogany trees because we want more shade and cleaner air.", audioHint: "Clear compound sentence with 'because'" },
        { speaker: "Anchor", text: "Thank you for sharing this inspiring update with our school!", audioHint: "Warm broadcast wrap-up" },
      ],
      phonemeDrill: {
        sound: "Past tense '-ed' endings: /t/ (cooked), /d/ (organized), /id/ (planted)",
        words: ["Danced (/t/)", "Interviewed (/d/)", "Planted (/id/)", "Visited (/id/)", "Reported (/id/)"],
        minimalPair: "Plant vs. Planted | Dance vs. Danced",
      },
    },
    writing: {
      prompt: "Write a 5-sentence News Flash Bulletin reporting on a recent school celebration or community project.",
      writingModel: "COMMUNITY NEWS FLASH: 6TH GRADE SCIENCE FAIR\nHeadline: Young Scientists Shine at Annual Fair!\nLast Thursday, 6th-grade students held their annual science fair in the school courtyard.\nStudents presented twelve innovative projects about solar energy and water conservation.\nParents and teachers visited each booth and asked questions.\nTeacher Carlos awarded first place to the Chagres River conservation model.\nThis event inspired our entire community to protect natural resources.",
      sentenceStarters: [
        "Headline: [Catchy Title with exclamation point]",
        "Last [day/week], students at [School Name] organized...",
        "They demonstrated / built / cooked...",
        "Many people visited because...",
        "In conclusion, this event showed that...",
      ],
      graphicOrganizerType: "Journalistic 5W+H Anchor Chart (Who, What, When, Where, Why, How)",
    },
    project: {
      title: "Classroom TV News Broadcast & Newspaper Front Page",
      steps: [
        "Step 1: Form a news team of 3 (News Anchor, Field Reporter, Eyewitness/Guest).",
        "Step 2: Choose a real or simulated community event (Festival, Sports Cup, Science Fair).",
        "Step 3: Draft a 6-line interview script using past simple verbs and compound sentences.",
        "Step 4: Perform a live 2-minute broadcast holding microphones and displaying a front-page poster.",
      ],
      mediationPhrases: [
        "'Let me rephrase: when we say 'heritage', we mean our grandparents' traditions.'",
        "'Look at this photograph on our front page to see the tree we planted.'",
        "'Let's summarize the main event in three simple bullet points.'",
      ],
      rubricCriteria: [
        { criterion: "Past Simple & Syntax", level5: "Uses regular and irregular past verbs (-ed / irregulars) with 90%+ accuracy.", level3: "Uses past tense verbs with minor hesitation or inconsistent endings.", level1: "Uses present tense predominantly for past events." },
        { criterion: "Fluency & Broadcaster Intonation", level5: "Speaks with confident cadence, clear sentence stress, and natural pauses.", level3: "Speaks intelligibly with some reading hesitation.", level1: "Reads in monotone without broadcast expression." },
        { criterion: "21st-Century Collaboration & Mediation", level5: "Active team coordination; uses visuals and paraphrasing to support listener comprehension.", level3: "Coordinates reasonably well with teammates.", level1: "Lack of teamwork or visual support." },
      ],
    },
  },

  // 6th Grade S7: Our Weather Report
  "6th-S7": {
    scenarioId: "S7",
    grade: "6th",
    scenarioName: "Our Weather Report",
    theme: "Today's Weather Will Be Sunny with Some Rain Later.",
    listening: {
      title: "Audio Track 7.1: Panama Regional Meteorological Forecast",
      speakers: ["Meteorologist Marcos", "Co-host Patricia"],
      lines: [
        { speaker: "Meteorologist Marcos", text: "Good morning Panama! Here is your official regional weather forecast for today." },
        { speaker: "Co-host Patricia", text: "Marcos, what can residents in Panama City expect this morning?" },
        { speaker: "Meteorologist Marcos", text: "The morning in Panama City will be bright and sunny with a high temperature of thirty-two degrees Celsius." },
        { speaker: "Co-host Patricia", text: "Will it rain during the afternoon?" },
        { speaker: "Meteorologist Marcos", text: "Yes! By three o'clock, heavy tropical showers and thunder will develop across the Pacific coast. Don't forget your umbrella!" },
        { speaker: "Co-host Patricia", text: "And in Chiriquí highlands?" },
        { speaker: "Meteorologist Marcos", text: "In Boquete and Volcán, it will be cool and foggy with temperatures around eighteen degrees." },
      ],
      questions: [
        { question: "What will the morning weather be like in Panama City?", answer: "Bright and sunny (32°C)", options: ["Snowy and cold", "Bright and sunny", "Heavy thunderstorm"] },
        { question: "What item should residents carry in the afternoon?", answer: "An umbrella", options: ["Sunglasses only", "An umbrella", "Heavy winter gloves"] },
        { question: "What is the expected weather in the Chiriquí highlands?", answer: "Cool and foggy (18°C)", options: ["Hot desert heat", "Cool and foggy", "Sunny beach weather"] },
      ],
      tprActions: [
        "Wipe brow and fan face for 'Sunny and hot!'",
        "Open an imaginary umbrella overhead for 'Heavy afternoon rain!'",
        "Shiver and wrap arms around chest for 'Cool highland breeze!'",
      ],
    },
    reading: {
      title: "Understanding Panama's Tropical Weather Patterns",
      storyText: "Panama has a unique tropical climate with two primary seasons: the dry season (verano) and the rainy season (invierno). During the rainy season, mornings often start with blue skies and warm temperatures. However, high humidity causes large cumulonimbus clouds to form by early afternoon. Meteorologists use satellite radar to predict when storms will arrive. When heavy rains are forecasted, schools advise students to wear waterproof raincoats, carry sturdy umbrellas, and stay away from overflowing riverbanks.",
      comprehensionQuestions: [
        { question: "What are the two main seasons in Panama called?", answer: "Dry season (verano) and rainy season (invierno)", type: "open" },
        { question: "Why do heavy clouds form by the afternoon in Panama?", answer: "Because high humidity and heat create cumulonimbus storm clouds.", type: "open" },
        { question: "What safety advice is given during heavy rain forecasts?", answer: "Wear waterproof raincoats, carry umbrellas, and avoid overflowing rivers.", type: "open" },
      ],
      vocabularySpotlight: [
        { word: "Forecast (n./v.)", meaning: "A prediction of future weather conditions based on meteorological data" },
        { word: "Humidity (n.)", meaning: "The amount of moisture and water vapor present in the air" },
        { word: "Degrees Celsius (n.)", meaning: "The metric measurement unit for air temperature" },
      ],
    },
    speaking: {
      scenarioContext: "A student TV weather reporter presents the live provincial forecast using a weather map.",
      lines: [
        { speaker: "Reporter", text: "Welcome to Channel 6 Weather! In Colón and the Caribbean coast, it will be cloudy with scattered showers all day.", audioHint: "Authoritative weather tone" },
        { speaker: "Anchor", text: "Thank you! What is the advice for outdoor sports today?", audioHint: "Prompting question" },
        { speaker: "Reporter", text: "If you plan to play soccer, you should practice indoors because thunder will start around 2 PM.", audioHint: "First conditional advice: 'If... will...'" },
        { speaker: "Anchor", text: "What about tomorrow's outlook?", audioHint: "Follow-up question" },
        { speaker: "Reporter", text: "Tomorrow will be mostly sunny with breezy winds from the north. Have a safe day!", audioHint: "Upbeat sign-off" },
      ],
      phonemeDrill: {
        sound: "/w/ in 'weather/wind/will' vs /v/ in 'very/verano'",
        words: ["Weather", "Windy", "Warm", "Waterproof", "Very", "Visibility"],
        minimalPair: "Wet vs. Vet | West vs. Vest",
      },
    },
    writing: {
      prompt: "Draft a 4-city Panama Provincial Weather Forecast script with temperatures, conditions, and recommendations.",
      writingModel: "PANAMA NATIONAL WEATHER BULLETIN:\n1. Panama City: Tomorrow will be sunny in the morning (31°C). Rain will fall in the afternoon. Recommendation: Carry an umbrella.\n2. Bocas del Toro: Tropical showers will continue across the islands (28°C). Recommendation: Wear a waterproof raincoat.\n3. Boquete: The weather will be breezy and cool (19°C) with morning fog. Recommendation: Wear a light jacket.\n4. Herrera / Chitré: It will be hot and dry with clear skies (33°C). Recommendation: Drink plenty of fresh water.",
      sentenceStarters: [
        "In [Province/City], the weather will be [condition] with a high of [degrees]°C.",
        "There will be [scattered rain / strong winds / sunshine] in the [morning / afternoon].",
        "If you go outside, you should [action recommendation].",
      ],
      graphicOrganizerType: "Provincial Map Forecast Grid with Weather Symbol Icons (☀️ 🌧️ ⛈️ 💨)",
    },
    project: {
      title: "Live TV Weather Broadcast with Regional Map Props",
      steps: [
        "Step 1: Draw a large map of Panama dividing the provinces (Pacific & Caribbean zones).",
        "Step 2: Create moveable weather symbols (Sun, Rain Cloud, Lightning, Wind, Thermometers).",
        "Step 3: Assign roles: Studio Anchor, Lead Meteorologist, Field Reporter.",
        "Step 4: Present a 2-minute live forecast using pointer sticks and future tense ('will be...').",
      ],
      mediationPhrases: [
        "'Look at this thermometer symbol: it indicates very hot weather.'",
        "'In simple words, 18 degrees means it feels cold like a refrigerator.'",
        "'Let me show you on the map where the rain cloud will move.'",
      ],
      rubricCriteria: [
        { criterion: "Future Tense ('will / is going to')", level5: "Uses 'will be', 'might rain', and temperature numbers accurately and consistently.", level3: "Uses future forms with minor grammatical lapses.", level1: "Struggles with future tense expressions." },
        { criterion: "Intonation & Map Pointer Execution", level5: "Dynamic broadcast cadence, excellent eye contact, and synchronized map gestures.", level3: "Presents clearly with good use of props.", level1: "Reads directly from notes without map interaction." },
        { criterion: "Team Collaboration & Mediation", level5: "Seamless speaker transitions and helpful peer-to-peer visual mediation cues.", level3: "Good teamwork during broadcast.", level1: "Disjointed team presentation." },
      ],
    },
  },
};

/**
 * Intelligent helper to retrieve scenario materials or generate dynamic high-quality materials
 */
export function getScenarioMaterials(
  grade: GradeLevel,
  scenario: Scenario,
  themeName: string
): ScenarioMaterialsBank {
  const key = `${grade}-${scenario.id}`;
  if (detailedLessonDatabase[key]) {
    return detailedLessonDatabase[key];
  }

  // Dynamic fallback generator calibrated by developmental grade band (Pre-K to 6th)
  const vocabItems = scenario.vocabulario.split(",").map((v) => v.trim()).filter(Boolean);
  const v1 = vocabItems[0] || "materials";
  const v2 = vocabItems[1] || "project";
  const v3 = vocabItems[2] || "action";
  const v4 = vocabItems[3] || "team";
  const shortGrammar = scenario.gramatica.split(",")[0].trim();
  const shortProject = scenario.proyecto.split("-")[0].trim();

  const isPreschool = grade === "pre-k" || grade === "kinder";
  const isEarly = grade === "1st" || grade === "2nd";
  const isMid = grade === "3rd" || grade === "4th";

  if (isPreschool) {
    return {
      scenarioId: scenario.id,
      grade,
      scenarioName: scenario.nombre,
      theme: themeName,
      listening: {
        title: `Audio Chant ${scenario.id}.1: Play & Point — ${themeName}`,
        speakers: ["Teacher", "Puppet Friend", "Children"],
        lines: [
          { speaker: "Teacher", text: `Hello, friends! Look at "${themeName}"! Ready?` },
          { speaker: "Puppet Friend", text: `Show me ${v1}! Point to ${v2}!` },
          { speaker: "Children", text: `${v1}! ${v2}! Yay!` },
          { speaker: "Teacher", text: `Clap for ${v3}! Smile and say ${v4}!` },
        ],
        questions: [
          { question: `Point to the picture of ${v1}`, answer: v1, options: [v1, v2, v3] },
          { question: `Act out or point to ${v2}`, answer: v2, options: [v1, v2, v4] },
          { question: `Wave and echo: ${v3}!`, answer: v3, options: [v3, v1, v2] },
        ],
        tprActions: [
          `Show big card of "${v1}" and invite learners to point and jump once`,
          `Mime a happy action or gesture for "${v2}" while echoing the word`,
          `Clap hands softly and smile together on "${v3}" and "${v4}"`,
        ],
      },
      reading: {
        title: `Picture Walk: ${themeName}`,
        storyText: `Look at the big picture card! We see ${v1} and ${v2}. Our friendly puppet points to ${v3} and smiles. We clap our hands and say: "${v1}! ${v2}!"`,
        comprehensionQuestions: [
          { question: `Point to ${v1} in the big picture.`, answer: v1, type: "open" },
          { question: `Show a happy gesture for ${v2}.`, answer: v2, type: "open" },
          { question: `Echo the magic word: ${v3}!`, answer: v3, type: "open" },
        ],
        vocabularySpotlight: [
          { word: v1, meaning: `Picture word we point to and say in "${themeName}"` },
          { word: v2, meaning: `Key object/action in our playful story` },
          { word: v3, meaning: `Gesture word we act out together` },
        ],
      },
      speaking: {
        scenarioContext: `Playful puppet turn-taking circle using big picture cards of ${v1} and ${v2} (1–2 word oral echo).`,
        lines: [
          { speaker: "Teacher / Puppet", text: `Hello! What is this? (${v1})`, audioHint: "Slow, cheerful voice with big card" },
          { speaker: "Child", text: `${v1}!`, audioHint: "Pointing + happy echo" },
          { speaker: "Teacher / Puppet", text: `Show me ${v2}!`, audioHint: "Friendly gesture prompt" },
          { speaker: "Child", text: `${v2}!`, audioHint: "Gesture + high-five" },
        ],
        phonemeDrill: {
          sound: scenario.pronunciacion,
          words: [v1, v2, v3, v4].filter(Boolean),
          minimalPair: `Playful mouth/sound imitation: ${scenario.pronunciacion}`,
        },
      },
      writing: {
        prompt: `Draw, color, or paste stickers for "${themeName}" (choose ${v1} or ${v2}) and name your picture aloud! (No independent writing or spelling required.)`,
        writingModel: `Picture Badge: [DRAWING OF ${v1.toUpperCase()}]  •  Oral share: "${v1}!"`,
        sentenceStarters: [
          `Point & say: "${v1}!"`,
          `Show & smile: "${v2}!"`,
        ],
        graphicOrganizerType: "Big Drawing Frame & Sticker Mat (Pre-Literacy)",
      },
      project: {
        title: shortProject,
        steps: [
          `Step 1: Look at big picture cards of ${v1} and ${v2} and practice pointing with a smile.`,
          `Step 2: Draw, color, or glue textures for your favorite "${themeName}" item.`,
          `Step 3: Practice your helper gesture with a buddy (show the picture and act it out).`,
          `Step 4: Stand in the circle, hold up your artwork, and proudly say "${v1}!" or "${v2}!".`,
        ],
        mediationPhrases: [
          `"Look! (${v1})"` ,
          `"Point here!"`,
          `"Copy me!" (with gesture)`,
        ],
        rubricCriteria: [
          { criterion: "Oral Echo & Vocabulary", level5: `Happily says ${v1}/${v2} clearly with gesture.`, level3: "Echoes 1 word with teacher prompt.", level1: "Points or smiles toward matching picture." },
          { criterion: "Listening & TPR Participation", level5: "Follows song/gesture cues enthusiastically.", level3: "Joins gestures with buddy modeling.", level1: "Observes calmly and participates with support." },
          { criterion: "Helper Gestures & Art Effort", level5: "Shows artwork and shares friendly gesture.", level3: "Holds up artwork during circle.", level1: "Completes art with 1:1 adult guidance." },
        ],
      },
    };
  }

  if (isEarly) {
    return {
      scenarioId: scenario.id,
      grade,
      scenarioName: scenario.nombre,
      theme: themeName,
      listening: {
        title: `Audio Track ${scenario.id}.1: Short Dialogue — ${themeName}`,
        speakers: ["Teacher", "Mia", "Leo"],
        lines: [
          { speaker: "Teacher", text: `Good morning! Today we see "${themeName}".` },
          { speaker: "Mia", text: `Look! I see ${v1}!` },
          { speaker: "Leo", text: `And I see ${v2} and ${v3}!` },
          { speaker: "Teacher", text: `Great job! Point to ${v1} and say it together!` },
        ],
        questions: [
          { question: `Which word does Mia see?`, answer: v1, options: [v1, "banana", "bus"] },
          { question: `Which words does Leo name?`, answer: `${v2} and ${v3}`, options: [`${v2} and ${v3}`, "cat and dog", "red and blue"] },
          { question: `What is today's fun topic?`, answer: themeName, options: [themeName, "Nap time", "Math test"] },
        ],
        tprActions: [
          `Point to the picture card of "${v1}" and repeat twice`,
          `Make a simple action gesture for "${v2}"`,
          `Give a buddy a thumbs up when you hear "${v3}"`,
        ],
      },
      reading: {
        title: `Mini-Story: ${themeName}`,
        storyText: `Look at our class! Today we talk about ${themeName}. We see ${v1} and ${v2}. We practice ${v3} with a friend. We smile and share our ${shortProject}!`,
        comprehensionQuestions: [
          { question: `Circle the word we see first: ${v1} or ${v4}?`, answer: v1, type: "mc", options: [v1, v4] },
          { question: `Who do we practice ${v3} with?`, answer: "A friend", type: "mc", options: ["A friend", "A dragon", "A robot"] },
          { question: `Draw or name one word from the story.`, answer: `${v1} / ${v2}`, type: "open" },
        ],
        vocabularySpotlight: [
          { word: v1, meaning: `Key picture word for "${themeName}"` },
          { word: v2, meaning: `Helpful word in our mini-story` },
          { word: v3, meaning: `Word we use with our partner` },
        ],
      },
      speaking: {
        scenarioContext: `Two buddies point to picture cards and exchange 2 short modeled turns about "${themeName}".`,
        lines: [
          { speaker: "Partner A", text: `Hello! Look at ${v1}.`, audioHint: "Point to picture card" },
          { speaker: "Partner B", text: `Nice! I like ${v2}.`, audioHint: "Smiling echo" },
          { speaker: "Partner A", text: `Let's practice ${v3}!`, audioHint: "Friendly gesture" },
          { speaker: "Partner B", text: `Yes! Good job!`, audioHint: "Thumbs up" },
        ],
        phonemeDrill: {
          sound: scenario.pronunciacion,
          words: [v1, v2, v3, v4].filter(Boolean),
          minimalPair: `Sound focus: ${scenario.pronunciacion}`,
        },
      },
      writing: {
        prompt: `Draw "${themeName}" and use the Word Bank to label 2 pictures or finish 2 short sentence frames (no paragraph needed).`,
        writingModel: `Picture Label: ${v1}  •  Frame: I see ${v1} and ${v2}.`,
        sentenceStarters: [
          `I see _____________.`,
          `Look at _____________.`,
          `My favorite is _____________.`,
        ],
        graphicOrganizerType: "Word Bank + Picture Labeling & 2 Short Frames",
      },
      project: {
        title: shortProject,
        steps: [
          `Step 1: Look at your picture cards (${v1}, ${v2}, ${v3}) and say each word aloud.`,
          `Step 2: Draw and color your "${themeName}" mini-card neatly.`,
          `Step 3: Copy 2 labels from the Word Bank next to your pictures.`,
          `Step 4: Share with a buddy by pointing, showing your card, and saying 1–2 short phrases.`,
        ],
        mediationPhrases: [
          `"Look at my picture: ${v1}."`,
          `"Point here!"`,
          `"This is ${v2}."`,
        ],
        rubricCriteria: [
          { criterion: "Key Words & Short Frames", level5: `Names and labels 3+ words (${v1}, ${v2}, ${v3}) clearly.`, level3: "Names/labels 2 words with Word Bank help.", level1: "Points or copies 1 word with teacher support." },
          { criterion: "Speaking & Gestures", level5: "Completes 2 short partner turns with clear voice.", level3: "Echoes 1 turn with gentle prompt.", level1: "Uses pointing/gestures to participate." },
          { criterion: "Visual Helper (Mediation)", level5: "Points to drawing and uses friendly gestures to help buddy.", level3: "Holds up card during sharing.", level1: "Shares with 1:1 teacher assistance." },
        ],
      },
    };
  }

  return {
    scenarioId: scenario.id,
    grade,
    scenarioName: scenario.nombre,
    theme: themeName,
    listening: {
      title: `Audio Track ${scenario.id}.1: Classroom Dialogue on ${scenario.nombre}`,
      speakers: ["Teacher", "Student Alex", "Student Maria"],
      lines: [
        { speaker: "Teacher", text: `Good morning class! Today we are exploring "${themeName}".` },
        { speaker: "Student Alex", text: `Teacher, how do we use our target words (${v1}, ${v2}) today?` },
        { speaker: "Teacher", text: `Great question! We will practice ${shortGrammar} and focus on ${scenario.funciones}.` },
        { speaker: "Student Maria", text: `I understand! We can also practice saying ${v3} and ${v4} with our partners.` },
        { speaker: "Teacher", text: `Exactly! Listen carefully to the pronunciation: ${scenario.pronunciacion}. Let's begin!` },
      ],
      questions: [
        { question: `What is the main topic of today's lesson?`, answer: themeName, options: [themeName, "Math homework", "Recess games"] },
        { question: `Which target structure does the teacher highlight?`, answer: shortGrammar, options: [shortGrammar, "Past perfect continuous", "French alphabet"] },
        { question: `What project are the students preparing for?`, answer: shortProject, options: [shortProject, "Cooking competition", "Sports marathon"] },
      ],
      tprActions: [
        `Gesture 1: Point to visual flashcard of ${v1} and repeat with emphasis`,
        `Gesture 2: Mime the action or clue for ${v3} with two hands`,
        `Gesture 3: Thumbs up partner check for ${v4}`,
      ],
    },
    reading: {
      title: `Learning in Action: ${themeName}`,
      storyText: isMid
        ? `At our school in Panama, our class explores "${scenario.nombre}". Today we focus on "${themeName}". We use helpful words like ${v1}, ${v2}, and ${v3} to share ideas clearly with friends. Together we prepare our ${shortProject}!`
        : `At our school in Panama, students are actively working on their unit: "${scenario.nombre}". During class, students investigate how ${scenario.funciones} helps them communicate effectively with friends, family, and teachers. They learn that using target vocabulary like ${v1}, ${v2}, and ${v3} makes their ideas clear and organized. Together in small collaborative teams, they prepare an authentic culminating project: ${scenario.proyecto}. This engaging project builds critical thinking, communication, and real-world English skills.`,
      comprehensionQuestions: [
        { question: `What is the primary unit topic explored by the students?`, answer: scenario.nombre, type: "open" },
        { question: `Which vocabulary words help explain "${themeName}"?`, answer: `${v1}, ${v2}, and ${v3}`, type: "open" },
        { question: `What culminating project will the students present?`, answer: shortProject, type: "open" },
      ],
      vocabularySpotlight: [
        { word: `${v1} (n./v.)`, meaning: `Core target term relating to ${scenario.nombre}` },
        { word: `${v2} (n./v.)`, meaning: `Key functional word used in ${themeName}` },
        { word: `${v3} (n./v.)`, meaning: `Action concept supporting ${scenario.funciones}` },
      ],
    },
    speaking: {
      scenarioContext: `Two students practice an interactive dialogue applying ${shortGrammar}.`,
      lines: [
        { speaker: "Student A", text: `Hello! Let's practice our English conversation about ${themeName}.`, audioHint: "Friendly greeting" },
        { speaker: "Student B", text: `Sure! How do we use ${v1} and ${v2}?`, audioHint: "Inquiring tone" },
        { speaker: "Student A", text: `We use ${shortGrammar} to express ${scenario.funciones}.`, audioHint: "Clear explanation" },
        { speaker: "Student B", text: `Great! Let's rehearse our ${shortProject}.`, audioHint: "Collaborative closing" },
      ],
      phonemeDrill: {
        sound: scenario.pronunciacion,
        words: [v1, v2, v3, v4].filter(Boolean),
        minimalPair: `Sound distinction in target phonemes (${scenario.pronunciacion})`,
      },
    },
    writing: {
      prompt: isMid
        ? `Write 2–3 simple guided sentences about "${themeName}" using the Word Bank and sentence frames.`
        : `Write a short 4–5 sentence paragraph about "${themeName}" using your unit vocabulary and grammar structures.`,
      writingModel: isMid
        ? `In class, we learn about ${themeName}.\nWe use ${v1} and ${v2} with our friends.\nOur project is ${shortProject}.`
        : `Title: Our Class Guide to ${themeName}\nIn our English class, we learn about ${scenario.nombre}.\nFirst, we use ${v1} and ${v2} to explain our ideas.\nNext, we practice ${scenario.funciones} with our classmates.\nFinally, we complete our project: ${shortProject}.\nThis helps us become confident English communicators in Panama.`,
      sentenceStarters: isMid
        ? [
            `Today we learn about ${themeName}...`,
            `We use ${v1} and ${v2} to...`,
            `Our project is...`,
          ]
        : [
            `In our community / school, we...`,
            `First, it is important to [action with ${v1}]...`,
            `Next, we can use [${v2}] because...`,
            `Finally, our goal is to [${v3}]...`,
          ],
      graphicOrganizerType: isMid
        ? "Visual Word Bank & 3-Sentence Frame"
        : "Concept Web & Structured 4-Sentence Writing Frame",
    },
    project: {
      title: scenario.proyecto,
      steps: [
        `Step 1: Form a collaborative team of 2–3 students and review unit vocabulary (${v1}, ${v2}).`,
        `Step 2: Plan your project layout using sentence frames and target grammar (${shortGrammar}).`,
        `Step 3: Create visual illustrations, diagrams, or role-play props for ${themeName}.`,
        `Step 4: Present your project to the class applying English mediation strategies (visual cues, gestures, simple paraphrasing—not Spanish translation).`,
      ],
      mediationPhrases: [
        `"Let me point to this drawing to show what ${v1} means."`,
        `"In simple words, this part shows ${themeName}."`,
        `"Do you have a question about our ${shortProject}?"`,
      ],
      rubricCriteria: [
        { criterion: "Target Grammar & Function", level5: `Accurately uses ${shortGrammar} and expresses ${scenario.funciones}.`, level3: "Applies grammar and functions with minor inaccuracies.", level1: "Needs teacher modeling to produce target structure." },
        { criterion: "Vocabulary & Pronunciation", level5: `Clearly pronounces (${scenario.pronunciacion}) and integrates 4+ unit terms.`, level3: "Uses 2–3 unit terms with intelligible pronunciation.", level1: "Needs visual/audio cues to recall key terms." },
        { criterion: "21st-Century Mediation", level5: "Actively uses gestures, visual aids, and simple English paraphrasing to help peers understand.", level3: "Uses some visual support during presentation.", level1: "Needs prompting to add visual/gesture cues." },
      ],
    },
  };
}
