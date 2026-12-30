import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  TableLayoutType,
  Header,
  Footer,
  PageNumber,
  VerticalAlign,
  PageBreak,
} from "docx";
import { saveAs } from "file-saver";
import {
  PlannerConfig,
  Scenario,
  GRADE_LABELS,
  GRADE_CEFR_MAP,
  GradeLevel,
} from "../types";
import { getScenarioMaterials, ScenarioMaterialsBank } from "../data/lessonDatabase";
import { generateLessonPlan } from "../data/lessonGenerator";

// US Letter width = 12240 DXA, 0.75 in margins = 1080 DXA -> 10080 DXA content width
const PAGE_WIDTH_DXA = 12240;
const PAGE_HEIGHT_DXA = 15840;
const MARGIN_DXA = 1080;
const CONTENT_WIDTH_DXA = PAGE_WIDTH_DXA - MARGIN_DXA * 2; // 10080

const MEDUCA_NAVY = "004080";
const SLATE_DARK = "0F172A";
const SLATE_MUTED = "475569";
const BORDER_COLOR = "94A3B8";
const LIGHT_BORDER = "CBD5E1";

const HEADER_SHADING = {
  fill: MEDUCA_NAVY,
  type: ShadingType.CLEAR,
  color: "auto",
};

const SUBHEADER_SHADING = {
  fill: "EFF6FF",
  type: ShadingType.CLEAR,
  color: "auto",
};

const WORD_BANK_SHADING = {
  fill: "F8FAFC",
  type: ShadingType.CLEAR,
  color: "auto",
};

const ACCENT_GREEN_SHADING = {
  fill: "ECFDF5",
  type: ShadingType.CLEAR,
  color: "auto",
};

const CELL_MARGINS = {
  top: 100,
  bottom: 100,
  left: 140,
  right: 140,
};

const solidBorder = {
  style: BorderStyle.SINGLE,
  size: 6,
  color: BORDER_COLOR,
};

const lightBorder = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: LIGHT_BORDER,
};

const cellBorders = {
  top: lightBorder,
  bottom: lightBorder,
  left: lightBorder,
  right: lightBorder,
};

const boxBorders = {
  top: solidBorder,
  bottom: solidBorder,
  left: solidBorder,
  right: solidBorder,
};

export interface StudentWorksheetOptions {
  /** Lesson number 1-7, or "unit" for a complete multi-skill Student Packet */
  mode?: number | "unit";
  includeAnswerKey?: boolean;
}

function getSafeThemeName(scenario: Scenario, themeIndex: number): string {
  const candidate = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre;
  return (candidate && String(candidate).trim()) || "Unit Theme";
}

function getSafeFilePart(raw: string): string {
  return (
    raw
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 50) || "Unit"
  );
}

function isEarlyChildhood(grade: GradeLevel): boolean {
  return grade === "pre-k" || grade === "kinder";
}

function isLowerPrimary(grade: GradeLevel): boolean {
  return grade === "1st" || grade === "2nd";
}

function parseVocabList(vocabulario: string): string[] {
  return vocabulario
    .split(/[,;]+/)
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function makeFixedTable(columnWidths: number[], rows: TableRow[]): Table {
  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
    columnWidths,
    rows,
  });
}

function makeSectionBanner(title: string, subtitle?: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 100 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: MEDUCA_NAVY },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: MEDUCA_NAVY,
        size: 22,
      }),
      ...(subtitle
        ? [
            new TextRun({
              text: `   •   ${subtitle}`,
              color: SLATE_MUTED,
              italics: true,
              size: 18,
            }),
          ]
        : []),
    ],
  });
}

function makeWritingLines(count: number, numbered = false, starters?: string[]): Paragraph[] {
  const lines: Paragraph[] = [];
  for (let i = 0; i < count; i++) {
    const starter = starters && starters[i] ? `${starters[i]} ` : "";
    const prefix = numbered ? `${i + 1}. ` : "";
    lines.push(
      new Paragraph({
        spacing: { before: 120, after: 100 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
        },
        children: [
          new TextRun({
            text: `${prefix}${starter}`,
            bold: Boolean(prefix || starter),
            color: SLATE_DARK,
            size: 21,
          }),
        ],
      })
    );
  }
  return lines;
}

