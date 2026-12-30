import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  TableLayoutType,
  Header,
  Footer,
  PageNumber,
  PageOrientation,
  VerticalAlign,
} from "docx";
import { saveAs } from "file-saver";
import {
  PlannerConfig,
  Scenario,
  LessonStageDetail,
  FullLessonPlan,
  GRADE_LABELS,
  GRADE_CEFR_MAP,
  YearlyProgramState,
  YearlyQuarterId,
} from "../types";
import { OFFICIAL_LESSONS_PER_THEME, PERIOD_DURATION_MINUTES, getThemeCommunicationModes, getWeeklyScheduleLabel } from "../data/curriculumData";
import { generateLessonPlan, getGradeSkillOutcomes, getSociolinguisticDescriptor } from "../data/lessonGenerator";

// US Letter width = 12240 DXA, 0.75 in margins = 1080 DXA each side -> 10080 DXA content width
const PAGE_WIDTH_DXA = 12240;
const PAGE_HEIGHT_DXA = 15840;
const MARGIN_DXA = 1080;
const CONTENT_WIDTH_DXA = PAGE_WIDTH_DXA - MARGIN_DXA * 2; // 10080

const MEDUCA_NAVY = "004080";
const SLATE_DARK = "0F172A";
const SLATE_MUTED = "475569";
const BORDER_COLOR = "CBD5E1";

const HEADER_SHADING = {
  fill: MEDUCA_NAVY,
  type: ShadingType.CLEAR,
  color: "auto",
};

const LABEL_SHADING = {
  fill: "F1F5F9",
  type: ShadingType.CLEAR,
  color: "auto",
};

const ACCENT_SHADING = {
  fill: "EFF6FF",
  type: ShadingType.CLEAR,
  color: "auto",
};

const CELL_MARGINS = {
  top: 90,
  bottom: 90,
  left: 130,
  right: 130,
};

const tableBorder = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: BORDER_COLOR,
};

const cellBorders = {
  top: tableBorder,
  bottom: tableBorder,
  left: tableBorder,
  right: tableBorder,
};

const noBorder = {
  style: BorderStyle.NONE,
  size: 0,
  color: "FFFFFF",
};

const noCellBorders = {
  top: noBorder,
  bottom: noBorder,
  left: noBorder,
  right: noBorder,
};

const noTableBorders = {
  top: noBorder,
  bottom: noBorder,
  left: noBorder,
  right: noBorder,
  insideHorizontal: noBorder,
  insideVertical: noBorder,
};

export function getSafeThemeName(scenario: Scenario, themeIndex: number): string {
  const candidate = scenario.temas?.[themeIndex] || scenario.temas?.[0] || scenario.nombre;
  return (candidate && String(candidate).trim()) || "Unit Theme";
}

function getSafeFilePart(raw: string): string {
  return (
    raw
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 60) || "Unit"
  );
}

function formatObjectiveSentence(
  rawObjective: string,
  prefix = "By the end of this lesson sequence, students will be able to "
): string {
  const trimmed = (rawObjective || "demonstrate unit communicative goals").trim();
  const withoutTrailingPeriod = trimmed.replace(/\.+$/, "");
  if (/^by the end/i.test(withoutTrailingPeriod)) {
    return `${withoutTrailingPeriod}.`;
  }
  return `${prefix}${withoutTrailingPeriod}.`;
}

function getLessonPlanWithEdits(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  lessonNum: number
): FullLessonPlan {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const generated = generateLessonPlan(
    lessonNum,
    themeName,
    scenario,
    config.gradeLevel,
    OFFICIAL_LESSONS_PER_THEME,
    themeIndex
  );

  let plan: FullLessonPlan = { ...generated };

  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const storageKey = `meduca_custom_stages_${config.gradeLevel}_${scenario.id}_${themeIndex}_${lessonNum}`;
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every(
            (st: unknown): st is LessonStageDetail =>
              Boolean(st) &&
              typeof st === "object" &&
              typeof (st as LessonStageDetail).title === "string" &&
              typeof (st as LessonStageDetail).description === "string"
          )
        ) {
          plan = {
            ...plan,
            stages: parsed,
          };
        }
      }

      const metaKey = `meduca_calibrated_meta_${config.gradeLevel}_${scenario.id}_${themeIndex}_${lessonNum}`;
      const savedMeta = window.localStorage.getItem(metaKey);
      if (savedMeta) {
        const parsedMeta = JSON.parse(savedMeta) as Partial<{
          objetivo: string;
          homework: string;
          formativeAssessment: string;
        }>;
        if (parsedMeta && typeof parsedMeta === "object") {
          plan = {
            ...plan,
            ...(typeof parsedMeta.objetivo === "string" && parsedMeta.objetivo.trim()
              ? { objetivo: parsedMeta.objetivo }
              : {}),
            ...(typeof parsedMeta.homework === "string" && parsedMeta.homework.trim()
              ? { homework: parsedMeta.homework }
              : {}),
            ...(typeof parsedMeta.formativeAssessment === "string" &&
            parsedMeta.formativeAssessment.trim()
              ? { formativeAssessment: parsedMeta.formativeAssessment }
              : {}),
          };
        }
      }
    }
  } catch {
    // Fallback cleanly to generated lesson plan if localStorage is unavailable or malformed
  }

  return plan;
}

function makeFixedTable(columnWidths: number[], rows: TableRow[]): Table {
  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
    columnWidths,
    rows,
  });
}

function makeHeaderCell(text: string, widthDxa: number, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT): TableCell {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    borders: cellBorders,
    shading: HEADER_SHADING,
    margins: CELL_MARGINS,
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: align,
        children: [
          new TextRun({
            text,
            bold: true,
            color: "FFFFFF",
            size: 20,
          }),
        ],
      }),
    ],
  });
}

