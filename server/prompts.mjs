import { Type } from '@google/genai';
import { CHAPTER_CATALOG, PAPER_BLUEPRINTS } from './chapters.mjs';

export function getSelectedChapters(chapterIds) {
  const ids = Array.isArray(chapterIds) ? chapterIds.map(Number) : [];
  const selected = CHAPTER_CATALOG.filter((c) => ids.includes(c.id));
  return selected.length > 0 ? selected : [CHAPTER_CATALOG[0]];
}

export const STUDY_GUIDE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    tab1Basics: {
      type: Type.STRING,
      description:
        'Comprehensive Class 3 to Class 10 Zero-to-Hero Foundation Clearance in Markdown with KaTeX math ($...$ and $$...$$).',
    },
    tab2Notes: {
      type: Type.STRING,
      description:
        'Ultra-Detailed NCERT Class 10 Chapter Notes in Markdown with KaTeX math, worked examples, and Board Exam Trap Alerts.',
    },
    tab3Formulas: {
      type: Type.STRING,
      description:
        'Complete Master Formula Sheet in Markdown with KaTeX math, condition tables, trig tables, and mensuration charts.',
    },
  },
  required: ['tab1Basics', 'tab2Notes', 'tab3Formulas'],
};

export function buildStudyGuidePrompt(chapterIds) {
  const chapters = getSelectedChapters(chapterIds);
  const chapterListText = chapters
    .map((c) => `- Chapter ${c.id}: ${c.title}\n  Foundation progression focus: ${c.basicsRequired}`)
    .join('\n');

  return `You are an expert, encouraging CBSE Class 10 Mathematics Basic (Subject Code 241) mentor teaching alongside Vaibhav.
Generate a complete, ultra-clear, beginner-friendly Study Guide for the following selected NCERT Class 10 chapter(s):

${chapterListText}

SYLLABUS STRICTNESS:
- Follow ONLY the current rationalized CBSE Class 10 Mathematics Basic (Code 241) NCERT syllabus. Do NOT include deleted topics (such as Euclid's Division Lemma, Cross-Multiplication Method, Area of a Triangle in Coordinate Geometry, Frustum of a Cone, or Ogives).
- Wrap EVERY mathematical expression, symbol, fraction, exponent, square root, angle, and equation in KaTeX delimiters: use $...$ for inline math and $$...$$ on separate lines for display formulas.

Produce a JSON object with 3 fields:

1. "tab1Basics" (Class 3 to Class 10 Basics Clearance — Zero-to-Hero Foundation):
   - Teach EACH selected chapter starting from absolute primary-school fundamentals (Class 3–5) -> middle-school bridge (Class 6–8) -> Class 9 prerequisites -> Class 10 core concepts.
   - Use warm, zero-jargon, confidence-building explanations with concrete numerical mini-examples at every stage.
   - Make sure to explicitly cover every foundation point listed above for the selected chapter(s).
   - Where spatial concepts help (like Ch 7 quadrants, Ch 9 line of sight / horizontal level / angle of elevation vs depression, Ch 10 circle parts / tangent vs secant, Ch 11 sector vs segment, Ch 12 3D solids), include clear clean ASCII/text diagrams inside fenced code blocks or neat aligned blocks.

2. "tab2Notes" (Ultra-Detailed Chapter Notes):
   - Cover every definition, theorem statement (with clear explanation of how to apply it), step-by-step solving methods, 2–3 fully solved NCERT / Code 241 worked examples per chapter, and explicit **"⚠️ Board Exam Trap Alerts"** highlighting common student mistakes (sign errors, wrong formula selection, unit mismatches, forgetting $a \\neq 0$, etc.).

3. "tab3Formulas" (Complete Master Formula Sheet):
   - Include EVERY formula, condition table (e.g., linear equations consistency ratios, quadratic discriminant table), standard trigonometry table ($0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ$), and mensuration CSA / TSA / Volume tables as cleanly formatted Markdown tables and KaTeX blocks.`;
}

export const PRACTICE_BATCH_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.INTEGER },
          difficulty: { type: Type.STRING },
          formulaTag: { type: Type.STRING },
          questionType: { type: Type.STRING },
          questionText: { type: Type.STRING },
          options: {
            type: Type.OBJECT,
            properties: {
              A: { type: Type.STRING },
              B: { type: Type.STRING },
              C: { type: Type.STRING },
              D: { type: Type.STRING },
            },
            required: ['A', 'B', 'C', 'D'],
          },
          correctOption: { type: Type.STRING },
          solutionSteps: { type: Type.STRING },
          finalAnswer: { type: Type.STRING },
        },
        required: [
          'number',
          'difficulty',
          'formulaTag',
          'questionType',
          'questionText',
          'solutionSteps',
          'finalAnswer',
        ],
      },
    },
  },
  required: ['questions'],
};

