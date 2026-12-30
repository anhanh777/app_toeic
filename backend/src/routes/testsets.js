'use strict';

// Bo de thi (test sets): xem danh sach/chi tiet (can dang nhap) + CRUD/import (admin).

const express = require('express');
const db = require('../db');
const { validateCloudinaryUrl } = require('./media');
const { authMiddleware, requireAdmin } = require('../auth');

const router = express.Router();

// Chuan 1 de TOEIC 200 cau (ke hoach muc 3.3).
const STANDARD = { 1: 6, 2: 25, 3: 39, 4: 30, 5: 30, 6: 16, 7: 54 };
// Chuan 1 de IELTS full 80 cau: Listening 4 Section x 10, Reading 3 Passage.
const IELTS_STANDARD = { 1: 10, 2: 10, 3: 10, 4: 10, 5: 13, 6: 13, 7: 14 };
const PARTS = [1, 2, 3, 4, 5, 6, 7];

/** So cau theo Part cua 1 bo de. IELTS dem theo SO CAU TREN DE THAT
 * (paper span: 1 row list_selection gop chiem 2–3 cau) vi chuan
 * IELTS_STANDARD va moi noi hien thi deu noi theo so cau tren de that;
 * TOEIC dem so row nhu cu (TOEIC khong co cau gop). */
function partsWithCounts(testSetId, exam) {
  const counts = exam === 'ielts'
    ? db.paperSpanCountsByTestSet(testSetId)
    : db.countByPartForTestSet(testSetId);
  const byPart = new Map(counts.map((c) => [c.part, c.count]));
  return PARTS.map((part) => ({ part, count: byPart.get(part) || 0 }));
}

function typesWithCounts(testSetId) {
  return db.countByTypeForTestSet(testSetId);
}

function missingParts(parts, exam) {
  // IELTS: Reading chia 13/13/14 la pho bien nhat nhung KHONG phai duy nhat
  // (vd Cam 6 Test 03 chia that 13/14/13 — P2 14 cau, P3 13 cau). De du
  // 80 cau tren de that la de du, khong bao thieu theo chuan tung part nua.
  // De thieu (< 80) thi van so theo chuan tung part nhu cu de chi ro
  // part nao thieu.
  if (exam === 'ielts' && parts.reduce((s, p) => s + p.count, 0) >= 80) return [];
  const standard = exam === 'ielts' ? IELTS_STANDARD : STANDARD;
  return parts
    .map((p) => ({ part: p.part, missing: Math.max(0, standard[p.part] - p.count) }))
    .filter((m) => m.missing > 0);
}

function progressFor(user, testSet) {
  if (!user) return null;
  const byPartRows = db.getUserProgressByTestSet(user.id, testSet.id);
  const byPartMap = new Map(byPartRows.map((r) => [r.part, r]));
  const practiceStats = db.getPracticeStatsByTestSet(user.id, testSet.id);
  const practiceMap = new Map(practiceStats.byPart.map((r) => [r.part, r]));
  // Tien do dem theo ROW (answered = so row cau hoi da tra loi) nen mau so
  // cung phai la so row — lay tu countByPartForTestSet. Chi them truong
  // `total` cho de IELTS (de TOEIC: parts van la so row nen frontend dung
  // parts lam mau so nhu cu, response TOEIC giu nguyen byte-for-byte).
  const rowTotals = testSet.exam === 'ielts'
    ? new Map(db.countByPartForTestSet(testSet.id).map((c) => [c.part, c.count]))
    : null;
  const byPart = PARTS.map((part) => {
    const practice = practiceMap.get(part);
    return {
      part,
      answered: byPartMap.get(part)?.answered || 0,
      correct: byPartMap.get(part)?.correct || 0,
      ...(rowTotals ? { total: rowTotals.get(part) || 0 } : {}),
      practice: practice ? {
        completedRuns: practice.completedRuns,
        latestCorrect: practice.latestCorrect,
        latestTotal: practice.latestTotal,
        latestCompletedAt: practice.latestCompletedAt,
        bestPercent: practice.bestPercent,
        inProgressAnswered: practice.inProgressAnswered,
      } : {
        completedRuns: 0,
        latestCorrect: null,
        latestTotal: null,
        latestCompletedAt: null,
        bestPercent: null,
        inProgressAnswered: 0,
      },
    };
  });
  const answered = byPart.reduce((s, p) => s + p.answered, 0);
  const correct = byPart.reduce((s, p) => s + p.correct, 0);
  // total = so row luu san (row-based, khong doi theo paper span).
  // Alias answeredTotal/correctTotal: ca 3 client (web/admin/mobile) deu
  // doc 2 ten nay (interface TestSetProgress) — truoc day backend chi tra
  // `answered`/`correct` nen tien do "Da lam x/y cau" luon hien 0 o moi
  // client. Giu ca 2 ten de tuong thich.
  return {
    byPart,
    answered,
    correct,
    answeredTotal: answered,
    correctTotal: correct,
    total: testSet.totalQuestions,
    fullPractice: { ...practiceStats.fullPractice, total: testSet.totalQuestions },
    mock: db.getMockStatsByTestSet(user.id, testSet.id),
  };
}