function makeDrawingBox(prompt: string, heightDxa = 2200): Table {
  return makeFixedTable([CONTENT_WIDTH_DXA], [
    new TableRow({
      height: { value: heightDxa, rule: "atLeast" },
      children: [
        new TableCell({
          width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
          borders: boxBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: `Draw & Color / Dibuja y Colorea: ${prompt}`,
                  italics: true,
                  color: SLATE_MUTED,
                  size: 18,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ]);
}

function buildStudentHeader(
  config: PlannerConfig,
  scenario: Scenario,
  themeName: string,
  worksheetLabel: string,
  goalText: string
): (Paragraph | Table)[] {
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || `${config.gradeLevel} Grade`;
  const cefr = GRADE_CEFR_MAP[config.gradeLevel] || scenario.cefr || "A1";

  const bannerTable = makeFixedTable([7080, 3000], [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          shading: HEADER_SHADING,
          margins: CELL_MARGINS,
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "ENGLISH STUDENT WORKSHEET",
                  bold: true,
                  color: "FFFFFF",
                  size: 26,
                }),
              ],
            }),
            new Paragraph({
              spacing: { before: 40 },
              children: [
                new TextRun({
                  text: `${config.schoolName} • Regional de ${config.region}`,
                  color: "DBEAFE",
                  size: 18,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: HEADER_SHADING,
          margins: CELL_MARGINS,
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `${gradeLabel}`,
                  bold: true,
                  color: "FDE047",
                  size: 19,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `CEFR ${cefr} • ${worksheetLabel}`,
                  color: "FFFFFF",
                  size: 17,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ]);

  const studentInfoTable = makeFixedTable([5580, 2500, 2000], [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 5580, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "Student Name / Nombre: ", bold: true, size: 19, color: MEDUCA_NAVY }),
                new TextRun({ text: "______________________________", size: 19, color: SLATE_MUTED }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 2500, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "Date: ", bold: true, size: 19, color: MEDUCA_NAVY }),
                new TextRun({ text: "____________", size: 19, color: SLATE_MUTED }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 2000, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "Score: ", bold: true, size: 19, color: MEDUCA_NAVY }),
                new TextRun({ text: "_____ / 5.0", size: 19, color: SLATE_MUTED }),
              ],
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
          columnSpan: 3,
          borders: cellBorders,
          shading: SUBHEADER_SHADING,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: `Unit ${scenario.id}: `, bold: true, size: 19, color: MEDUCA_NAVY }),
                new TextRun({ text: `${scenario.nombre} — `, bold: true, size: 19, color: SLATE_DARK }),
                new TextRun({ text: `Theme: "${themeName}"`, italics: true, size: 19, color: SLATE_DARK }),
              ],
            }),
            new Paragraph({
              spacing: { before: 40 },
              children: [
                new TextRun({ text: "I Can / Today's Goal: ", bold: true, size: 18, color: MEDUCA_NAVY }),
                new TextRun({ text: goalText, size: 18, color: SLATE_DARK }),
              ],
            }),
          ],
        }),
      ],
    }),
  ]);

  return [bannerTable, new Paragraph({ spacing: { after: 60 } }), studentInfoTable];
}

function buildWordBankBox(vocabWords: string[], pronunciation: string): (Paragraph | Table)[] {
  const displayWords = vocabWords.length > 0 ? vocabWords : ["listen", "speak", "read", "write"];
  const cols = 3;
  const colW = Math.floor(CONTENT_WIDTH_DXA / cols); // 3360 each
  const rows: TableRow[] = [];

  for (let i = 0; i < displayWords.length; i += cols) {
    const cells: TableCell[] = [];
    for (let c = 0; c < cols; c++) {
      const word = displayWords[i + c];
      cells.push(
        new TableCell({
          width: { size: colW, type: WidthType.DXA },
          borders: cellBorders,
          shading: WORD_BANK_SHADING,
          margins: { top: 75, bottom: 75, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: word
                ? [
                    new TextRun({ text: "[  ]  ", bold: true, color: MEDUCA_NAVY, size: 19 }),
                    new TextRun({ text: word, bold: true, color: SLATE_DARK, size: 20 }),
                  ]
                : [new TextRun({ text: "" })],
            }),
          ],
        })
      );
    }
    rows.push(new TableRow({ children: cells }));
  }

  return [
    makeSectionBanner("Word Bank / Banco de Vocabulario", `Say it aloud! (${pronunciation})`),
    makeFixedTable([colW, colW, CONTENT_WIDTH_DXA - colW * 2], rows),
  ];
}

