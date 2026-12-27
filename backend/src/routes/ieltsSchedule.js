'use strict';

/**
 * ieltsSchedule.js — Lịch ôn IELTS 6 tháng (258 buổi, 25/12/2026–24/6/2027).
 *
 * Lịch buổi học nằm ở frontend (frontend/src/data/ieltsSchedule.ts,
 * id s001..s258); backend chỉ lưu theo từng user:
 * - tiến độ từng buổi: tick xong, kết quả, lỗi chính, ghi chú;
 * - tips/bộ đề user tự sưu tầm thêm dần: gắn vào 1 buổi cụ thể
 *   (sessionId) HOẶC gắn thẻ (tag: mã dạng bài / kỹ năng / giai đoạn /
 *   'general') để hiện ở mọi buổi khớp thẻ.
 *
 * - GET    /api/ielts/schedule/state            -> { progress, resources }
 * - PUT    /api/ielts/schedule/progress/:sessionId
 * - POST   /api/ielts/schedule/resources
 * - DELETE /api/ielts/schedule/resources/:id
 * Tất cả cần đăng nhập và chỉ chạm dữ liệu của chính user.
 */

const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

const SESSION_ID_RE = /^s\d{3}$/;
const TAG_RE = /^[a-z0-9_]{1,64}$/;

function cleanText(value, maxLen) {
  if (value == null) return null;
  if (typeof value !== 'string') return undefined; // sai kiểu -> 400
  const trimmed = value.trim();
  if (trimmed.length > maxLen) return undefined;
  return trimmed || null;
}

function progressOut(row) {
  return {
    sessionId: row.session_id,
    done: row.done === 1,
    result: row.result || '',
    errorNote: row.error_note || '',
    note: row.note || '',
    updatedAt: row.updated_at || null,
  };
}

function resourceOut(row) {
  return {
    id: row.id,
    sessionId: row.session_id || null,
    tag: row.tag || null,
    title: row.title,
    url: row.url || '',
    note: row.note || '',
    createdAt: row.created_at || null,
  };
}

router.get('/ielts/schedule/state', authMiddleware, (req, res) => {
  res.json({
    progress: db.listIeltsScheduleProgress(req.user.id).map(progressOut),
    resources: db.listIeltsScheduleResources(req.user.id).map(resourceOut),
  });
});

router.put('/ielts/schedule/progress/:sessionId', authMiddleware, (req, res) => {
  const { sessionId } = req.params;
  if (!SESSION_ID_RE.test(sessionId)) {
    return res.status(400).json({ error: 'invalid_session' });
  }
  const body = req.body || {};
  const result = cleanText(body.result, 200);
  const errorNote = cleanText(body.errorNote, 1000);
  const note = cleanText(body.note, 1000);
  if (result === undefined || errorNote === undefined || note === undefined) {
    return res.status(400).json({ error: 'invalid_input' });
  }
  const row = db.upsertIeltsScheduleProgress(req.user.id, sessionId, {
    done: body.done === true,
    result,
    errorNote,
    note,
  });
  return res.json(progressOut(row));
});

router.post('/ielts/schedule/resources', authMiddleware, (req, res) => {
  const body = req.body || {};
  const title = cleanText(body.title, 200);
  const url = cleanText(body.url, 1000);
  const note = cleanText(body.note, 1000);
  if (!title || url === undefined || note === undefined) {
    return res.status(400).json({ error: 'invalid_input' });
  }
  if (url && !/^https?:\/\/\S+$/i.test(url)) {
    return res.status(400).json({ error: 'invalid_url' });
  }
  let sessionId = null;
  let tag = null;
  if (body.sessionId != null && body.sessionId !== '') {
    if (typeof body.sessionId !== 'string' || !SESSION_ID_RE.test(body.sessionId)) {
      return res.status(400).json({ error: 'invalid_session' });
    }
    sessionId = body.sessionId;
  } else if (body.tag != null && body.tag !== '') {
    if (typeof body.tag !== 'string' || !TAG_RE.test(body.tag)) {
      return res.status(400).json({ error: 'invalid_tag' });
    }
    tag = body.tag;
  } else {
    tag = 'general';
  }
  const row = db.createIeltsScheduleResource(req.user.id, {
    sessionId,
    tag,
    title,
    url,
    note,
  });
  return res.status(201).json(resourceOut(row));
});

router.delete('/ielts/schedule/resources/:id', authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'invalid_id' });
  }
  const deleted = db.deleteIeltsScheduleResource(req.user.id, id);
  if (!deleted) return res.status(404).json({ error: 'not_found' });
  return res.json({ ok: true });
});

module.exports = router;