function serializeTestSet(testSet, user) {
  const isIelts = testSet.exam === 'ielts';
  // Tien do tinh tu testSet GOC (total luu san = so row) truoc khi override.
  const progress = progressFor(user, testSet);
  const parts = partsWithCounts(testSet.id, testSet.exam);
  // IELTS: tong so cau tren de that = tong span (80 khi de du); TOEIC:
  // giu nguyen total_questions luu san.
  const totalQuestions = isIelts
    ? parts.reduce((s, p) => s + p.count, 0)
    : testSet.totalQuestions;
  return {
    id: testSet.id,
    title: testSet.title,
    description: testSet.description,
    totalQuestions,
    isPublished: testSet.isPublished,
    exam: testSet.exam || 'toeic',
    createdAt: testSet.createdAt,
    parts,
    missing: missingParts(parts, testSet.exam),
    progress,
    // IELTS-only: cac dang cau hoi co trong de (kem so cau) — dung cho the
    // de. De TOEIC khong co truong nay (response TOEIC giu nguyen nhu cu).
    ...(isIelts ? { byType: typesWithCounts(testSet.id), byTypePart: db.countByTypePartForTestSet(testSet.id) } : {}),
  };
}

/* ---------- can dang nhap ---------- */

router.get('/exams', authMiddleware, (req, res) => {
  const defs = [
    { id: 'toeic', title: 'TOEIC', subtitle: 'Listening + Reading', scale: '10–990' },
    { id: 'ielts', title: 'IELTS Academic', subtitle: 'Listening + Reading', scale: 'Band 0–9' },
  ];
  return res.json(
    defs.map((d) => ({
      ...d,
      testSetCount: db.listTestSets({ includeDrafts: false, exam: d.id }).length,
      questionCount: db.countQuestions(d.id),
    }))
  );
});

router.get('/test-sets', authMiddleware, (req, res) => {
  const isAdmin = req.user && req.user.role === 'admin';
  const exam = req.query.exam === 'ielts' ? 'ielts' : 'toeic';
  const sets = db.listTestSets({ includeDrafts: !!isAdmin, exam });
  return res.json(sets.map((s) => serializeTestSet(s, req.user)));
});

router.get('/test-sets/:id', authMiddleware, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  const isAdmin = req.user && req.user.role === 'admin';
  if (!testSet.isPublished && !isAdmin) {
    return res.status(404).json({ error: 'khong tim thay bo de' });
  }
  return res.json(serializeTestSet(testSet, req.user));
});

/* Audio cap Part (Part 1-4, 1 file cho toan bo Part) — can dang nhap. */
router.get('/test-sets/:id/part-media', authMiddleware, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  return res.json(db.getPartMedia(req.params.id));
});

/* ---------- admin ---------- */

router.post('/admin/test-sets', authMiddleware, requireAdmin, (req, res) => {
  const { title, description, isPublished, exam } = req.body || {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'thieu title' });
  }
  const created = db.createTestSet({
    id: db.nextTestSetId(),
    title: title.trim(),
    description: typeof description === 'string' ? description : null,
    isPublished: !!isPublished,
    exam: exam === 'ielts' ? 'ielts' : 'toeic',
  });
  return res.status(201).json(created);
});