function buildListeningActivity(
  materials: ScenarioMaterialsBank,
  grade: GradeLevel
): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  const blocks: (Paragraph | Table)[] = [
    makeSectionBanner(
      early ? "Part 1: Listen, Act & Circle!" : "Part 1: Active Listening & TPR Check",
      materials.listening.title
    ),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: early
            ? "Listen to your teacher. Do the actions and circle the best picture/word answer!"
            : "Instructions: Listen carefully as your teacher reads/plays the dialogue twice. Check the box next to the correct answer.",
          size: 19,
          color: SLATE_DARK,
        }),
      ],
    }),
  ];

  // Comprehension Questions Table
  const qRows: TableRow[] = materials.listening.questions.map((q, idx) => {
    const opts = (q.options || []).map((o) => `(   ) ${o}`).join("      ");
    return new TableRow({
      children: [
        new TableCell({
          width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: `${idx + 1}. ${q.question}`, bold: true, size: 19, color: SLATE_DARK }),
              ],
            }),
            new Paragraph({
              spacing: { before: 60 },
              children: [
                new TextRun({ text: opts || "Answer: _________________________", size: 19, color: MEDUCA_NAVY }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  blocks.push(makeFixedTable([CONTENT_WIDTH_DXA], qRows));

  // TPR Movement Check
  blocks.push(
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: [
        new TextRun({
          text: "Total Physical Response (TPR) Action Check — Check [✓] as you act it out:",
          bold: true,
          size: 18,
          color: MEDUCA_NAVY,
        }),
      ],
    })
  );

  for (const act of materials.listening.tprActions) {
    blocks.push(
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({ text: "[   ]  ", bold: true, color: MEDUCA_NAVY, size: 19 }),
          new TextRun({ text: act, size: 19, color: SLATE_DARK }),
        ],
      })
    );
  }

  return blocks;
}

function buildReadingActivity(
  materials: ScenarioMaterialsBank,
  grade: GradeLevel
): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  const blocks: (Paragraph | Table)[] = [
    makeSectionBanner(
      early ? "Part 2: Story Time & Picture Hunt" : "Part 2: Reading Comprehension",
      materials.reading.title
    ),
    makeFixedTable([CONTENT_WIDTH_DXA], [
      new TableRow({
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            borders: boxBorders,
            shading: SUBHEADER_SHADING,
            margins: { top: 130, bottom: 130, left: 160, right: 160 },
            children: [
              new Paragraph({
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: materials.reading.title,
                    bold: true,
                    size: 21,
                    color: MEDUCA_NAVY,
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: materials.reading.storyText,
                    size: early ? 21 : 20,
                    color: SLATE_DARK,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ]),
  ];

  // Vocabulary Spotlight
  if (materials.reading.vocabularySpotlight.length > 0) {
    blocks.push(
      new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [
          new TextRun({
            text: "Key Words in the Story (Underline these words in the reading above!):",
            bold: true,
            size: 18,
            color: MEDUCA_NAVY,
          }),
        ],
      })
    );
    const spotRows = materials.reading.vocabularySpotlight.map(
      (item) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 2800, type: WidthType.DXA },
              borders: cellBorders,
              shading: WORD_BANK_SHADING,
              margins: CELL_MARGINS,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: item.word, bold: true, size: 19, color: MEDUCA_NAVY })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 7280, type: WidthType.DXA },
              borders: cellBorders,
              margins: CELL_MARGINS,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: item.meaning, size: 19, color: SLATE_DARK })],
                }),
              ],
            }),
          ],
        })
    );
    blocks.push(makeFixedTable([2800, 7280], spotRows));
  }

  // Comprehension Questions
  blocks.push(
    new Paragraph({
      spacing: { before: 140, after: 60 },
      children: [
        new TextRun({
          text: early ? "Answer with your teacher or draw a clue:" : "Answer the questions based on the text:",
          bold: true,
          size: 19,
          color: MEDUCA_NAVY,
        }),
      ],
    })
  );

  materials.reading.comprehensionQuestions.forEach((q, idx) => {
    blocks.push(
      new Paragraph({
        spacing: { before: 80, after: 40 },
        children: [
          new TextRun({ text: `${idx + 1}. ${q.question}`, bold: true, size: 19, color: SLATE_DARK }),
        ],
      })
    );
    if (q.type === "mc" && q.options && q.options.length > 0) {
      blocks.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: q.options.map((o) => `(   ) ${o}`).join("      "),
              size: 19,
              color: MEDUCA_NAVY,
            }),
          ],
        })
      );
    } else {
      blocks.push(...makeWritingLines(1));
    }
  });

  return blocks;
}