function makeLabelCell(text: string, widthDxa: number, useAccent = false): TableCell {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    borders: cellBorders,
    shading: useAccent ? ACCENT_SHADING : LABEL_SHADING,
    margins: CELL_MARGINS,
    verticalAlign: VerticalAlign.TOP,
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: true,
            color: useAccent ? MEDUCA_NAVY : SLATE_DARK,
            size: 19,
          }),
        ],
      }),
    ],
  });
}

function makeValueCell(
  text: string,
  widthDxa: number,
  options?: { italics?: boolean; bold?: boolean; color?: string; shading?: typeof LABEL_SHADING }
): TableCell {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    borders: cellBorders,
    shading: options?.shading,
    margins: CELL_MARGINS,
    verticalAlign: VerticalAlign.TOP,
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: text || "—",
            italics: options?.italics,
            bold: options?.bold,
            color: options?.color || SLATE_DARK,
            size: 19,
          }),
        ],
      }),
    ],
  });
}

function makeKeyValueCell(label: string, value: string, widthDxa: number): TableCell {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    borders: cellBorders,
    margins: CELL_MARGINS,
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        children: [
          new TextRun({ text: `${label}: `, bold: true, color: MEDUCA_NAVY, size: 19 }),
          new TextRun({ text: value || "—", color: SLATE_DARK, size: 19 }),
        ],
      }),
    ],
  });
}

function makeSectionHeading(title: string, pageBreakBefore = false): Paragraph {
  return new Paragraph({
    pageBreakBefore,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 8,
        color: MEDUCA_NAVY,
      },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: MEDUCA_NAVY,
        size: 22,
      }),
    ],
  });
}

function buildOfficialHeaderParagraphs(config: PlannerConfig, subtitle: string): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: "REPÚBLICA DE PANAMÁ • MINISTERIO DE EDUCACIÓN (MEDUCA)",
          bold: true,
          size: 22,
          color: MEDUCA_NAVY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: `Dirección Regional de Educación de ${config.region}`,
          bold: true,
          size: 18,
          color: SLATE_MUTED,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 12,
          color: MEDUCA_NAVY,
        },
      },
      children: [
        new TextRun({
          text: subtitle,
          bold: true,
          size: 24,
          color: SLATE_DARK,
        }),
      ],
    }),
  ];
}

