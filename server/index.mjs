import express from 'express';
import compression from 'compression';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import {
  CHAPTER_CATALOG,
  PAPER_BLUEPRINTS,
} from './chapters.mjs';
import {
  STUDY_GUIDE_SCHEMA,
  PRACTICE_BATCH_SCHEMA,
  SAMPLE_PAPER_PARTIAL_SCHEMA,
  DOUBT_EXPLAINER_SCHEMA,
  getSelectedChapters,
  buildStudyGuidePrompt,
  buildPracticeBatchPrompt,
  buildSamplePaperSectionsPrompt,
  buildDoubtPrompt,
} from './prompts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PRIMARY_MODEL = 'gemini-2.5-flash';
const MODEL_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-latest',
];
const unavailableModels = new Set();
let activeModel = PRIMARY_MODEL;
const PORT = Number(process.env.PORT || 3001);

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error(
      'Server configuration error: GEMINI_API_KEY environment variable is not set.'
    );
  }
  return new GoogleGenAI({ apiKey: apiKey.trim() });
}

function parseJsonSafely(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from Gemini.');
  }
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences if present
    const stripped = trimmed
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(stripped);
    } catch {
      const firstBrace = stripped.indexOf('{');
      const lastBrace = stripped.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        return JSON.parse(stripped.slice(firstBrace, lastBrace + 1));
      }
      throw new Error('Failed to parse structured JSON response from Gemini.');
    }
  }
}

async function generateStructuredJson({
  prompt,
  schema,
  temperature = 0.5,
  topP = 0.95,
  maxOutputTokens = 32768,
  thinkingBudget = 1024,
}) {
  const ai = getGeminiClient();
  let lastError;

  const orderedCandidates = [
    activeModel,
    ...MODEL_CANDIDATES.filter((m) => m !== activeModel),
  ].filter((m) => !unavailableModels.has(m));

  for (const modelName of orderedCandidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: schema,
            temperature,
            topP,
            maxOutputTokens,
            thinkingConfig: { thinkingBudget },
          },
        });
        activeModel = modelName;
        return parseJsonSafely(response.text);
      } catch (err) {
        lastError = err;
        const msg = String(err?.message || err);
        const status = err?.status;
        if (status === 404 || msg.includes('NOT_FOUND') || msg.includes('no longer available')) {
          console.warn(`Model ${modelName} unavailable (404), marking skipped and trying next model...`);
          unavailableModels.add(modelName);
          break;
        }
        const retryable =
          status === 429 ||
          status === 503 ||
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('parse');
        if (!retryable) {
          throw err;
        }
        if (attempt === 2) {
          console.warn(`Model ${modelName} transient error (${status || msg.slice(0, 80)}), falling back to next model...`);
          break;
        }
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
  }
  throw lastError;
}

const app = express();
app.use(compression());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    model: activeModel,
    configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
  });
});

app.post('/api/study-guide', async (req, res) => {
  try {
    const { chapterIds } = req.body || {};
    const chapters = getSelectedChapters(chapterIds);
    const normalizedIds = chapters.map((c) => c.id).sort((a, b) => a - b);
    const prompt = buildStudyGuidePrompt(normalizedIds);

    const data = await generateStructuredJson({
      prompt,
      schema: STUDY_GUIDE_SCHEMA,
      temperature: 0.45,
      maxOutputTokens: 28000,
      thinkingBudget: 1024,
    });

    const title =
      chapters.length === 1
        ? `Chapter ${chapters[0].id}: ${chapters[0].title}`
        : chapters.length === 14
          ? 'All 14 Chapters (Complete Class 10 Maths Basic Syllabus)'
          : `Combined (${chapters.map((c) => `Ch ${c.id}`).join(', ')})`;

    res.json({
      key: `ch-${normalizedIds.join(',')}`,
      chapterIds: normalizedIds,
      title,
      generatedAt: new Date().toISOString(),
      tab1Basics: data.tab1Basics || '',
      tab2Notes: data.tab2Notes || '',
      tab3Formulas: data.tab3Formulas || '',
    });
  } catch (err) {
    console.error('Error in /api/study-guide:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate study guide.' });
  }
});