function buildSpeakingActivity(
  materials: ScenarioMaterialsBank,
  grade: GradeLevel
): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  const linesToShow = early ? materials.speaking.lines.slice(0, 2) : materials.speaking.lines;

  const dialogueRows = linesToShow.map(
    (line) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 2200, type: WidthType.DXA },
            borders: cellBorders,
            shading: SUBHEADER_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [new TextRun({ text: line.speaker, bold: true, size: 19, color: MEDUCA_NAVY })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 7880, type: WidthType.DXA },
            borders: cellBorders,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: `"${line.text}"`, size: 19, color: SLATE_DARK }),
                  ...(line.audioHint
                    ? [new TextRun({ text: `   (${line.audioHint})`, italics: true, size: 17, color: SLATE_MUTED })]
                    : []),
                ],
              }),
            ],
          }),
        ],
      })
  );

  const blocks: (Paragraph | Table)[] = [
    makeSectionBanner(
      early ? "Part 3: Say It With a Friend!" : "Part 3: Pair Speaking & Pronunciation Practice",
      materials.speaking.scenarioContext
    ),
    makeFixedTable([2200, 7880], dialogueRows),
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: [
        new TextRun({
          text: `Pronunciation Sound Check (${materials.speaking.phonemeDrill.sound}): `,
          bold: true,
          size: 19,
          color: MEDUCA_NAVY,
        }),
        new TextRun({
          text: materials.speaking.phonemeDrill.words.map((w) => `[  ] ${w}`).join("    "),
          size: 19,
          color: SLATE_DARK,
        }),
      ],
    }),
  ];

  if (!early) {
    blocks.push(
      new Paragraph({
        spacing: { before: 80, after: 40 },
        children: [
          new TextRun({
            text: "Create your own 2-line partner mini-dialogue:",
            bold: true,
            size: 19,
            color: MEDUCA_NAVY,
          }),
        ],
      }),
      ...makeWritingLines(2, false, ["Student A:", "Student B:"])
    );
  }

  return blocks;
}

function buildGrammarActivity(
  scenario: Scenario,
  themeName: string,
  vocabWords: string[],
  materials: ScenarioMaterialsBank,
  grade: GradeLevel
): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  const starters = materials.writing.sentenceStarters;

  const blocks: (Paragraph | Table)[] = [
    makeSectionBanner("Grammar & Language Structure Practice", scenario.gramatica),
    makeFixedTable([CONTENT_WIDTH_DXA], [
      new TableRow({
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            borders: boxBorders,
            shading: ACCENT_GREEN_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Pattern Focus: ", bold: true, size: 19, color: MEDUCA_NAVY }),
                  new TextRun({ text: scenario.gramatica, size: 19, color: SLATE_DARK }),
                ],
              }),
              new Paragraph({
                spacing: { before: 40 },
                children: [
                  new TextRun({ text: "Communicative Purpose: ", bold: true, size: 18, color: MEDUCA_NAVY }),
                  new TextRun({ text: scenario.funciones, size: 18, color: SLATE_DARK }),
                ],
              }),
            ],
          }),
        ],
      }),
    ]),
  ];

  if (early) {
    blocks.push(
      new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [
          new TextRun({
            text: `Circle 3 words you can say about "${themeName}":`,
            bold: true,
            size: 19,
            color: MEDUCA_NAVY,
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: vocabWords.slice(0, 6).join("      •      "),
            bold: true,
            size: 22,
            color: SLATE_DARK,
          }),
        ],
      }),
      makeDrawingBox(`Draw one thing from "${themeName}" and say it aloud!`, 2000)
    );
  } else {
    blocks.push(
      new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [
          new TextRun({
            text: `Use the Word Bank and pattern focus to complete ${Math.max(3, starters.length)} sentences about "${themeName}":`,
            bold: true,
            size: 19,
            color: MEDUCA_NAVY,
          }),
        ],
      }),
      ...makeWritingLines(Math.max(3, starters.length), true, starters)
    );
  }

  return blocks;
}