function buildMetadataTable(
  config: PlannerConfig,
  scenario: Scenario,
  themeName: string,
  totalLessons: number
): Table {
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || `${config.gradeLevel} Grade`;
  const cefr = GRADE_CEFR_MAP[config.gradeLevel] || scenario.cefr || "A1";
  const colW = CONTENT_WIDTH_DXA / 2; // 5040 each

  const rows: TableRow[] = [
    new TableRow({
      cantSplit: true,
      children: [
        makeKeyValueCell("School / Centro Educativo", config.schoolName, colW),
        makeKeyValueCell("English Teacher", config.teacherName, colW),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeKeyValueCell("Educational Region", config.region, colW),
        makeKeyValueCell("Grade & CEFR Band", `${gradeLabel} (${cefr})`, colW),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeKeyValueCell("Trimester & Timeline", `${config.trimester} • ${config.weeks} (${config.year})`, colW),
        makeKeyValueCell("Weekly Schedule", `${getWeeklyScheduleLabel(config.weeklyHours || 7)} • ${totalLessons} Lessons/Theme`, colW),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeKeyValueCell("Curricular Scenario", `${scenario.id} — ${scenario.nombre}`, colW),
        makeKeyValueCell("Target Weekly Theme", themeName, colW),
      ],
    }),
  ];

  if (config.dlnNotes && config.dlnNotes.trim()) {
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            borders: cellBorders,
            shading: ACCENT_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Classroom Context & Inclusive DLN Notes: ",
                    bold: true,
                    color: MEDUCA_NAVY,
                    size: 19,
                  }),
                  new TextRun({
                    text: config.dlnNotes.trim(),
                    color: SLATE_DARK,
                    size: 19,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  return makeFixedTable([colW, colW], rows);
}

function buildCurricularFoundationsSection(
  config: PlannerConfig,
  scenario: Scenario,
  themeName: string
): (Paragraph | Table)[] {
  const labelW = 2880;
  const valW = CONTENT_WIDTH_DXA - labelW; // 7200

  return [
    makeSectionHeading("1. CURRICULAR FOUNDATIONS & COMMUNICATIVE COMPETENCES"),
    makeFixedTable(
      [labelW, valW],
      [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: [
            makeHeaderCell("Curricular Dimension", labelW),
            makeHeaderCell("MEDUCA Action-Oriented Content & Language Focus", valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Communicative Functions (Pragmatic)", labelW),
            makeValueCell(scenario.funciones, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Grammar Structures (Linguistic)", labelW),
            makeValueCell(scenario.gramatica, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Key Vocabulary (Lexical)", labelW),
            makeValueCell(scenario.vocabulario, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Phonemic / Pronunciation Focus", labelW),
            makeValueCell(scenario.pronunciacion, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Sociolinguistic Competence (Be)", labelW),
            makeValueCell(
              getSociolinguisticDescriptor(config.gradeLevel, scenario, themeName),
              valW
            ),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("21st-Century Skills Unit Project", labelW, true),
            makeValueCell(scenario.proyecto, valW, { bold: true, shading: ACCENT_SHADING }),
          ],
        }),
      ]
    ),
  ];
}

function buildStandardsMatrixSection(
  config: PlannerConfig,
  scenario: Scenario,
  themeName: string,
  themeIndex: number
): (Paragraph | Table)[] {
  const skillW = 1860;
  const stdW = 4440;
  const outW = CONTENT_WIDTH_DXA - skillW - stdW; // 3780
  const outcomes = getGradeSkillOutcomes(config.gradeLevel, scenario, themeName, themeIndex);

  const curriculumCodes =
    scenario.std_codes ||
    [
      scenario.listen_code,
      scenario.read_code,
      scenario.speak_code,
      scenario.write_code,
      scenario.med_code,
    ]
      .filter(Boolean)
      .join(" | ");

  const stdMap: Record<string, string> = {
    listening:
      scenario.listen_std ||
      "Understand basic words, classroom instructions, and simple spoken phrases when delivered slowly with visual aids.",
    reading:
      scenario.read_std ||
      "Recognize familiar words, high-frequency expressions, and short visual or written texts.",
    speaking:
      scenario.speak_std ||
      "Participate in short, guided spoken exchanges appropriate to grade level.",
    writing:
      scenario.write_std ||
      "Express thematic ideas using age-appropriate visuals, word banks, or modeled frames.",
    mediation:
      scenario.med_std ||
      "Simplify instructional content and assist peers using non-verbal, visual, and simple English cues.",
  };

  const rows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        makeHeaderCell("Skill & Mode", skillW),
        makeHeaderCell("MEDUCA Specific Standard & Code", stdW),
        makeHeaderCell("Expected Learning Outcome (Can-Do)", outW),
      ],
    }),
    ...outcomes.map(
      (item) =>
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell(`${item.skillLabel} (${item.mode})`, skillW),
            makeValueCell(stdMap[item.skillKey], stdW),
            makeValueCell(item.outcome, outW),
          ],
        })
    ),
  ];

  if (curriculumCodes) {
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("Curriculum Codes", skillW, true),
          new TableCell({
            columnSpan: 2,
            width: { size: stdW + outW, type: WidthType.DXA },
            borders: cellBorders,
            shading: ACCENT_SHADING,
            margins: CELL_MARGINS,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: curriculumCodes,
                    bold: true,
                    color: MEDUCA_NAVY,
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  return [
    makeSectionHeading("2. SPECIFIC STANDARDS & LEARNING OUTCOMES MATRIX"),
    makeFixedTable([skillW, stdW, outW], rows),
  ];
}

function buildUbdSection(scenario: Scenario): (Paragraph | Table)[] {
  if (!scenario.ubd) return [];

  const labelW = 2880;
  const valW = CONTENT_WIDTH_DXA - labelW;

  const bigIdea =
    scenario.ubd.bigIdea ||
    scenario.ubd.big_idea ||
    "Developing communicative competence through meaningful, real-world English tasks.";
  const essentialQs = Array.isArray(scenario.ubd.essentialQuestions)
    ? scenario.ubd.essentialQuestions.join(" | ")
    : scenario.ubd.essential_qs ||
      scenario.ubd.essentialQuestions ||
      "How does English empower our communication and community collaboration?";
  const transferGoal = scenario.ubd.transferGoal || scenario.ubd.transfer_goal;

  const rows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        makeHeaderCell("UbD Component", labelW),
        makeHeaderCell("Backward Design Curricular Specification", valW),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("Big Idea / Enduring Understanding", labelW),
        makeValueCell(bigIdea, valW, { italics: true }),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("Essential Questions", labelW),
        makeValueCell(essentialQs, valW),
      ],
    }),
  ];

  if (transferGoal) {
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("Transfer Goal", labelW),
          makeValueCell(transferGoal, valW),
        ],
      })
    );
  }

  if (scenario.ubd.grasps) {
    if (typeof scenario.ubd.grasps === "string") {
      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("GRASPS Performance Task", labelW, true),
            makeValueCell(scenario.ubd.grasps, valW, { shading: ACCENT_SHADING }),
          ],
        })
      );
    } else {
      const g = scenario.ubd.grasps;
      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("GRASPS: Goal", labelW, true),
            makeValueCell(g.goal, valW, { shading: ACCENT_SHADING }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("GRASPS: Role & Audience", labelW, true),
            makeValueCell(`Role: ${g.role} | Audience: ${g.audience}`, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("GRASPS: Situation", labelW, true),
            makeValueCell(g.situation, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("GRASPS: Product & Standards", labelW, true),
            makeValueCell(`Product: ${g.product} | Standards: ${g.standards}`, valW),
          ],
        })
      );
    }
  }

  return [
    makeSectionHeading("3. UNDERSTANDING BY DESIGN (UbD) & GRASPS ASSESSMENT"),
    makeFixedTable([labelW, valW], rows),
  ];
}