app.post('/api/practice-batch', async (req, res) => {
  try {
    const {
      chapterId,
      mode = 'chapter',
      formulaId,
      formulaName,
      formulaExpression,
      formulaDescription,
      difficulty = 'Easy',
      startNumber = 1,
    } = req.body || {};

    const chId = Number(chapterId) || 1;
    const targetCount = 20;

    const prompt = buildPracticeBatchPrompt({
      chapterId: chId,
      mode,
      formulaName,
      formulaExpression,
      formulaDescription,
      difficulty,
      startNumber,
      count: targetCount,
    });

    const data = await generateStructuredJson({
      prompt,
      schema: PRACTICE_BATCH_SCHEMA,
      temperature: 0.7,
      maxOutputTokens: 28000,
      thinkingBudget: 1024,
    });

    let rawQuestions = Array.isArray(data.questions) ? data.questions : [];

    // Ensure exact 20 questions if Gemini returned slightly fewer
    if (rawQuestions.length < targetCount) {
      const missing = targetCount - rawQuestions.length;
      const topUpPrompt = buildPracticeBatchPrompt({
        chapterId: chId,
        mode,
        formulaName,
        formulaExpression,
        formulaDescription,
        difficulty,
        startNumber: startNumber + rawQuestions.length,
        count: missing,
      });
      const topUp = await generateStructuredJson({
        prompt: topUpPrompt,
        schema: PRACTICE_BATCH_SCHEMA,
        temperature: 0.8,
        maxOutputTokens: 12000,
        thinkingBudget: 512,
      });
      if (Array.isArray(topUp.questions)) {
        rawQuestions = rawQuestions.concat(topUp.questions);
      }
    }

    const normalized = rawQuestions.slice(0, targetCount).map((q, idx) => {
      const num = startNumber + idx;
      const isMcq = q.questionType === 'MCQ' || q.questionType === 'Assertion-Reason';
      return {
        id: `q-${num}`,
        number: num,
        difficulty,
        formulaTag: q.formulaTag || formulaName || `Chapter ${chId}`,
        questionType: q.questionType || 'SA',
        questionText: q.questionText || '',
        ...(isMcq && q.options ? { options: q.options } : {}),
        ...(isMcq && q.correctOption ? { correctOption: q.correctOption } : {}),
        solutionSteps: q.solutionSteps || '',
        finalAnswer: q.finalAnswer || '',
      };
    });

    res.json({
      chapterId: chId,
      mode,
      formulaId: formulaId || null,
      difficulty,
      questions: normalized,
    });
  } catch (err) {
    console.error('Error in /api/practice-batch:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate practice batch.' });
  }
});