function buildWritingAndCreativeActivity(
  materials: ScenarioMaterialsBank,
  grade: GradeLevel
): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  const lower = isLowerPrimary(grade);

  const blocks: (Paragraph | Table)[] = [
    makeSectionBanner(
      early ? "Part 4: Draw, Trace & Create!" : "Part 4: Guided Writing & Visual Organizer",
      materials.writing.graphicOrganizerType
    ),
    new Paragraph({
      spacing: { after: 80 },
      children: [
        new TextRun({ text: "Task: ", bold: true, size: 19, color: MEDUCA_NAVY }),
        new TextRun({ text: materials.writing.prompt, size: 19, color: SLATE_DARK }),
      ],
    }),
  ];

  // Model Box
  blocks.push(
    makeFixedTable([CONTENT_WIDTH_DXA], [
      new TableRow({
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            borders: cellBorders,
            shading: WORD_BANK_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Example Model: ", bold: true, size: 18, color: MEDUCA_NAVY }),
                  new TextRun({ text: materials.writing.writingModel.replace(/\n/g, "  |  "), italics: true, size: 18, color: SLATE_DARK }),
                ],
              }),
            ],
          }),
        ],
      }),
    ])
  );

  if (early) {
    blocks.push(
      new Paragraph({ spacing: { after: 80 } }),
      ...makeWritingLines(2, false, materials.writing.sentenceStarters.slice(0, 2)),
      new Paragraph({ spacing: { after: 80 } }),
      makeDrawingBox(materials.writing.prompt, 2400)
    );
  } else if (lower) {
    blocks.push(
      new Paragraph({ spacing: { after: 80 } }),
      ...makeWritingLines(3, true, materials.writing.sentenceStarters.slice(0, 3)),
      new Paragraph({ spacing: { after: 80 } }),
      makeDrawingBox("Illustrate your sentences here!", 2000)
    );
  } else {
    blocks.push(
      new Paragraph({ spacing: { after: 80 } }),
      ...makeWritingLines(4, true, materials.writing.sentenceStarters.slice(0, 4)),
      new Paragraph({
        spacing: { before: 100, after: 40 },
        children: [
          new TextRun({
            text: "Peer Check / Revisión en Parejas:  [  ] Capital Letters   [  ] Final Punctuation   [  ] 3+ Unit Vocabulary Words",
            bold: true,
            size: 18,
            color: MEDUCA_NAVY,
          }),
        ],
      }),
      makeDrawingBox("Project Sketch / Diagram Box", 1700)
    );
  }

  return blocks;
}

function buildMediationAndProjectActivity(
  materials: ScenarioMaterialsBank,
  scenario: Scenario
): (Paragraph | Table)[] {
  const stepRows = materials.project.steps.map(
    (step) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            borders: cellBorders,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "[   ]  ", bold: true, size: 19, color: MEDUCA_NAVY }),
                  new TextRun({ text: step, size: 19, color: SLATE_DARK }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  return [
    makeSectionBanner("21st-Century Project & Mediation Station", materials.project.title),
    makeFixedTable([CONTENT_WIDTH_DXA], stepRows),
    new Paragraph({
      spacing: { before: 120, after: 60 },
      children: [
        new TextRun({
          text: "Helpful Mediation Phrases (Use these to help your classmates understand!):",
          bold: true,
          size: 18,
          color: MEDUCA_NAVY,
        }),
      ],
    }),
    ...materials.project.mediationPhrases.map(
      (phrase) =>
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({ text: "•  ", bold: true, color: MEDUCA_NAVY, size: 19 }),
            new TextRun({ text: phrase, italics: true, size: 19, color: SLATE_DARK }),
          ],
        })
    ),
    new Paragraph({
      spacing: { before: 100, after: 40 },
      children: [
        new TextRun({
          text: `My Team Role for "${scenario.proyecto.split("|")[0].trim()}":`,
          bold: true,
          size: 19,
          color: MEDUCA_NAVY,
        }),
      ],
    }),
    ...makeWritingLines(1),
  ];
}