function buildNeuroAndMethodologySection(
  config: PlannerConfig,
  scenario: Scenario,
  sectionNum: number
): (Paragraph | Table)[] {
  const labelW = 2880;
  const valW = CONTENT_WIDTH_DXA - labelW;

  const rows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        makeHeaderCell("Pedagogical Pillar", labelW),
        makeHeaderCell("Implementation Strategy & Inclusive Scaffolding", valW),
      ],
    }),
  ];

  if (scenario.neuroscience) {
    const dopamine =
      scenario.neuroscience.dopamineHook ||
      scenario.neuroscience.dopamine_hook ||
      "Interactive gamified warm-up and novelty hook.";
    const affective =
      scenario.neuroscience.affectiveFilterStrategy ||
      scenario.neuroscience.affective_filter ||
      "Choral repetition and low-stakes pair practice before solo speaking.";
    const cogLoad =
      scenario.neuroscience.cognitiveLoadStrategy ||
      scenario.neuroscience.cognitive_load ||
      "Chunked visual modeling and structured sentence frames.";
    const brainBreak =
      scenario.neuroscience.brainBreak || scenario.neuroscience.brain_break;
    const dua =
      scenario.neuroscience.duaAccommodations ||
      scenario.neuroscience.dua_inclusivity ||
      "Multimodal visual, auditory, and tactile materials.";

    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("Dopamine & Attention Hook", labelW, true),
          makeValueCell(dopamine, valW, { shading: ACCENT_SHADING }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("Affective Filter Reduction", labelW),
          makeValueCell(affective, valW),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("Cognitive Load Management", labelW),
          makeValueCell(cogLoad, valW),
        ],
      })
    );

    if (brainBreak) {
      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Kinesthetic Brain Break", labelW),
            makeValueCell(brainBreak, valW),
          ],
        })
      );
    }

    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          makeLabelCell("DUA Universal Design", labelW),
          makeValueCell(dua, valW),
        ],
      })
    );
  }

  rows.push(
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("Teaching Methodology", labelW),
        makeValueCell(
          "Action-Oriented Task-Based Language Teaching (TBLT) paired with Brain-Targeted Neuroeducation principles (Emotional hooks, Novelty, Social interaction, Retrieval practice).",
          valW
        ),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("Evaluation Instruments", labelW),
        makeValueCell(
          "Observation Checklists, MEDUCA 1.0-5.0 Scoring Rubric, Peer-Assessment Checklists, Exit Tickets, Oral Role-Play Performance, Unit Project Portfolio.",
          valW
        ),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("Teaching Materials & Resources", labelW),
        makeValueCell(
          "Flashcards, realia, audio/video tracks, visual graphic organizers, sentence starters, color-coded word banks, poster sheets, markers, and mini whiteboards.",
          valW
        ),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        makeLabelCell("DLN Differentiated Accommodations", labelW),
        makeValueCell(
          config.dlnNotes && config.dlnNotes.trim()
            ? `${config.dlnNotes.trim()} | Standard supports: visual image prompts, chunked instructions, peer buddy pairing, TPR gestures, extended practice time.`
            : "Visual image prompts, chunked instruction steps, peer buddy pairing, physical TPR gestures, extended practice time, simplified sentence frames, and flexible response modes.",
          valW
        ),
      ],
    })
  );

  return [
    makeSectionHeading(
      `${sectionNum}. EDUCATIONAL NEUROSCIENCE, METHODOLOGY & INCLUSIVE DUA / DLN`
    ),
    makeFixedTable([labelW, valW], rows),
  ];
}

function buildLessonScheduleSection(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  totalLessons: number,
  sectionNum: number
): (Paragraph | Table)[] {
  const c1 = 1080;
  const c2 = 2280;
  const c3 = 3840;
  const c4 = CONTENT_WIDTH_DXA - c1 - c2 - c3; // 2880

  const lessonNums = Array.from({ length: totalLessons }, (_, i) => i + 1);

  return [
    makeSectionHeading(
      `${sectionNum}. ${totalLessons}-LESSON INSTRUCTIONAL SEQUENCE SCHEDULE (SECUENCIA DIDÁCTICA)`
    ),
    makeFixedTable(
      [c1, c2, c3, c4],
      [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: [
            makeHeaderCell("Lesson", c1, AlignmentType.CENTER),
            makeHeaderCell("Primary Focus", c2),
            makeHeaderCell("Can-Do Learning Objective", c3),
            makeHeaderCell("Formative Assessment", c4),
          ],
        }),
        ...lessonNums.map((num) => {
          const plan = getLessonPlanWithEdits(config, scenario, themeIndex, num);
          return new TableRow({
            cantSplit: true,
            children: [
              makeLabelCell(`Lesson #${num}`, c1),
              makeValueCell(plan.focus, c2, { bold: true }),
              makeValueCell(
                formatObjectiveSentence(
                  plan.objetivo,
                  `By the end of Lesson ${num}, students will be able to `
                ),
                c3
              ),
              makeValueCell(plan.formativeAssessment, c4),
            ],
          });
        }),
      ]
    ),
  ];
}