router.put('/admin/test-sets/:id', authMiddleware, requireAdmin, (req, res) => {
  const existing = db.getTestSet(req.params.id);
  if (!existing) return res.status(404).json({ error: 'khong tim thay bo de' });
  const { title, description, isPublished } = req.body || {};
  const fields = {};
  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title khong hop le' });
    }
    fields.title = title.trim();
  }
  if (description !== undefined) fields.description = description;
  if (isPublished !== undefined) fields.isPublished = !!isPublished;
  return res.json(db.updateTestSet(req.params.id, fields));
});

router.delete('/admin/test-sets/:id', authMiddleware, requireAdmin, (req, res) => {
  const ok = db.deleteTestSet(req.params.id);
  if (!ok) return res.status(404).json({ error: 'khong tim thay bo de' });
  return res.json({ ok: true });
});

router.post('/admin/test-sets/:id/import', authMiddleware, requireAdmin, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  const questions = (req.body || {}).questions;
  if (!Array.isArray(questions)) {
    return res.status(400).json({ error: 'body phai co questions la array' });
  }
  // Tu sinh id cho cau chua co id: TS-xxx-P<part>-<nnn>, khong trung id hien co
  // (ca id trong DB va id cua cac cau khac trong cung batch import).
  const usedIds = new Set(
    questions
      .filter((q) => q && typeof q === 'object' && typeof q.id === 'string' && q.id.trim())
      .map((q) => q.id)
  );
  const prepared = questions.map((q) => {
    if (!q || typeof q !== 'object') return q;
    if (typeof q.id === 'string' && q.id.trim()) return q;
    const part = Number.isInteger(q.part) ? q.part : 0;
    let n = 1;
    let genId;
    do {
      genId = `${testSet.id}-P${part}-${String(n).padStart(3, '0')}`;
      n += 1;
    } while (db.getQuestionById(genId, true) || usedIds.has(genId));
    usedIds.add(genId);
    return { ...q, id: genId };
  });
  const result = db.importTestSetQuestions(testSet.id, prepared);
  return res.json(result);
});

router.post('/admin/test-sets/:id/questions', authMiddleware, requireAdmin, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  try {
    const created = db.addQuestionToTestSet(testSet.id, req.body || {});
    return res.status(201).json(created);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

/* ---------- audio cap Part (Part 1-4) ---------- */

router.post('/admin/test-sets/:id/parts/:part/media', authMiddleware, requireAdmin, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  const part = Number(req.params.part);
  if (!Number.isInteger(part) || part < 1 || part > 4) {
    return res.status(400).json({ error: 'Chi ho tro audio cap Part cho Part 1 den Part 4' });
  }
  const { audioUrl } = req.body || {};
  const err = validateCloudinaryUrl(audioUrl, 'URL audio');
  if (err) return res.status(400).json({ error: err });
  const saved = db.setPartMedia(testSet.id, part, audioUrl);
  return res.json(saved);
});

/* ---------- them thu cong theo loat (bulk) ---------- */

router.post('/admin/test-sets/:id/questions/bulk', authMiddleware, requireAdmin, (req, res) => {
  const testSet = db.getTestSet(req.params.id);
  if (!testSet) return res.status(404).json({ error: 'khong tim thay bo de' });
  const questions = (req.body || {}).questions;
  if (!Array.isArray(questions)) {
    return res.status(400).json({ error: 'body phai co questions la array' });
  }
  if (questions.length > 200) {
    return res.status(400).json({ error: 'toi da 200 cau hoi moi lan' });
  }
  // Tu sinh id cho cau chua co id: TS-xxx-P<part>-<nnn>, khong trung id hien co
  // (ca id trong DB va id cua cac cau khac trong cung batch) — COPY dung logic
  // cua route import ben tren.
  const usedIds = new Set(
    questions
      .filter((q) => q && typeof q === 'object' && typeof q.id === 'string' && q.id.trim())
      .map((q) => q.id)
  );
  const prepared = questions.map((q) => {
    if (!q || typeof q !== 'object') return q;
    if (typeof q.id === 'string' && q.id.trim()) return q;
    const part = Number.isInteger(q.part) ? q.part : 0;
    let n = 1;
    let genId;
    do {
      genId = `${testSet.id}-P${part}-${String(n).padStart(3, '0')}`;
      n += 1;
    } while (db.getQuestionById(genId, true) || usedIds.has(genId));
    usedIds.add(genId);
    return { ...q, id: genId };
  });
  const result = db.importTestSetQuestions(testSet.id, prepared);
  return res.json(result);
});

module.exports = router;