function buildSelfReflectionFooter(themeName: string, grade: GradeLevel): (Paragraph | Table)[] {
  const early = isEarlyChildhood(grade);
  return [
    makeSectionBanner("Student Self-Reflection / Autoevaluación", "Circle your effort!"),
    makeFixedTable([6200, 3880], [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 6200, type: WidthType.DXA },
            borders: cellBorders,
            shading: WORD_BANK_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: early
                      ? `My favorite new English word today:`
                      : `One thing I learned about "${themeName}" & my favorite word:`,
                    bold: true,
                    size: 18,
                    color: MEDUCA_NAVY,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { before: 80 },
                children: [
                  new TextRun({ text: "__________________________________________", size: 19, color: SLATE_MUTED }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 3880, type: WidthType.DXA },
            borders: cellBorders,
            shading: SUBHEADER_SHADING,
            margins: CELL_MARGINS,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "How do I feel about English today?",
                    bold: true,
                    size: 18,
                    color: MEDUCA_NAVY,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 60 },
                children: [
                  new TextRun({
                    text: "(   ) Great!   (   ) Good   (   ) Practice More",
                    size: 18,
                    color: SLATE_DARK,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ]),
  ];
}

function buildTeacherAnswerKeyPage(
  materials: ScenarioMaterialsBank,
  scenario: Scenario,
  themeName: string
): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [
    new Paragraph({ children: [new PageBreak()] }),
    makeSectionBanner("TEACHER ANSWER KEY & QUICK GUIDE (CLAVE DOCENTE)", `${scenario.id}: ${themeName}`),
    new Paragraph({
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: "Note: Print only the previous student pages for your class; keep this final page for teacher reference.",
          italics: true,
          size: 18,
          color: SLATE_MUTED,
        }),
      ],
    }),
  ];

  // Listening Answers
  const keyRows: TableRow[] = [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: HEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Section", bold: true, color: "FFFFFF", size: 19 })] })],
        }),
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          shading: HEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Answer Key / Sample Responses", bold: true, color: "FFFFFF", size: 19 })] })],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: SUBHEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Listening Answers", bold: true, color: MEDUCA_NAVY, size: 19 })] })],
        }),
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: materials.listening.questions.map(
            (q, i) =>
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: `${i + 1}. ${q.answer}`, size: 19, color: SLATE_DARK })],
              })
          ),
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: SUBHEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Reading Answers", bold: true, color: MEDUCA_NAVY, size: 19 })] })],
        }),
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: materials.reading.comprehensionQuestions.map(
            (q, i) =>
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: `${i + 1}. ${q.answer}`, size: 19, color: SLATE_DARK })],
              })
          ),
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: SUBHEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Listening Script Read-Aloud", bold: true, color: MEDUCA_NAVY, size: 19 })] })],
        }),
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: materials.listening.lines.map(
            (l) =>
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({ text: `${l.speaker}: `, bold: true, size: 18, color: MEDUCA_NAVY }),
                  new TextRun({ text: l.text, size: 18, color: SLATE_DARK }),
                ],
              })
          ),
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3000, type: WidthType.DXA },
          borders: cellBorders,
          shading: SUBHEADER_SHADING,
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: "Grammar & Writing Key", bold: true, color: MEDUCA_NAVY, size: 19 })] })],
        }),
        new TableCell({
          width: { size: 7080, type: WidthType.DXA },
          borders: cellBorders,
          margins: CELL_MARGINS,
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: `Target Grammar: ${scenario.gramatica}`, size: 18, color: SLATE_DARK }),
              ],
            }),
            new Paragraph({
              spacing: { before: 40 },
              children: [
                new TextRun({ text: `Sample Writing: ${materials.writing.writingModel.replace(/\n/g, " ")}`, size: 18, color: SLATE_MUTED }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];

  blocks.push(makeFixedTable([3000, 7080], keyRows));
  return blocks;
}

export function buildStudentWorksheetDocument(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  options: StudentWorksheetOptions = {}
): Document {
  const grade = config.gradeLevel;
  const gradeLabel = GRADE_LABELS[grade] || `${grade} Grade`;
  const cefr = GRADE_CEFR_MAP[grade] || scenario.cefr || "A1";
  const themeName = getSafeThemeName(scenario, themeIndex);
  const materials = getScenarioMaterials(grade, scenario, themeName);
  const vocabWords = parseVocabList(scenario.vocabulario);
  const mode = options.mode ?? "unit";
  const includeAnswerKey = Boolean(options.includeAnswerKey);

  let worksheetLabel = "Complete Unit Worksheet";
  let goalText = isEarlyChildhood(grade)
    ? `Explore "${themeName}" with songs, pointing, gestures, drawing, and fun English words!`
    : isLowerPrimary(grade)
    ? `Explore "${themeName}" using English listening, picture-word matching, speaking, and short frames!`
    : `Explore "${themeName}" using English listening, reading, speaking, writing, and mediation!`;

  if (typeof mode === "number") {
    const lessonPlan = generateLessonPlan(mode, themeName, scenario, grade);
    worksheetLabel = `Lesson #${mode} Worksheet`;
    goalText = lessonPlan.objetivo;
  }

  const children: (Paragraph | Table)[] = [
    ...buildStudentHeader(config, scenario, themeName, worksheetLabel, goalText),
    ...buildWordBankBox(vocabWords, scenario.pronunciacion),
  ];

  if (mode === "unit") {
    children.push(
      ...buildListeningActivity(materials, grade),
      ...buildReadingActivity(materials, grade),
      ...buildSpeakingActivity(materials, grade),
      ...buildWritingAndCreativeActivity(materials, grade),
      ...buildMediationAndProjectActivity(materials, scenario),
      ...buildSelfReflectionFooter(themeName, grade)
    );
  } else {
    switch (mode) {
      case 1:
        children.push(
          ...buildListeningActivity(materials, grade),
          makeDrawingBox(`Draw 1 thing you heard about "${themeName}"`, 1900),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
      case 2:
        children.push(
          ...buildReadingActivity(materials, grade),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
      case 3:
        children.push(
          ...buildSpeakingActivity(materials, grade),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
      case 4:
        children.push(
          ...buildGrammarActivity(scenario, themeName, vocabWords, materials, grade),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
      case 5:
        children.push(
          ...buildWritingAndCreativeActivity(materials, grade),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
      case 6:
      case 7:
      default:
        children.push(
          ...buildMediationAndProjectActivity(materials, scenario),
          ...buildSelfReflectionFooter(themeName, grade)
        );
        break;
    }
  }

  if (includeAnswerKey) {
    children.push(...buildTeacherAnswerKeyPage(materials, scenario, themeName));
  }

  return new Document({
    creator: config.teacherName || "MEDUCA Panama EFL Planner",
    title: `Student Worksheet - ${scenario.id} - ${themeName}`,
    description: `Student EFL Worksheet (${gradeLabel}, CEFR ${cefr})`,
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_WIDTH_DXA, height: PAGE_HEIGHT_DXA },
            margin: {
              top: MARGIN_DXA,
              right: MARGIN_DXA,
              bottom: MARGIN_DXA,
              left: MARGIN_DXA,
              header: 480,
              footer: 480,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${config.schoolName} • Student Worksheet • ${scenario.id}: ${themeName}`,
                    size: 16,
                    color: SLATE_MUTED,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `MEDUCA Panamá EFL Student Worksheet • ${gradeLabel} (${cefr}) • ${config.year}   |   Page `,
                    size: 16,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: SLATE_MUTED }),
                  new TextRun({ text: " of ", size: 16, color: SLATE_MUTED }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: SLATE_MUTED }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

export async function exportStudentWorksheetToDocx(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  options: StudentWorksheetOptions = {}
) {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const doc = buildStudentWorksheetDocument(config, scenario, themeIndex, options);
  const blob = await Packer.toBlob(doc);
  const modeTag = typeof options.mode === "number" ? `Lesson${options.mode}` : "Full_Unit";
  const fileName = `MEDUCA_${config.gradeLevel}_${scenario.id}_${modeTag}_Student_Worksheet_${getSafeFilePart(themeName)}.docx`;
  saveAs(blob, fileName);
}
