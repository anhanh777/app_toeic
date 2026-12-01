'use strict';

/**
 * chat.js — Nhan tin 1-1 don gian (text, khong realtime).
 *
 * - GET  /api/chat/users          — tai khoan co the nhan (tru minh + bi khoa)
 * - GET  /api/chat/unread         — tong tin chua doc (badge tren nav)
 * - GET  /api/chat/conversations  — moi doi phuong 1 dong (tin cuoi + chua doc)
 * - GET  /api/chat/:peerId        — lich su tin nhan (moi nhat 50, ?before=<id> de tai them)
 * - POST /api/chat/messages       — gui tin { recipient_id, body } (toi da 2000 ky tu)
 * - POST /api/chat/:peerId/read   — danh dau da doc toan bo tin cua doi phuong
 *
 * Mac dinh: moi tai khoan deu nhan duoc voi nhau (chua co he ban be).
 * Tin nhan la du lieu nguoi dung — vao dien backup (USER_DATA_TABLES)
 * nen song qua wipe Render nhu attempts. Khong gui anh/file, khong nhom.
 */

const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

const MAX_BODY = 2000;
const MAX_HISTORY = 50;

function toMessageOut(m, meId) {
  return {
    id: m.id,
    fromMe: m.sender_id === meId,
    senderId: m.sender_id,
    body: m.body,
    createdAt: m.created_at,
    readAt: m.read_at || null,
  };
}

function peerNameOf(row) {
  if (!row) return 'Tài khoản';
  return row.name && row.name.trim() ? row.name.trim() : String(row.email || '').split('@')[0];
}

function parsePeerId(req, res) {
  const raw = req.params.peerId;
  if (!/^\d+$/.test(raw || '')) {
    res.status(400).json({ error: 'peerId khong hop le' });
    return null;
  }
  return Number(raw);
}

// Route tinh phai dang ky TRUOC route /chat/:peerId (Express khop theo
// thu tu dang ky — neu khong "users" se bi hieu la peerId).
router.get('/chat/users', authMiddleware, (req, res) => {
  return res.json({ users: db.listChatUsers(req.user.id) });
});

router.get('/chat/unread', authMiddleware, (req, res) => {
  return res.json({ total: db.countTotalUnread(req.user.id) });
});

router.get('/chat/conversations', authMiddleware, (req, res) => {
  return res.json({ conversations: db.listConversations(req.user.id) });
});

router.get('/chat/:peerId', authMiddleware, (req, res) => {
  const peerId = parsePeerId(req, res);
  if (peerId === null) return;
  if (peerId === req.user.id) {
    return res.status(400).json({ error: 'khong the nhan cho chinh minh' });
  }
  const peer = db.findUserById(peerId);
  if (!peer) return res.status(404).json({ error: 'khong tim thay tai khoan' });
  let before = null;
  if (req.query.before !== undefined) {
    if (!/^\d+$/.test(String(req.query.before))) {
      return res.status(400).json({ error: 'before khong hop le' });
    }
    before = Number(req.query.before);
  }
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || MAX_HISTORY, 1), MAX_HISTORY);
  const items = db.listMessages(req.user.id, peerId, before, limit).map((m) => toMessageOut(m, req.user.id));
  return res.json({
    peer: { id: peer.id, name: peerNameOf(peer), avatarUrl: peer.avatar_url || null },
    messages: items,
    hasMore: items.length >= limit,
  });
});

router.post('/chat/messages', authMiddleware, (req, res) => {
  const body = req.body || {};
  const ridRaw = body.recipient_id !== undefined ? body.recipient_id : body.recipientId;
  if (ridRaw === undefined || !/^\d+$/.test(String(ridRaw))) {
    return res.status(400).json({ error: 'recipient_id khong hop le' });
  }
  const recipientId = Number(ridRaw);
  if (recipientId === req.user.id) {
    return res.status(400).json({ error: 'khong the nhan cho chinh minh' });
  }
  if (typeof body.body !== 'string' || !body.body.trim()) {
    return res.status(400).json({ error: 'noi dung tin nhan khong duoc de trong' });
  }
  const text = body.body.trim();
  if (text.length > MAX_BODY) {
    return res.status(400).json({ error: `tin nhan toi da ${MAX_BODY} ky tu` });
  }
  const peer = db.findUserById(recipientId);
  if (!peer) return res.status(404).json({ error: 'khong tim thay tai khoan' });
  const m = db.addMessage(req.user.id, recipientId, text);
  return res.status(201).json({ message: toMessageOut(m, req.user.id) });
});

router.post('/chat/:peerId/read', authMiddleware, (req, res) => {
  const peerId = parsePeerId(req, res);
  if (peerId === null) return;
  const marked = db.markMessagesRead(req.user.id, peerId);
  return res.json({ ok: true, marked });
});

module.exports = router;