function buildSingleLessonBodyBlocks(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  lessonNum: number,
  pageBreakBefore: boolean
): (Paragraph | Table)[] {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const plan = getLessonPlanWithEdits(config, scenario, themeIndex, lessonNum);

  const labelW = 2520;
  const valW = CONTENT_WIDTH_DXA - labelW; // 7560

  const colIdx = 720;
  const colStage = 2280;
  const colProc = 4440;
  const colNeuro = CONTENT_WIDTH_DXA - colIdx - colStage - colProc; // 2640

  const learningOutcome =
    plan.outcome ||
    formatObjectiveSentence(
      plan.objetivo,
      "By the end of this lesson sequence, students will be able to "
    );

  const blocks: (Paragraph | Table)[] = [
    makeSectionHeading(
      `LESSON #${lessonNum} OF ${OFFICIAL_LESSONS_PER_THEME} (${plan.periodsRange || "2–3 períodos"}): ${plan.focus.toUpperCase()}`,
      pageBreakBefore
    ),
    // Objective & Learning Outcome Summary Table
    makeFixedTable(
      [labelW, valW],
      [
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Specific Objective (Can-Do)", labelW, true),
            makeValueCell(formatObjectiveSentence(plan.objetivo), valW, {
              bold: true,
              shading: ACCENT_SHADING,
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Learning Outcome", labelW),
            makeValueCell(learningOutcome, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Key Vocabulary & Grammar", labelW),
            makeValueCell(
              `Vocabulary: ${scenario.vocabulario} | Grammar: ${scenario.gramatica}`,
              valW
            ),
          ],
        }),
      ]
    ),
    new Paragraph({
      spacing: { before: 140, after: 80 },
      children: [
        new TextRun({
          text: `Six-Stage Action-Oriented Instructional Sequence (${plan.periodsRange || "40 min single / 80 min double"})`,
          bold: true,
          color: MEDUCA_NAVY,
          size: 20,
        }),
      ],
    }),
    // 6-Stage Sequence Table
    makeFixedTable(
      [colIdx, colStage, colProc, colNeuro],
      [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: [
            makeHeaderCell("#", colIdx, AlignmentType.CENTER),
            makeHeaderCell("Stage & Duration", colStage),
            makeHeaderCell("Classroom Procedures & Activities", colProc),
            makeHeaderCell("Educational Neuroscience Rationale", colNeuro),
          ],
        }),
        ...plan.stages.map((st, idx) => {
          const tip =
            st.neuroscienceTip && st.neuroscienceTip.trim()
              ? st.neuroscienceTip.trim()
              : "Activate prior knowledge and multisensory engagement.";
          return new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: colIdx, type: WidthType.DXA },
                borders: cellBorders,
                shading: LABEL_SHADING,
                margins: CELL_MARGINS,
                verticalAlign: VerticalAlign.TOP,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: `${idx + 1}`,
                        bold: true,
                        color: MEDUCA_NAVY,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: colStage, type: WidthType.DXA },
                borders: cellBorders,
                margins: CELL_MARGINS,
                verticalAlign: VerticalAlign.TOP,
                children: [
                  new Paragraph({
                    spacing: { after: 40 },
                    children: [
                      new TextRun({
                        text: st.title,
                        bold: true,
                        color: SLATE_DARK,
                        size: 19,
                      }),
                    ],
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `Duration: ${st.duration || "10 min"}`,
                        bold: true,
                        color: MEDUCA_NAVY,
                        size: 18,
                      }),
                    ],
                  }),
                ],
              }),
              makeValueCell(st.description, colProc),
              makeValueCell(tip, colNeuro, { italics: true }),
            ],
          });
        }),
      ]
    ),
    new Paragraph({ spacing: { after: 100 } }),
    // Evaluation, Homework & Teacher Reflection Table
    makeFixedTable(
      [labelW, valW],
      [
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Formative Assessment", labelW),
            makeValueCell(plan.formativeAssessment, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Homework / Extension", labelW),
            makeValueCell(plan.homework, valW),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            makeLabelCell("Teacher Notes / Post-Lesson DUA Reflection", labelW),
            makeValueCell(
              config.dlnNotes && config.dlnNotes.trim()
                ? `${plan.teacherComments} (DLN Focus: ${config.dlnNotes.trim()})`
                : plan.teacherComments,
              valW,
              { italics: true }
            ),
          ],
        }),
      ]
    ),
  ];

  // Suppress unused variable lint in case themeName is only needed by helper
  void themeName;

  return blocks;
}