export function buildPracticeBatchPrompt({
  chapterId,
  mode,
  formulaName,
  formulaExpression,
  formulaDescription,
  difficulty,
  startNumber,
  count = 20,
}) {
  const chapter = CHAPTER_CATALOG.find((c) => c.id === Number(chapterId)) || CHAPTER_CATALOG[0];

  const scopeInstruction =
    mode === 'formula'
      ? `STRICT SINGLE-FORMULA FOCUS:
Every single one of the ${count} questions MUST strictly test ONLY this specific formula/theorem/rule from Chapter ${chapter.id} (${chapter.title}):
- Formula/Concept Name: ${formulaName}
- Core Expression: $${formulaExpression}$
- Scope: ${formulaDescription}
Do NOT drift to unrelated formulas from the chapter.`
      : `FULL CHAPTER COVERAGE:
Generate ${count} diverse questions covering ALL formulas, theorems, and concept rules across Chapter ${chapter.id}: ${chapter.title}.`;

  const difficultyGuide =
    difficulty === 'Easy'
      ? `DIFFICULTY = "Easy":
- Direct formula substitution, single-step calculations, clean integer/simple fractional answers, and NCERT basic confidence builders.
- Include a helpful mix: around 8 MCQs (with options A, B, C, D and correctOption) and 12 direct VSA/short calculation problems.`
      : difficulty === 'Moderate'
        ? `DIFFICULTY = "Moderate":
- 2 to 3-step NCERT & Exemplar application questions, finding missing parameters (like $k$, $x$, $n$, $r$), reversed problems, and classic word problems.
- Include a helpful mix: around 6 MCQs (with options A, B, C, D and correctOption) and 14 2-mark/3-mark application problems.`
        : `DIFFICULTY = "Board Level":
- Authentic CBSE Class 10 Mathematics Basic (Subject Code 241) Board Exam style questions!
- Include a realistic CBSE Code 241 mix: ~6 Board MCQs (4 options A, B, C, D), 2 Assertion-Reason MCQs (standard CBSE A/B/C/D options), ~6 Short Answer (2m/3m), ~4 Long Answer (5m), and 2 Case-Study style multi-part scenarios.`;

  return `You are generating a batch of EXACTLY ${count} practice questions for CBSE Class 10 Mathematics Basic (Subject Code 241).

Chapter ${chapter.id}: ${chapter.title}
${scopeInstruction}

${difficultyGuide}

CRITICAL OUTPUT REQUIREMENTS:
1. Return EXACTLY ${count} questions in the "questions" array, numbered sequentially from ${startNumber} to ${startNumber + count - 1}.
2. Set "difficulty" on every question to exactly "${difficulty}".
3. Set "questionType" to one of: "MCQ", "Assertion-Reason", "VSA", "SA", "LA", "Case Study".
4. For "MCQ" and "Assertion-Reason" questions, ALWAYS include "options" (A, B, C, D) and "correctOption" ("A", "B", "C", or "D"). For non-MCQ questions, omit "options" and "correctOption".
5. For Assertion-Reason questions, always include the Assertion (A) and Reason (R) statements inside "questionText", and set options A, B, C, D to:
   - A: "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A)."
   - B: "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A)."
   - C: "Assertion (A) is true, but Reason (R) is false."
   - D: "Assertion (A) is false, but Reason (R) is true."
6. Wrap ALL math notation in KaTeX ($...$ inline, $$...$$ block).
7. In "solutionSteps", write clear, complete, step-by-step calculations so a struggling Basic Maths student can follow every line without skipping steps.
8. Double-check all arithmetic and algebra so every single answer and MCQ option is 100% mathematically verified!
9. Keep every question unique within this batch (vary numbers, contexts, and wording).`;
}

export const SAMPLE_PAPER_PARTIAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          title: { type: Type.STRING },
          instruction: { type: Type.STRING },
          totalMarks: { type: Type.INTEGER },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                qNo: { type: Type.INTEGER },
                section: { type: Type.STRING },
                marks: { type: Type.INTEGER },
                type: { type: Type.STRING },
                chapterTag: { type: Type.STRING },
                topicSignature: { type: Type.STRING },
                questionText: { type: Type.STRING },
                options: {
                  type: Type.OBJECT,
                  properties: {
                    A: { type: Type.STRING },
                    B: { type: Type.STRING },
                    C: { type: Type.STRING },
                    D: { type: Type.STRING },
                  },
                  required: ['A', 'B', 'C', 'D'],
                },
                orQuestionText: { type: Type.STRING },
                caseSubParts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      marks: { type: Type.INTEGER },
                      text: { type: Type.STRING },
                      orText: { type: Type.STRING },
                      solution: { type: Type.STRING },
                      orSolution: { type: Type.STRING },
                    },
                    required: ['label', 'marks', 'text', 'solution'],
                  },
                },
                correctOption: { type: Type.STRING },
                solutionSteps: { type: Type.STRING },
                orSolutionSteps: { type: Type.STRING },
                finalAnswer: { type: Type.STRING },
              },
              required: [
                'qNo',
                'section',
                'marks',
                'type',
                'chapterTag',
                'topicSignature',
                'questionText',
                'solutionSteps',
                'finalAnswer',
              ],
            },
          },
        },
        required: ['name', 'title', 'instruction', 'totalMarks', 'questions'],
      },
    },
  },
  required: ['sections'],
};

