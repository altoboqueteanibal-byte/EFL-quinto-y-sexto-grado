import { PlannerConfig, Scenario } from "../types";
import { generateLessonPlan } from "../data/lessonGenerator";

// Helper to trigger file download in browser
function downloadFile(content: BlobPart, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Generate MS Word compatible HTML document
export function exportToWordDoc(title: string, bodyHtml: string, filename: string) {
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${title}</title>
      <style>
        body {
          font-family: 'Calibri', 'Arial', sans-serif;
          font-size: 11pt;
          line-height: 1.4;
          color: #1a202c;
          margin: 20mm;
        }
        h1 { font-size: 16pt; color: #0f172a; text-align: center; margin-bottom: 4pt; }
        h2 { font-size: 13pt; color: #0284c7; margin-top: 14pt; margin-bottom: 6pt; border-bottom: 1.5pt solid #0284c7; padding-bottom: 3pt; }
        h3 { font-size: 11.5pt; color: #334155; margin-top: 10pt; margin-bottom: 4pt; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 8pt;
          margin-bottom: 12pt;
          font-size: 10pt;
        }
        th, td {
          border: 1pt solid #cbd5e1;
          padding: 6pt 8pt;
          vertical-align: top;
        }
        th {
          background-color: #f1f5f9;
          color: #0f172a;
          font-weight: bold;
        }
        .header-box {
          text-align: center;
          border-bottom: 2pt solid #0f172a;
          padding-bottom: 8pt;
          margin-bottom: 14pt;
        }
        .meta-table {
          width: 100%;
          margin-bottom: 12pt;
        }
        .meta-table td {
          border: none;
          padding: 2pt 4pt;
        }
        .badge {
          background-color: #e0f2fe;
          color: #0369a1;
          padding: 2pt 6pt;
          border-radius: 4pt;
          font-weight: bold;
          font-size: 9pt;
        }
        .tip-box {
          background-color: #f8fafc;
          border-left: 3pt solid #0284c7;
          padding: 6pt 10pt;
          margin-top: 4pt;
          font-size: 9.5pt;
          color: #334155;
        }
        .footer {
          margin-top: 24pt;
          font-size: 9pt;
          color: #64748b;
          text-align: center;
          border-top: 1pt solid #e2e8f0;
          padding-top: 8pt;
        }
      </style>
    </head>
    <body>
      ${bodyHtml}
      <div class="footer">
        Republic of Panama • Ministry of Education (MEDUCA) • English Language Curriculum • Generated via MEDUCA EFL Planner
      </div>
    </body>
    </html>
  `;

  downloadFile(header, `${filename}.doc`, "application/msword");
}

// Export Theme Plan Overview as Word Document
export function exportThemeOverviewToWord(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = scenario.temas[themeIndex];
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";

  const bodyHtml = `
    <div class="header-box">
      <p style="font-size: 10pt; margin: 0; font-weight: bold; text-transform: uppercase;">REPUBLIC OF PANAMA • MINISTRY OF EDUCATION</p>
      <p style="font-size: 9pt; margin: 2pt 0; color: #475569;">DIRECTORATE OF EDUCATION - ${config.region.toUpperCase()}</p>
      <h1>WEEKLY THEME PLANNING DOCUMENT (PLANIFICACIÓN DE TEMA)</h1>
      <p style="font-size: 10pt; margin: 4pt 0 0 0; color: #0284c7; font-weight: bold;">MEDUCA ACTION-ORIENTED COMMUNICATIVE APPROACH</p>
    </div>

    <table class="meta-table">
      <tr>
        <td><strong>School:</strong> ${config.schoolName}</td>
        <td><strong>Teacher:</strong> ${config.teacherName}</td>
      </tr>
      <tr>
        <td><strong>Grade Level:</strong> ${gradeLabel}</td>
        <td><strong>Trimester / Period:</strong> ${config.trimester} (${config.weeks} - ${config.year})</td>
      </tr>
      <tr>
        <td><strong>Scenario:</strong> ${scenario.id} - ${scenario.nombre}</td>
        <td><strong>Weekly Periods / Hours:</strong> ${config.weeklyHours} Periods (Horas) / Week</td>
      </tr>
      <tr>
        <td colspan="2"><strong>Target Theme:</strong> <span class="badge">${themeName}</span></td>
      </tr>
    </table>

    <h2>1. CURRICULAR FOUNDATIONS & COMPETENCIES</h2>
    <table>
      <tr>
        <th style="width: 25%;">Target Communicative Functions</th>
        <td>${scenario.funciones}</td>
      </tr>
      <tr>
        <th>Grammar Structures</th>
        <td>${scenario.gramatica}</td>
      </tr>
      <tr>
        <th>Key Vocabulary</th>
        <td>${scenario.vocabulario}</td>
      </tr>
      <tr>
        <th>Pronunciation & Phonemic Focus</th>
        <td>${scenario.pronunciacion}</td>
      </tr>
      <tr>
        <th>21st Century Integrated Project</th>
        <td><strong>${scenario.proyecto}</strong></td>
      </tr>
    </table>

    <h2>2. 5-LESSON SEQUENCE OUTLINE (60 MIN EACH)</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 12%;">Lesson</th>
          <th style="width: 25%;">Pedagogical Focus</th>
          <th style="width: 40%;">Learning Objective (Can-Do Statement)</th>
          <th style="width: 23%;">Formative Check</th>
        </tr>
      </thead>
      <tbody>
        ${[1, 2, 3, 4, 5]
          .map((num) => {
            const plan = generateLessonPlan(num, themeName, scenario);
            return `
            <tr>
              <td style="text-align: center; font-weight: bold;">Lesson #${num}</td>
              <td><strong>${plan.focus}</strong></td>
              <td>${plan.objetivo}</td>
              <td>${plan.formativeAssessment}</td>
            </tr>
          `;
          })
          .join("")}
      </tbody>
    </table>

    <h2>3. METHODOLOGICAL APPROACH & ASSESSMENT</h2>
    <table>
      <tr>
        <th style="width: 30%;">Teaching Methodology</th>
        <td>Action-Oriented Task-Based Language Teaching (TBLT) paired with Brain-Targeted Neuroeducation principles (Emotional hooks, Novelty, Social interaction, Retrieval practice).</td>
      </tr>
      <tr>
        <th>Evaluation Instruments</th>
        <td>Checklists, Peer-Assessment Rubric (1.0-5.0 scale), Exit Tickets, Oral Role-Play Performance, Final Project Portfolio.</td>
      </tr>
      <tr>
        <th>Learning Resources</th>
        <td>Audio tracks, Visual flashcards, Realia, Graphic organizers, Dialogue cue cards, Student activity sheets.</td>
      </tr>
    </table>
  `;

  const safeTitle = `MEDUCA_Plan_${scenario.id}_${themeName.replace(/[^a-zA-Z0-9]/g, "_")}`;
  exportToWordDoc(`MEDUCA Plan - ${scenario.id}`, bodyHtml, safeTitle);
}

// Export Complete Multi-Period Unit Package as a Single Word Document
export function exportAllLessonsToWord(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = scenario.temas[themeIndex];
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";
  const totalLessonsCount = Math.max(1, Math.min(7, config.weeklyHours || 7));

  let lessonsHtml = "";
  for (let num = 1; num <= totalLessonsCount; num++) {
    const plan = generateLessonPlan(num, themeName, scenario);
    lessonsHtml += `
      <div style="page-break-before: always; margin-top: 20pt;">
        <h2>LESSON PLAN #${num} (PERIOD ${num}): ${plan.focus.toUpperCase()}</h2>
        <p><strong>Theme:</strong> ${themeName} | <strong>Scenario:</strong> ${scenario.id} (${scenario.nombre})</p>
        
        <table class="meta-table" style="background-color: #f8fafc; border: 1pt solid #cbd5e1; padding: 6pt;">
          <tr>
            <td><strong>Lesson Objective:</strong> By the end of this lesson, students will be able to <em>${plan.objetivo}</em></td>
          </tr>
        </table>

        <h3>Six-Stage Instructional Sequence (60 Minutes)</h3>
        <table>
          <thead>
            <tr>
              <th style="width: 8%;">Stage</th>
              <th style="width: 22%;">Stage Title & Time</th>
              <th style="width: 42%;">Instructional Procedures & Student Activities</th>
              <th style="width: 28%;">Neuroscience & Pedagogical Tip</th>
            </tr>
          </thead>
          <tbody>
            ${plan.stages
              .map(
                (st, idx) => `
              <tr>
                <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
                <td><strong>${st.title}</strong><br><span style="color: #0284c7; font-size: 9pt;">⏱️ ${st.duration}</span></td>
                <td>${st.description}</td>
                <td style="font-size: 9pt; color: #475569; background-color: #f8fafc;">🧠 ${st.neuroscienceTip}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        <table>
          <tr>
            <th style="width: 30%;">Formative Assessment Check</th>
            <td>${plan.formativeAssessment}</td>
          </tr>
          <tr>
            <th>Homework / Extension Task</th>
            <td>${plan.homework}</td>
          </tr>
          <tr>
            <th>Teacher Notes & Accommodations</th>
            <td>${plan.teacherComments}</td>
          </tr>
        </table>
      </div>
    `;
  }

  const completeDocHtml = `
    <div class="header-box">
      <p style="font-size: 10pt; margin: 0; font-weight: bold;">REPUBLIC OF PANAMA • MINISTRY OF EDUCATION</p>
      <h1>COMPLETE ${totalLessonsCount}-PERIOD UNIT INSTRUCTIONAL PACKAGE</h1>
      <p style="color: #0284c7; font-weight: bold; margin-top: 2pt;">
        ${config.schoolName} • Grade: ${gradeLabel} • Teacher: ${config.teacherName} • ${config.weeklyHours} Periods/Week
      </p>
      <p style="font-size: 10pt; color: #475569;">
        Scenario: ${scenario.id} - ${scenario.nombre} | Unit Theme: "${themeName}"
      </p>
    </div>

    <h2>UNIT CURRICULAR SUMMARY</h2>
    <table>
      <tr><th>Functions</th><td>${scenario.funciones}</td></tr>
      <tr><th>Grammar</th><td>${scenario.gramatica}</td></tr>
      <tr><th>Vocabulary</th><td>${scenario.vocabulario}</td></tr>
      <tr><th>Phonics</th><td>${scenario.pronunciacion}</td></tr>
      <tr><th>Final Project</th><td>${scenario.proyecto}</td></tr>
    </table>

    ${lessonsHtml}
  `;

  const safeTitle = `MEDUCA_CompleteUnit_5Lessons_${scenario.id}_${themeName.replace(/[^a-zA-Z0-9]/g, "_")}`;
  exportToWordDoc(`Complete 5 Lessons - ${scenario.id}`, completeDocHtml, safeTitle);
}

// Export Lesson Plan #X as Word Document
export function exportSingleLessonToWord(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number,
  lessonNum: number
) {
  const themeName = scenario.temas[themeIndex];
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";
  const plan = generateLessonPlan(lessonNum, themeName, scenario);

  const bodyHtml = `
    <div class="header-box">
      <p style="font-size: 10pt; margin: 0; font-weight: bold;">REPUBLIC OF PANAMA • MINISTRY OF EDUCATION</p>
      <h1>DAILY LESSON PLAN #${lessonNum}: ${plan.focus.toUpperCase()}</h1>
      <p style="color: #0284c7; font-weight: bold; margin-top: 2pt;">
        ${config.schoolName} • ${gradeLabel} • Teacher: ${config.teacherName}
      </p>
      <p style="font-size: 10pt; color: #475569;">
        Scenario ${scenario.id}: ${scenario.nombre} | Theme: "${themeName}"
      </p>
    </div>

    <table>
      <tr>
        <th style="width: 25%;">Target Objective</th>
        <td>By the end of this 60-minute lesson, students will be able to: <strong>${plan.objetivo}</strong></td>
      </tr>
      <tr>
        <th>Key Vocabulary</th>
        <td>${scenario.vocabulario}</td>
      </tr>
      <tr>
        <th>Grammar Target</th>
        <td>${scenario.gramatica}</td>
      </tr>
    </table>

    <h2>SIX-STAGE INSTRUCTIONAL SEQUENCE (60 MINUTES)</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 8%;">#</th>
          <th style="width: 22%;">Stage & Duration</th>
          <th style="width: 42%;">Classroom Procedures</th>
          <th style="width: 28%;">Neuroscience Rationale</th>
        </tr>
      </thead>
      <tbody>
        ${plan.stages
          .map(
            (st, idx) => `
          <tr>
            <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
            <td><strong>${st.title}</strong><br><span style="color: #0284c7; font-size: 9pt;">${st.duration}</span></td>
            <td>${st.description}</td>
            <td style="font-size: 9pt; color: #334155; background-color: #f8fafc;">🧠 ${st.neuroscienceTip}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>

    <h2>EVALUATION & WRAP-UP</h2>
    <table>
      <tr>
        <th style="width: 30%;">Formative Check</th>
        <td>${plan.formativeAssessment}</td>
      </tr>
      <tr>
        <th>Homework Task</th>
        <td>${plan.homework}</td>
      </tr>
      <tr>
        <th>Teacher Remarks</th>
        <td>${plan.teacherComments}</td>
      </tr>
    </table>
  `;

  const safeTitle = `MEDUCA_Lesson${lessonNum}_${scenario.id}_${themeName.replace(/[^a-zA-Z0-9]/g, "_")}`;
  exportToWordDoc(`Lesson #${lessonNum} - ${scenario.id}`, bodyHtml, safeTitle);
}

// Export Gradebook / Evaluation Roster as CSV (Excel Compatible)
export function exportGradebookCsv(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = scenario.temas[themeIndex];
  const headers = [
    "No",
    "Student Name",
    "Vocabulary (1-5)",
    "Pronunciation (1-5)",
    "Grammar (1-5)",
    "Interaction (1-5)",
    "Total Points (20)",
    "Official MEDUCA Grade (1.0-5.0)",
    "Category / Level",
    "Teacher Remarks",
  ];

  const sampleStudents = [
    ["1", "Castillo, Sofia", "5", "5", "5", "5", "20", "5.0", "EXCELENTE", "Outstanding participation"],
    ["2", "González, Mateo", "4", "4", "5", "4", "17", "4.4", "BUENO", "Strong grammar usage"],
    ["3", "Martínez, Valeria", "4", "3", "4", "4", "15", "4.0", "BUENO", "Good role-play communication"],
    ["4", "Rodríguez, Lucas", "3", "3", "3", "3", "12", "3.4", "REGULAR", "Needs practice on phonemes"],
    ["5", "Sánchez, Camila", "5", "4", "5", "5", "19", "4.8", "EXCELENTE", "Fluent and confident"],
    ["6", "Vargas, Diego", "2", "3", "2", "3", "10", "3.0", "REGULAR", "Supported with flashcard aids"],
    ["7", "Morales, Andrea", "", "", "", "", "", "", "", ""],
    ["8", "Pineda, Javier", "", "", "", "", "", "", "", ""],
    ["9", "Torres, Isabella", "", "", "", "", "", "", "", ""],
    ["10", "Arosemena, Carlos", "", "", "", "", "", "", "", ""],
  ];

  const csvRows = [
    `"REPUBLIC OF PANAMA - MINISTRY OF EDUCATION"`,
    `"EFL ORAL PERFORMANCE & PROJECT GRADEBOOK - 1.0 to 5.0 MEDUCA SCALE"`,
    `"School: ${config.schoolName}","Region: ${config.region}","Grade: ${config.gradeLevel} Grade","Trimester: ${config.trimester}"`,
    `"Teacher: ${config.teacherName}","Scenario: ${scenario.id} - ${scenario.nombre}","Theme: ${themeName}"`,
    `""`,
    headers.map((h) => `"${h}"`).join(","),
    ...sampleStudents.map((row) => row.map((c) => `"${c}"`).join(",")),
  ];

  const csvContent = "\uFEFF" + csvRows.join("\r\n"); // UTF-8 BOM for Excel Spanish accents
  const filename = `MEDUCA_Gradebook_${scenario.id}_${config.gradeLevel}.csv`;
  downloadFile(csvContent, filename, "text/csv;charset=utf-8;");
}

// Export Plain Text File
export function exportTextPlan(
  config: PlannerConfig,
  scenario: Scenario,
  themeIndex: number
) {
  const themeName = scenario.temas[themeIndex];
  const gradeLabel = config.gradeLevel === "6th" ? "6th Grade (A2.1)" : "5th Grade (A1.3)";

  let text = `==================================================================\n`;
  text += `REPUBLIC OF PANAMA • MINISTRY OF EDUCATION (MEDUCA)\n`;
  text += `ENGLISH LANGUAGE CURRICULUM PLANNING DOCUMENT\n`;
  text += `==================================================================\n\n`;
  text += `SCHOOL: ${config.schoolName}\n`;
  text += `TEACHER: ${config.teacherName}\n`;
  text += `REGION: ${config.region}\n`;
  text += `GRADE: ${gradeLabel} | CEFR: ${config.gradeLevel === "6th" ? "A2.1" : "A1.3"}\n`;
  text += `PERIOD: ${config.trimester} (${config.weeks}, ${config.year}) | PERIODS: ${config.weeklyHours} Periods/Week\n\n`;
  text += `SCENARIO ${scenario.id}: ${scenario.nombre}\n`;
  text += `THEME: ${themeName}\n`;
  text += `------------------------------------------------------------------\n`;
  text += `FUNCTIONS: ${scenario.funciones}\n`;
  text += `GRAMMAR: ${scenario.gramatica}\n`;
  text += `VOCABULARY: ${scenario.vocabulario}\n`;
  text += `PRONUNCIATION: ${scenario.pronunciacion}\n`;
  text += `INTEGRATED PROJECT: ${scenario.proyecto}\n\n`;
  text += `==================================================================\n`;
  text += `5-LESSON INSTRUCTIONAL SEQUENCE (60 MINUTES EACH)\n`;
  text += `==================================================================\n\n`;

  for (let num = 1; num <= 5; num++) {
    const plan = generateLessonPlan(num, themeName, scenario);
    text += `LESSON #${num}: ${plan.focus.toUpperCase()}\n`;
    text += `Objective: By the end of this lesson, students will be able to ${plan.objetivo}\n\n`;
    text += `Stages:\n`;
    plan.stages.forEach((st, i) => {
      text += `  Stage ${i + 1} (${st.duration}) - ${st.title}:\n`;
      text += `    Description: ${st.description}\n`;
      text += `    Neuroscience Insight: ${st.neuroscienceTip}\n\n`;
    });
    text += `  Formative Assessment: ${plan.formativeAssessment}\n`;
    text += `  Homework: ${plan.homework}\n`;
    text += `  Teacher Notes: ${plan.teacherComments}\n`;
    text += `------------------------------------------------------------------\n\n`;
  }

  const filename = `MEDUCA_Plan_${scenario.id}_${themeName.replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
  downloadFile(text, filename, "text/plain;charset=utf-8;");
}