function buildSignaturesBlock(config: PlannerConfig): (Paragraph | Table)[] {
  const halfW = CONTENT_WIDTH_DXA / 2; // 5040 each

  return [
    new Paragraph({
      spacing: { before: 320, after: 160 },
      children: [
        new TextRun({
          text: "APPROVAL & VERIFICATION SIGNATURES",
          bold: true,
          color: MEDUCA_NAVY,
          size: 20,
        }),
      ],
    }),
    new Table({
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [halfW, halfW],
      borders: noTableBorders,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: halfW, type: WidthType.DXA },
              borders: noCellBorders,
              margins: { top: 200, bottom: 80, left: 160, right: 160 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 60 },
                  children: [
                    new TextRun({
                      text: "________________________________________",
                      color: SLATE_DARK,
                      size: 19,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: `English Teacher: ${config.teacherName}`,
                      bold: true,
                      color: SLATE_DARK,
                      size: 19,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "Date: __________________________",
                      color: SLATE_MUTED,
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: halfW, type: WidthType.DXA },
              borders: noCellBorders,
              margins: { top: 200, bottom: 80, left: 160, right: 160 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 60 },
                  children: [
                    new TextRun({
                      text: "________________________________________",
                      color: SLATE_DARK,
                      size: 19,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: "School Principal / Academic Supervisor",
                      bold: true,
                      color: SLATE_DARK,
                      size: 19,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "Date & Stamp: __________________",
                      color: SLATE_MUTED,
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];
}

function wrapInMeducaDocument(
  config: PlannerConfig,
  scenario: Scenario,
  children: (Paragraph | Table)[]
): Document {
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || `${config.gradeLevel} Grade`;
  const cefr = GRADE_CEFR_MAP[config.gradeLevel] || scenario.cefr || "A1";

  return new Document({
    creator: config.teacherName || "MEDUCA Panama EFL Planner",
    title: `MEDUCA EFL Plan - ${scenario.id} - ${scenario.nombre}`,
    description: `Official MEDUCA Panama EFL Lesson Plan (${gradeLabel}, CEFR ${cefr})`,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH_DXA,
              height: PAGE_HEIGHT_DXA,
            },
            margin: {
              top: MARGIN_DXA,
              right: MARGIN_DXA,
              bottom: MARGIN_DXA,
              left: MARGIN_DXA,
              header: 540,
              footer: 540,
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
                    text: `MEDUCA Panamá • Regional de ${config.region} • ${config.schoolName}`,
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
                    text: `MEDUCA EFL Planning Package • ${gradeLabel} (CEFR: ${cefr}) • ${config.year}   |   Page `,
                    size: 16,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    text: " of ",
                    size: 16,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: SLATE_MUTED,
                  }),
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

// Builder: Complete Lesson Package Document (exported for testing and export)
export function buildAllLessonsDocument(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
): Document {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const modes = getThemeCommunicationModes(themeIndex);
  const totalLessons = OFFICIAL_LESSONS_PER_THEME;

  const children: (Paragraph | Table)[] = [
    ...buildOfficialHeaderParagraphs(
      config,
      `OFFICIAL EFL LESSON PLANNING PACKAGE — ${totalLessons} LESSONS (${modes.themeSummary.toUpperCase()})`
    ),
    buildMetadataTable(config, scenario, themeName, totalLessons),
    new Paragraph({ spacing: { after: 120 } }),
    ...buildCurricularFoundationsSection(config, scenario, themeName),
    ...buildStandardsMatrixSection(config, scenario, themeName, themeIndex),
    ...buildUbdSection(scenario),
  ];

  const hasUbd = Boolean(scenario.ubd);
  const neuroSecNum = hasUbd ? 4 : 3;
  const schedSecNum = neuroSecNum + 1;

  children.push(
    ...buildNeuroAndMethodologySection(config, scenario, neuroSecNum),
    ...buildLessonScheduleSection(config, scenario, themeIndex, totalLessons, schedSecNum)
  );

  for (let num = 1; num <= totalLessons; num++) {
    children.push(...buildSingleLessonBodyBlocks(config, scenario, themeIndex, num, true));
  }

  children.push(...buildSignaturesBlock(config));

  return wrapInMeducaDocument(config, scenario, children);
}

// Builder: Theme Plan Overview Document
export function buildThemeOverviewDocument(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
): Document {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const modes = getThemeCommunicationModes(themeIndex);
  const totalLessons = OFFICIAL_LESSONS_PER_THEME;
  const hasUbd = Boolean(scenario.ubd);
  const neuroSecNum = hasUbd ? 4 : 3;
  const schedSecNum = neuroSecNum + 1;

  const children: (Paragraph | Table)[] = [
    ...buildOfficialHeaderParagraphs(
      config,
      `THEME PLANNER #${themeIndex + 1} (${modes.themeSummary.toUpperCase()})`
    ),
    buildMetadataTable(config, scenario, themeName, totalLessons),
    new Paragraph({ spacing: { after: 120 } }),
    ...buildCurricularFoundationsSection(config, scenario, themeName),
    ...buildStandardsMatrixSection(config, scenario, themeName, themeIndex),
    ...buildUbdSection(scenario),
    ...buildNeuroAndMethodologySection(config, scenario, neuroSecNum),
    ...buildLessonScheduleSection(config, scenario, themeIndex, totalLessons, schedSecNum),
    ...buildSignaturesBlock(config),
  ];

  return wrapInMeducaDocument(config, scenario, children);
}

// Builder: Single Daily Lesson Plan Document
export function buildSingleLessonDocument(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  lessonNum: number
): Document {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const totalLessons = OFFICIAL_LESSONS_PER_THEME;
  const safeLessonNum = Math.max(1, Math.min(OFFICIAL_LESSONS_PER_THEME, lessonNum || 1));
  const plan = getLessonPlanWithEdits(config, scenario, themeIndex, safeLessonNum);

  const children: (Paragraph | Table)[] = [
    ...buildOfficialHeaderParagraphs(
      config,
      `DAILY LESSON PLAN #${safeLessonNum}: ${plan.focus.toUpperCase()}`
    ),
    buildMetadataTable(config, scenario, themeName, totalLessons),
    ...buildSingleLessonBodyBlocks(config, scenario, themeIndex, safeLessonNum, false),
    ...buildSignaturesBlock(config),
  ];

  return wrapInMeducaDocument(config, scenario, children);
}

// Browser Export: Complete Lesson Package (.docx)
export async function exportAllLessonsToDocx(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const doc = buildAllLessonsDocument(config, scenario, themeIndex);
  const blob = await Packer.toBlob(doc);
  const safeTitle = `MEDUCA_${config.gradeLevel}_${scenario.id}_${getSafeFilePart(themeName)}_Package.docx`;
  saveAs(blob, safeTitle);
}

// Browser Export: Theme Overview (.docx)
export async function exportThemeOverviewToDocx(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const doc = buildThemeOverviewDocument(config, scenario, themeIndex);
  const blob = await Packer.toBlob(doc);
  const safeTitle = `MEDUCA_${config.gradeLevel}_${scenario.id}_${getSafeFilePart(themeName)}_Overview.docx`;
  saveAs(blob, safeTitle);
}

// Browser Export: Single Daily Lesson Plan (.docx)
export async function exportSingleLessonToDocx(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  lessonNum: number
) {
  const themeName = getSafeThemeName(scenario, themeIndex);
  const safeLessonNum = Math.max(1, Math.min(OFFICIAL_LESSONS_PER_THEME, lessonNum || 1));
  const doc = buildSingleLessonDocument(config, scenario, themeIndex, safeLessonNum);
  const blob = await Packer.toBlob(doc);
  const safeTitle = `MEDUCA_${config.gradeLevel}_Lesson${safeLessonNum}_${scenario.id}_${getSafeFilePart(themeName)}.docx`;
  saveAs(blob, safeTitle);
}

export {
  buildStudentWorksheetDocument,
  exportStudentWorksheetToDocx,
  type StudentWorksheetOptions,
} from "./studentWorksheetDocx";

export function cleanThemeLabel(raw: string): string {
  return String(raw || "")
    .replace(/^\s*(?:\d+\s*[\.\)\-:]\s*)+/, "")
    .trim();
}

const YEARLY_LANDSCAPE_CONTENT_WIDTH = 15840 - 540 * 2; // 14760 DXA

export function buildYearlyProgramDocument(
  config: PlannerConfig,
  scenarios: Scenario[],
  state: YearlyProgramState
): Document {
  const gradeLabel = GRADE_LABELS[config.gradeLevel] || config.gradeLevel;
  const cefrLevel = GRADE_CEFR_MAP[config.gradeLevel] || "A1";
  const selectedScenarios = scenarios.filter((s) => state.choices[s.id]?.selected);
  const totalSelectedThemes = selectedScenarios.reduce((sum, s) => {
    const ch = state.choices[s.id];
    const validCount = (ch?.selectedThemes || []).filter((idx) => idx >= 0 && idx < (s.temas?.length || 0)).length;
    return sum + validCount;
  }, 0);
  const totalAvailableThemes = scenarios.reduce((sum, s) => sum + (s.temas?.length || 0), 0);
  const weeklyHours = Math.max(1, config.weeklyHours || 7);
  const scheduleSummary = `${weeklyHours} × ${PERIOD_DURATION_MINUTES} min/sem`;

  const quarterOrder: YearlyQuarterId[] = ["Q1", "Q2", "Q3"];

  const greenShading = { fill: "DCFCE7", type: ShadingType.CLEAR, color: "auto" };
  const subtleShading = { fill: "F8FAFC", type: ShadingType.CLEAR, color: "auto" };
  const compactCellMargins = { top: 48, bottom: 48, left: 100, right: 100 };

  const colEstado = 2100;
  const colEscenario = 4460;
  const colTemas = YEARLY_LANDSCAPE_CONTENT_WIDTH - colEstado - colEscenario; // 8200

  const children: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 20 },
      children: [
        new TextRun({
          text: "REPÚBLICA DE PANAMÁ • MINISTERIO DE EDUCACIÓN",
          bold: true,
          size: 18,
          color: MEDUCA_NAVY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 15 },
      children: [
        new TextRun({
          text: `DIRECCIÓN REGIONAL DE EDUCACIÓN DE ${(config.region || "PANAMÁ").toUpperCase()}`,
          bold: true,
          size: 15,
          color: SLATE_DARK,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 25 },
      children: [
        new TextRun({
          text: (config.schoolName || "Centro Educativo").toUpperCase(),
          bold: true,
          size: 15,
          color: SLATE_MUTED,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 35 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: MEDUCA_NAVY, space: 3 },
      },
      children: [
        new TextRun({
          text: `YEARLY PROGRAM ${state.year} • PLANIFICACIÓN ANUAL`,
          bold: true,
          size: 22,
          color: SLATE_DARK,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 25, after: 75 },
      children: [
        new TextRun({
          text: `Asignatura: English as a Foreign Language (EFL)  •  Nivel: ${gradeLabel} (${cefrLevel})  •  Horario: ${scheduleSummary}`,
          size: 14,
          color: SLATE_MUTED,
        }),
      ],
    }),
    new Table({
      width: { size: YEARLY_LANDSCAPE_CONTENT_WIDTH, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [4000, 3900, 3360, 3500],
      rows: [
        new TableRow({
          children: [
            { label: "CENTRO EDUCATIVO:", value: config.schoolName || "—" },
            { label: "DOCENTE:", value: config.teacherName || "—" },
            { label: "GRADO / NIVEL:", value: `${gradeLabel} (${cefrLevel})` },
            {
              label: "SELECCIÓN ANUAL:",
              value: `${selectedScenarios.length}/${scenarios.length} escenarios • ${totalSelectedThemes}/${totalAvailableThemes} temas`,
            },
          ].map(
            (item, idx) =>
              new TableCell({
                width: { size: [4000, 3900, 3360, 3500][idx], type: WidthType.DXA },
                borders: cellBorders,
                shading: LABEL_SHADING,
                margins: { top: 45, bottom: 45, left: 95, right: 95 },
                children: [
                  new Paragraph({
                    spacing: { after: 12 },
                    children: [
                      new TextRun({
                        text: item.label,
                        bold: true,
                        size: 12,
                        color: SLATE_MUTED,
                      }),
                    ],
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: item.value,
                        bold: true,
                        size: 15,
                        color: SLATE_DARK,
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
      ],
    }),
  ];

  for (const qId of quarterOrder) {
    const qMeta = state.quarters[qId];
    const qScenarios = scenarios.filter((s) => (state.choices[s.id]?.quarter || "Q3") === qId);

    children.push(
      new Paragraph({
        spacing: { before: 110, after: 12 },
        keepNext: true,
        children: [
          new TextRun({
            text: `${qMeta.title} (${qMeta.dateRange})`,
            bold: true,
            size: 16,
            color: MEDUCA_NAVY,
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 35 },
        keepNext: true,
        children: [
          new TextRun({
            text: "Big Idea: ",
            bold: true,
            italics: true,
            size: 14,
            color: SLATE_MUTED,
          }),
          new TextRun({
            text: qMeta.bigIdea,
            italics: true,
            size: 14,
            color: SLATE_MUTED,
          }),
        ],
      })
    );

    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        { text: "Estado", width: colEstado, align: AlignmentType.CENTER },
        { text: "Escenario MEDUCA", width: colEscenario, align: AlignmentType.LEFT },
        { text: "Temas Curriculares Seleccionados (Themes)", width: colTemas, align: AlignmentType.LEFT },
      ].map(
        (col) =>
          new TableCell({
            width: { size: col.width, type: WidthType.DXA },
            shading: HEADER_SHADING,
            borders: cellBorders,
            margins: compactCellMargins,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: col.align,
                children: [
                  new TextRun({
                    text: col.text,
                    bold: true,
                    size: 14,
                    color: "FFFFFF",
                  }),
                ],
              }),
            ],
          })
      ),
    });

    const dataRows =
      qScenarios.length > 0
        ? qScenarios.map((scenario, rowIdx) => {
            const choice = state.choices[scenario.id] || {
              selected: false,
              quarter: qId,
              selectedThemes: [],
            };
            const isSelected = choice.selected;
            const totalThemes = scenario.temas?.length || 0;
            const chosenIndices = (choice.selectedThemes || []).filter(
              (idx) => idx >= 0 && idx < totalThemes
            );

            const temasText =
              isSelected && chosenIndices.length > 0
                ? chosenIndices
                    .sort((a, b) => a - b)
                    .map((idx) => `${idx + 1}. ${cleanThemeLabel(scenario.temas[idx])}`)
                    .join("   ")
                : (scenario.temas || [])
                    .map((t, idx) => `${idx + 1}. ${cleanThemeLabel(t)}`)
                    .join("   ");

            const isPartial =
              isSelected && totalThemes > 1 && chosenIndices.length > 0 && chosenIndices.length < totalThemes;

            return new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: colEstado, type: WidthType.DXA },
                  shading: isSelected ? greenShading : subtleShading,
                  borders: cellBorders,
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: isSelected ? "✓ SELECCIONADO" : "Opcional",
                          bold: isSelected,
                          size: 13,
                          color: isSelected ? "166534" : SLATE_MUTED,
                        }),
                      ],
                    }),
                    ...(isPartial
                      ? [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [
                              new TextRun({
                                text: `(${chosenIndices.length} de ${totalThemes} temas)`,
                                size: 11,
                                color: "0369A1",
                              }),
                            ],
                          }),
                        ]
                      : []),
                  ],
                }),
                new TableCell({
                  width: { size: colEscenario, type: WidthType.DXA },
                  shading: rowIdx % 2 === 1 ? subtleShading : undefined,
                  borders: cellBorders,
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: `${scenario.id} — ${scenario.nombre}`,
                          bold: isSelected,
                          size: 14,
                          color: isSelected ? SLATE_DARK : SLATE_MUTED,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: colTemas, type: WidthType.DXA },
                  shading: rowIdx % 2 === 1 ? subtleShading : undefined,
                  borders: cellBorders,
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: temasText || "—",
                          size: 14,
                          italics: !isSelected,
                          color: isSelected ? SLATE_DARK : SLATE_MUTED,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            });
          })
        : [
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 3,
                  width: { size: YEARLY_LANDSCAPE_CONTENT_WIDTH, type: WidthType.DXA },
                  borders: cellBorders,
                  shading: subtleShading,
                  margins: compactCellMargins,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "Sin escenarios asignados a este trimestre.",
                          italics: true,
                          size: 13,
                          color: SLATE_MUTED,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ];

    children.push(
      new Table({
        width: { size: YEARLY_LANDSCAPE_CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [colEstado, colEscenario, colTemas],
        rows: [headerRow, ...dataRows],
      })
    );
  }

  // Compact signature block anchored on the same single landscape page
  children.push(
    new Table({
      width: { size: YEARLY_LANDSCAPE_CONTENT_WIDTH, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [6400, 1960, 6400],
      borders: noTableBorders,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 6400, type: WidthType.DXA },
              borders: noCellBorders,
              margins: { top: 240, bottom: 20, left: 600, right: 600 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: SLATE_DARK, space: 4 } },
                  spacing: { after: 15 },
                  children: [
                    new TextRun({
                      text: config.teacherName || "Docente de Inglés",
                      bold: true,
                      size: 15,
                      color: SLATE_DARK,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "Docente de Inglés (EFL)",
                      size: 13,
                      color: SLATE_MUTED,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 1960, type: WidthType.DXA },
              borders: noCellBorders,
              children: [new Paragraph({ text: "" })],
            }),
            new TableCell({
              width: { size: 6400, type: WidthType.DXA },
              borders: noCellBorders,
              margins: { top: 240, bottom: 20, left: 600, right: 600 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: SLATE_DARK, space: 4 } },
                  spacing: { after: 15 },
                  children: [
                    new TextRun({
                      text: "Dirección / Supervisión Escolar",
                      bold: true,
                      size: 15,
                      color: SLATE_DARK,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: config.schoolName || "Centro Educativo",
                      size: 13,
                      color: SLATE_MUTED,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  return new Document({
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 16, color: SLATE_DARK },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH_DXA,
              height: PAGE_HEIGHT_DXA,
              orientation: PageOrientation.LANDSCAPE,
            },
            margin: {
              top: 460,
              bottom: 420,
              left: 540,
              right: 540,
              header: 220,
              footer: 200,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `Yearly Program ${state.year} • ${gradeLabel} • Página `,
                    size: 13,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 13,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    text: " de ",
                    size: 13,
                    color: SLATE_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 13,
                    color: SLATE_MUTED,
                  }),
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

export async function exportYearlyProgramToDocx(
  config: PlannerConfig,
  scenarios: Scenario[],
  state: YearlyProgramState
) {
  const doc = buildYearlyProgramDocument(config, scenarios, state);
  const blob = await Packer.toBlob(doc);
  const safeTitle = `MEDUCA_Yearly_Program_${config.gradeLevel}_${getSafeFilePart(state.year)}.docx`;
  saveAs(blob, safeTitle);
}