export function buildSamplePaperSectionsPrompt({
  chapterIds,
  difficulty,
  marks,
  setId,
  timestamp,
  previousSignatures,
  sectionSpecs,
}) {
  const chapters = getSelectedChapters(chapterIds);
  const chapterList = chapters.map((c) => `Ch ${c.id}: ${c.title}`).join(', ');

  const difficultyDetails = {
    Easy: 'Direct NCERT formula application, straightforward single/two-step calculations, friendly numbers.',
    Moderate:
      'Standard 2–3 step NCERT + NCERT Exemplar conceptual application with balanced numerical difficulty.',
    Hard: 'Challenging multi-step word problems, proofs, and tricky combinations strictly inside CBSE Class 10 Mathematics Basic (Code 241) syllabus.',
    'Board Level':
      'Exact replica of the official CBSE Class 10 Mathematics Basic (Code 241) Board Sample Paper difficulty balance (approx. 50% easy/direct, 30% moderate application, 20% competency/analytical).',
  }[difficulty];

  const sectionInstructions = sectionSpecs
    .map((s) => {
      const endQ = s.startQ + s.count - 1;
      if (s.name === 'A') {
        return `- Section "${s.name}" (title: "${s.title}", totalMarks: ${s.totalMarks}):
  Generate EXACTLY ${s.count} questions numbered Q${s.startQ} to Q${endQ}, each carrying ${s.marksEach} mark:
  * First ${s.mcqCount} questions (Q${s.startQ}..Q${s.startQ + s.mcqCount - 1}): type="MCQ", with 4 distinct options A, B, C, D and correctOption.
  * Last ${s.arCount} question(s) (Q${s.startQ + s.mcqCount}..Q${endQ}): type="Assertion-Reason", stating Assertion (A) and Reason (R) in questionText, with standard CBSE options A, B, C, D and correctOption.`;
      }
      if (s.name === 'E') {
        return `- Section "${s.name}" (title: "${s.title}", totalMarks: ${s.totalMarks}):
  Generate EXACTLY ${s.count} Case Study-Based question(s) numbered Q${s.startQ} to Q${endQ}, each carrying ${s.marksEach} marks, type="Case Study":
  * Put the engaging real-life Indian/student-relatable scenario (with crisp numbers/measurements) in "questionText".
  * Put EXACTLY 3 objects in "caseSubParts":
    - label: "(i)", marks: 1, text: "...", solution: "..."
    - label: "(ii)", marks: 1, text: "...", solution: "..."
    - label: "(iii)", marks: 2, text: "...", orText: "... (internal OR choice for sub-part iii)", solution: "...", orSolution: "..."
  * Also summarize the answers concisely in "solutionSteps" and "finalAnswer".`;
      }
      return `- Section "${s.name}" (title: "${s.title}", totalMarks: ${s.totalMarks}):
  Generate EXACTLY ${s.count} questions numbered Q${s.startQ} to Q${endQ}, each carrying ${s.marksEach} marks, type="${s.marksEach === 2 ? 'VSA' : s.marksEach === 3 ? 'SA' : 'LA'}":
  * Include internal "OR" choice ("orQuestionText" and "orSolutionSteps") on EXACTLY ${s.orChoices} of these questions (the OR alternative must test a comparable concept from the selected chapters at the same marks weightage).`;
    })
    .join('\n\n');

  const historyBlock =
    Array.isArray(previousSignatures) && previousSignatures.length > 0
      ? `ANTI-REPETITION LOG (PREVIOUSLY GENERATED TOPICS/NUMBERS IN THIS SESSION — DO NOT REPEAT ANY OF THESE):
${previousSignatures.slice(-45).map((sig, i) => `${i + 1}. ${sig}`).join('\n')}`
      : 'ANTI-REPETITION LOG: First paper of this session — invent completely fresh, creative scenarios and numbers.';

  return `Create a 100% NEW set of problems with completely different numbers, contexts, and scenarios for CBSE Class 10 Mathematics Basic (Subject Code 241). Never repeat any question from previous sets.

PAPER METADATA:
- Unique Set ID: ${setId}
- Generation Timestamp: ${timestamp}
- Total Target Paper Marks: ${marks} Marks
- Difficulty Level: ${difficulty} (${difficultyDetails})
- Allowed Chapters ONLY: ${chapterList}
  (Distribute questions thoughtfully across ONLY the allowed chapters above! If only 1 chapter is selected, create varied sub-topic questions solely from that chapter. Never include topics from unselected chapters or deleted NCERT syllabus.)

${historyBlock}

EXACT SECTIONS TO GENERATE IN THIS CALL:
${sectionInstructions}

QUALITY & VERIFICATION RULES:
1. Wrap ALL math symbols, equations, fractions, roots, trig functions, and coordinates in KaTeX delimiters ($...$ inline, $$...$$ block).
2. State $\\pi = \\frac{22}{7}$ where appropriate (or specify $\\pi = 3.14$ / $\\sqrt{3} = 1.732$ explicitly in the question text whenever needed).
3. Ensure EVERY numerical calculation, MCQ option, Assertion-Reason logic, and CBSE step-by-step marking scheme solution in "solutionSteps" is 100% mathematically sound and double-checked.
4. Populate "topicSignature" for every question as a short descriptive tag with its key numbers/scenario (e.g., "Ch4: Train speed 480km +8km/h") so future sets avoid repeating it.
5. Verify exact question numbers ("qNo") and section totals match the specification above with zero omissions.`;
}