app.post('/api/sample-paper', async (req, res) => {
  try {
    const {
      chapterIds,
      difficulty = 'Board Level',
      marks = 80,
      setId,
      previousSignatures = [],
    } = req.body || {};

    const validMarks = [20, 40, 60, 80].includes(Number(marks)) ? Number(marks) : 80;
    const blueprint = PAPER_BLUEPRINTS[validMarks];
    const chapters = getSelectedChapters(chapterIds);
    const normalizedIds = chapters.map((c) => c.id);
    const uniqueSetId =
      setId || `SET-241-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = new Date().toISOString();

    let combinedSections = [];

    if (validMarks >= 60) {
      // Split into 2 parallel calls so 29-question & 38-question papers build rapidly with zero truncation
      const part1Specs = blueprint.sections.slice(0, 2); // A, B
      const part2Specs = blueprint.sections.slice(2); // C, D, E

      const [res1, res2] = await Promise.all([
        generateStructuredJson({
          prompt: buildSamplePaperSectionsPrompt({
            chapterIds: normalizedIds,
            difficulty,
            marks: validMarks,
            setId: uniqueSetId,
            timestamp,
            previousSignatures,
            sectionSpecs: part1Specs,
          }),
          schema: SAMPLE_PAPER_PARTIAL_SCHEMA,
          temperature: 0.95,
          topP: 0.95,
          maxOutputTokens: 32768,
          thinkingBudget: 1024,
        }),
        generateStructuredJson({
          prompt: buildSamplePaperSectionsPrompt({
            chapterIds: normalizedIds,
            difficulty,
            marks: validMarks,
            setId: uniqueSetId,
            timestamp,
            previousSignatures,
            sectionSpecs: part2Specs,
          }),
          schema: SAMPLE_PAPER_PARTIAL_SCHEMA,
          temperature: 0.95,
          topP: 0.95,
          maxOutputTokens: 32768,
          thinkingBudget: 1024,
        }),
      ]);

      combinedSections = [
        ...(Array.isArray(res1.sections) ? res1.sections : []),
        ...(Array.isArray(res2.sections) ? res2.sections : []),
      ];
    } else {
      const result = await generateStructuredJson({
        prompt: buildSamplePaperSectionsPrompt({
          chapterIds: normalizedIds,
          difficulty,
          marks: validMarks,
          setId: uniqueSetId,
          timestamp,
          previousSignatures,
          sectionSpecs: blueprint.sections,
        }),
        schema: SAMPLE_PAPER_PARTIAL_SCHEMA,
        temperature: 0.95,
        topP: 0.95,
        maxOutputTokens: 32768,
        thinkingBudget: 1024,
      });
      combinedSections = Array.isArray(result.sections) ? result.sections : [];
    }

    // Align and normalize sections with exact blueprint metadata & question numbering
    let runningQNo = 1;
    const finalSections = blueprint.sections.map((spec, sIdx) => {
      const matched =
        combinedSections.find((s) => s.name === spec.name) ||
        combinedSections[sIdx] ||
        { questions: [] };
      const rawQs = Array.isArray(matched.questions) ? matched.questions : [];
      const normalizedQs = rawQs.slice(0, spec.count).map((q, qIdx) => {
        const assignedNo = spec.startQ + qIdx;
        runningQNo = Math.max(runningQNo, assignedNo + 1);
        return {
          ...q,
          qNo: assignedNo,
          section: spec.name,
          marks: spec.marksEach,
        };
      });

      return {
        name: spec.name,
        title: spec.title,
        instruction: spec.instruction,
        totalMarks: spec.totalMarks,
        questions: normalizedQs,
      };
    });

    const generalInstructions = [
      'This Question Paper is strictly designed for CBSE Class X Mathematics Basic (Subject Code 241).',
      'All questions are compulsory. However, internal choices have been provided in selected questions.',
      'Use $\\pi = \\frac{22}{7}$ wherever required unless stated otherwise in a specific question.',
      'Calculators and electronic gadgets are strictly not permitted.',
      'Draw neat, labelled rough figures wherever necessary to support your solution steps.',
    ];

    res.json({
      setId: uniqueSetId,
      createdAt: timestamp,
      chapterIds: normalizedIds,
      chapterNames: chapters.map((c) => `Ch ${c.id}: ${c.title}`),
      difficulty,
      maxMarks: validMarks,
      timeAllowedMinutes: blueprint.timeAllowedMinutes,
      generalInstructions,
      sections: finalSections,
    });
  } catch (err) {
    console.error('Error in /api/sample-paper:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate sample paper.' });
  }
});

app.post('/api/explain-doubt', async (req, res) => {
  try {
    const { questionText, options, chapterTitle, marks, questionType } = req.body || {};
    if (!questionText || !String(questionText).trim()) {
      return res.status(400).json({ error: 'Question text is required.' });
    }

    const prompt = buildDoubtPrompt({
      questionText,
      options,
      chapterTitle,
      marks,
      questionType,
    });

    const data = await generateStructuredJson({
      prompt,
      schema: DOUBT_EXPLAINER_SCHEMA,
      temperature: 0.4,
      maxOutputTokens: 16384,
      thinkingBudget: 1024,
    });

    res.json({
      plainEnglishTranslation: data.plainEnglishTranslation || '',
      foundationAndFormulaRecall: data.foundationAndFormulaRecall || '',
      ultraDetailedStepByStep: data.ultraDetailedStepByStep || '',
      deepMcqOptionAudit: data.deepMcqOptionAudit || '',
      vaibhavProTip: data.vaibhavProTip || '',
    });
  } catch (err) {
    console.error('Error in /api/explain-doubt:', err);
    res.status(500).json({ error: err?.message || 'Failed to explain doubt.' });
  }
});

app.get('/api/chapters', (_req, res) => {
  res.json(CHAPTER_CATALOG);
});

// Serve production Vite build if present (dotfiles: 'allow' required because workspace sits inside .gemini)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { dotfiles: 'allow' }));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile('index.html', { root: DIST_DIR, dotfiles: 'allow' });
  });
}

app.listen(PORT, () => {
  console.log(`Future Board Legend (CBSE Class 10 Basic Maths Code 241) Server running on http://localhost:${PORT}`);
  console.log(
    `Gemini API key configured: ${Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim())}`
  );
});