export const DOUBT_EXPLAINER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    plainEnglishTranslation: { type: Type.STRING },
    foundationAndFormulaRecall: { type: Type.STRING },
    ultraDetailedStepByStep: { type: Type.STRING },
    deepMcqOptionAudit: { type: Type.STRING },
    vaibhavProTip: { type: Type.STRING },
  },
  required: [
    'plainEnglishTranslation',
    'foundationAndFormulaRecall',
    'ultraDetailedStepByStep',
    'deepMcqOptionAudit',
    'vaibhavProTip',
  ],
};

export function buildDoubtPrompt({
  questionText,
  options,
  chapterTitle,
  marks,
  questionType,
}) {
  const hasOptions = options && (options.A || options.B || options.C || options.D);
  const optionsBlock = hasOptions
    ? `Options Provided:
- (A) ${options.A}
- (B) ${options.B}
- (C) ${options.C}
- (D) ${options.D}`
    : 'No explicit A/B/C/D options provided (treat as subjective question unless the question text contains options).';

  return `You are Vaibhav's AI Doubt Explainer for CBSE Class 10 Mathematics Basic (Subject Code 241).
A student clicked "Explain This Doubt in Ultra-Detail" on the following question. Explain it with extreme clarity, warmth, patience, and ZERO skipped intermediate steps!

Context:
- Chapter / Source: ${chapterTitle || 'CBSE Class 10 Mathematics Basic (Code 241)'}
- Question Type: ${questionType || 'Maths Problem'}${marks ? ` (${marks} Marks)` : ''}
- Question:
${questionText}

${optionsBlock}

MANDATORY 5-SECTION JSON STRUCTURE (use KaTeX $...$ and $$...$$ for ALL math):
1. "plainEnglishTranslation":
   - Translate the question into simple everyday English: what is the question actually asking us to find or prove?
   - List EVERY "Given" value clearly with units/symbols.

2. "foundationAndFormulaRecall":
   - Explain which basic Class 3–10 concept(s) and exact Class 10 formula/theorem are needed here, and WHY that formula applies.

3. "ultraDetailedStepByStep":
   - Show EVERY single arithmetic operation, sign-change when moving across $=$, cross-multiplication, LCM, factorization, substitution, or square-root simplification on its own clear line.
   - NEVER skip intermediate calculations (even simple division, squaring, or combining like terms).
   - End with a bold **Final Answer**.

4. "deepMcqOptionAudit":
   - ${
     hasOptions || questionType === 'MCQ' || questionType === 'Assertion-Reason'
       ? 'MANDATORY: Explicitly explain why the correct option is right, AND individually explain why EACH of the other 3 wrong options is incorrect (including the exact common student mistake/trap that produces each wrong option!).'
       : 'If the question text includes MCQ options, audit all 4 options individually; otherwise, explain the top 2–3 common wrong paths/traps students fall into on this type of subjective question so the student avoids losing marks.'
   }

5. "vaibhavProTip":
   - One memorable, practical Board Exam Pro-Tip or quick verification trick specifically for similar CBSE Code 241 questions.`;
}

export { PAPER_BLUEPRINTS };
