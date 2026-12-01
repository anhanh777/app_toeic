import { useCallback, useEffect, useRef, useState } from 'react';
import { api, type ChatConversation, type ChatMessage, type ChatUser } from '../api';
import { ErrorBox } from '../components';

/** Nhắn tin 1-1 (text, polling 5s) — giao diện kiểu Messenger/Zalo nhưng
 * giữ ngôn ngữ visual của app: bong bóng bo tròn, màu --accent theo kiểu
 * đang chọn, badge chưa đọc nổi bật. Backend: routes/chat.js. */

function initialOf(name: string): string {
  const t = (name || '').trim();
  return t ? t[0].toUpperCase() : '?';
}

/** Avatar tròn: ảnh nếu có, không thì chữ cái đầu trên nền accent. */
function ChatAvatar({ name, avatarUrl, size }: { name: string; avatarUrl?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`chat-avatar${size === 'sm' ? ' chat-avatar--sm' : size === 'lg' ? ' chat-avatar--lg' : ''}`} aria-hidden>
      {avatarUrl
        ? <img src={avatarUrl} alt="" />
        : initialOf(name)}
    </span>
  );
}

/** Giờ gửi trong bong bóng: HH:mm. */
function fmtClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

/** Giờ tin cuối ở danh sách: "5 phút trước" / HH:mm hôm nay / "Hôm qua" / dd/MM. */
function fmtRelative(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60_000 && diff >= 0) return 'Vừa xong';
  if (diff < 3_600_000 && diff >= 0) return `${Math.floor(diff / 60_000)} phút trước`;
  if (d.toDateString() === now.toDateString()) return fmtClock(iso);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return d.getFullYear() === now.getFullYear() ? `${dd}/${mm}` : `${dd}/${mm}/${d.getFullYear()}`;
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Dải phân cách ngày trong màn chat: "Hôm nay" / "Hôm qua" / dd/MM/yyyy. */
function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'Hôm nay';
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Bỏ dấu để tìm tên không cần gõ đúng dấu. */
function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function mergeMessages(prev: ChatMessage[], fresh: ChatMessage[]): ChatMessage[] {
  if (!prev.length) return [...fresh].sort((a, b) => a.id - b.id);
  const byId = new Map(prev.map((m) => [m.id, m]));
  for (const m of fresh) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export default function Chat() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<unknown>(null);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userFilter, setUserFilter] = useState('');

  const [peer, setPeer] = useState<ChatUser | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [threadLoading, setThreadLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [threadError, setThreadError] = useState<unknown>(null);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<unknown>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  /** true = đang dí sát đáy: có tin mới thì tự cuộn xuống. */
  const stickRef = useRef(true);
  /** Sau khi tải thêm tin cũ: giữ nguyên vị trí cuộn (hiệu chỉnh 1 lần). */
  const adjustRef = useRef<{ oldHeight: number; oldTop: number } | null>(null);
  /** id tin đối phương mới nhất đã đánh dấu đọc — poll chỉ gọi mark read khi có tin mới hơn. */
  const lastReadIdRef = useRef(0);
  const peerRef = useRef<ChatUser | null>(null);
  useEffect(() => { peerRef.current = peer; });

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await api.chatConversations());
      setListError(null);
    } catch (e) {
      setListError(e);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => { void loadConversations(); }, [loadConversations]);

  /** Danh sách tự làm mới mỗi 30s khi đang ở màn danh sách. */
  useEffect(() => {
    if (peer) return;
    const t = window.setInterval(() => { void loadConversations(); }, 30_000);
    return () => window.clearInterval(t);
  }, [peer, loadConversations]);

  const scrollToBottom = useCallback((smooth = false) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  /** Sau mỗi lần messages đổi: cuộn xuống đáy nếu đang dí đáy, hoặc hiệu
   * chỉnh vị trí sau khi tải thêm tin cũ (không nhảy về đầu). */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (adjustRef.current) {
      const { oldHeight, oldTop } = adjustRef.current;
      adjustRef.current = null;
      el.scrollTop = el.scrollHeight - oldHeight + oldTop;
      return;
    }
    if (stickRef.current) scrollToBottom();
  }, [messages, scrollToBottom]);

  const markReadIfNew = useCallback(async (p: ChatUser, msgs: ChatMessage[]) => {
    const newestIncoming = msgs.filter((m) => !m.fromMe).reduce((max, m) => Math.max(max, m.id), 0);
    if (newestIncoming > lastReadIdRef.current) {
      lastReadIdRef.current = newestIncoming;
      try {
        await api.markChatRead(p.id);
        setConversations((prev) => prev.map((c) => (c.peerId === p.id ? { ...c, unread: 0 } : c)));
      } catch { /* đánh dấu đọc lỗi thì lần poll sau thử lại */ }
    }
  }, []);

  const openThread = useCallback(async (p: ChatUser) => {
    setPickerOpen(false);
    setPeer(p);
    setMessages([]);
    setHasMore(false);
    setThreadError(null);
    setDraft('');
    setSendError(null);
    setThreadLoading(true);
    stickRef.current = true;
    lastReadIdRef.current = 0;
    try {
      const thread = await api.chatMessages(p.id);
      setMessages(thread.messages);
      setHasMore(thread.hasMore);
      setPeer({ id: thread.peer.id, name: thread.peer.name, avatarUrl: thread.peer.avatarUrl });
      await markReadIfNew({ id: thread.peer.id, name: thread.peer.name }, thread.messages);
    } catch (e) {
      setThreadError(e);
    } finally {
      setThreadLoading(false);
    }
  }, [markReadIfNew]);

  /** Polling 5s khi đang mở chat: gộp tin mới theo id (giữ cả tin cũ đã
   * tải thêm), rồi đánh dấu đọc nếu có tin đối phương mới. */
  useEffect(() => {
    if (!peer) return;
    const tick = async () => {
      const p = peerRef.current;
      if (!p) return;
      try {
        const thread = await api.chatMessages(p.id);
        // Poll chi gop tin moi; hasMore (nut "Tai them tin cu") chi doi
        // khi bam tai them — hasMore cua cua so 50 tin moi nhat khong
        // noi duoc con tin cu hon nua hay khong.
        setMessages((prev) => {
          const merged = mergeMessages(prev, thread.messages);
          const hasNewIncoming = merged.some((m) => !m.fromMe && m.id > lastReadIdRef.current);
          if (hasNewIncoming) void markReadIfNew(p, merged);
          return merged;
        });
      } catch { /* poll lỗi thì lần sau thử lại, không phá màn chat */ }
    };
    const t = window.setInterval(() => { void tick(); }, 5000);
    return () => window.clearInterval(t);
  }, [peer, markReadIfNew]);

  const loadMore = async () => {
    if (!peer || !messages.length || loadingMore) return;
    const el = scrollRef.current;
    if (el) adjustRef.current = { oldHeight: el.scrollHeight, oldTop: el.scrollTop };
    setLoadingMore(true);
    try {
      const thread = await api.chatMessages(peer.id, messages[0].id);
      setMessages((prev) => mergeMessages(thread.messages, prev));
      setHasMore(thread.hasMore);
    } catch (e) {
      setThreadError(e);
      adjustRef.current = null;
    } finally {
      setLoadingMore(false);
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!peer || !text || sending) return;
    setSending(true);
    setSendError(null);
    stickRef.current = true;
    try {
      const msg = await api.sendChatMessage(peer.id, text);
      setMessages((prev) => mergeMessages(prev, [msg]));
      setDraft('');
      setConversations((prev) => {
        const rest = prev.filter((c) => c.peerId !== peer.id);
        const updated: ChatConversation = {
          peerId: peer.id,
          peerName: peer.name,
          peerAvatarUrl: peer.avatarUrl,
          lastBody: msg.body,
          lastAt: msg.createdAt,
          lastFromMe: true,
          unread: 0,
        };
        return [updated, ...rest];
      });
    } catch (e) {
      setSendError(e);
    } finally {
      setSending(false);
    }
  };

  const openPicker = async () => {
    setPickerOpen((o) => !o);
    if (users.length) return;
    setUsersLoading(true);
    try {
      setUsers(await api.chatUsers());
    } catch (e) {
      setListError(e);
    } finally {
      setUsersLoading(false);
    }
  };

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  };

  const filteredUsers = userFilter.trim()
    ? users.filter((u) => fold(u.name).includes(fold(userFilter.trim())))
    : users;

  /* ---------- Màn chat với 1 người ---------- */
  if (peer) {
    return (
      <div className="chat-page">
        <div className="chat-thread card">
          <div className="chat-head">
            <button type="button" className="btn ghost btn-sm chat-back" onClick={() => { setPeer(null); void loadConversations(); }}>
              ← Quay lại
            </button>
            <ChatAvatar name={peer.name} avatarUrl={peer.avatarUrl} />
            <strong className="chat-head-name">{peer.name}</strong>
          </div>

          <div className="chat-scroll" ref={scrollRef} onScroll={onScroll}>
            {threadLoading && <p className="muted chat-loading">Đang tải tin nhắn…</p>}
            <ErrorBox error={threadError} />
            {!threadLoading && !threadError && messages.length === 0 && (
              <div className="chat-empty chat-empty--thread">
                <div className="chat-empty-ico" aria-hidden>👋</div>
                <p><strong>Chưa có tin nhắn nào với {peer.name}.</strong></p>
                <p className="muted">Gửi lời chào đầu tiên nhé — hỏi bài, rủ nhau luyện đề, hay chỉ nói “hi” cũng được!</p>
              </div>
            )}
            {hasMore && messages.length > 0 && (
              <div className="chat-load-more">
                <button type="button" className="btn secondary btn-sm" onClick={() => { void loadMore(); }} disabled={loadingMore}>
                  {loadingMore ? 'Đang tải…' : '↑ Tải thêm tin cũ'}
                </button>
              </div>
            )}
            {messages.map((m, i) => {
              const day = dayKey(m.createdAt);
              // Dải phân cách ngày: hiện khi là tin đầu tiên hoặc khác ngày tin trước.
              const showDay = i === 0 || dayKey(messages[i - 1].createdAt) !== day;
              return (
                <div key={m.id}>
                  {showDay && <div className="chat-day"><span>{dayLabel(m.createdAt)}</span></div>}
                  <div className={`chat-msg-row${m.fromMe ? ' chat-msg-row--me' : ''}`}>
                    {!m.fromMe && <ChatAvatar name={peer.name} avatarUrl={peer.avatarUrl} size="sm" />}
                    <div className={`chat-bubble${m.fromMe ? ' chat-bubble--me' : ' chat-bubble--peer'}`}>
                      <span className="chat-bubble-text">{m.body}</span>
                      <span className="chat-time">{fmtClock(m.createdAt)}{m.fromMe && m.readAt ? ' · ✓' : ''}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            className="chat-composer"
            onSubmit={(e) => { e.preventDefault(); void send(); }}
          >
            <input
              className="chat-input"
              type="text"
              value={draft}
              maxLength={2000}
              placeholder={`Nhắn cho ${peer.name}…`}
              aria-label="Nội dung tin nhắn"
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn chat-send" disabled={!draft.trim() || sending} aria-label="Gửi tin nhắn">
              {sending ? '…' : '➤'}
            </button>
          </form>
          <ErrorBox error={sendError} />
        </div>
      </div>
    );
  }

  /* ---------- Danh sách hội thoại ---------- */
  return (
    <div className="chat-page">
      <div className="chat-list-head">
        <h1>💬 Tin nhắn</h1>
        <button type="button" className="btn" onClick={() => { void openPicker(); }}>
          ＋ Nhắn tin mới
        </button>
      </div>
      <ErrorBox error={listError} />

      {pickerOpen && (
        <div className="card chat-picker">
          <input
            type="text"
            className="chat-picker-search"
            placeholder="Tìm tên bạn học…"
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            aria-label="Tìm bạn học"
            autoFocus
          />
          {usersLoading && <p className="muted">Đang tải danh sách…</p>}
          {!usersLoading && filteredUsers.length === 0 && (
            <p className="muted">{users.length === 0 ? 'Chưa có bạn học nào để nhắn.' : 'Không tìm thấy ai tên này.'}</p>
          )}
          <ul className="chat-picker-list">
            {filteredUsers.map((u) => (
              <li key={u.id}>
                <button type="button" className="chat-picker-row" onClick={() => { void openThread(u); }}>
                  <ChatAvatar name={u.name} avatarUrl={u.avatarUrl} />
                  <span className="chat-picker-name">{u.name}</span>
                  <span className="chat-picker-go" aria-hidden>›</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {listLoading ? (
        <p className="muted">Đang tải tin nhắn…</p>
      ) : conversations.length === 0 ? (
        <div className="card chat-empty">
          <div className="chat-empty-ico" aria-hidden>💬</div>
          <p><strong>Chưa có tin nhắn nào</strong></p>
          <p className="muted">Nhắn cho bạn học đầu tiên nhé — hỏi bài, rủ nhau luyện đề, hay chỉ nói “hi” cũng được!</p>
          <button type="button" className="btn" onClick={() => { void openPicker(); }}>＋ Nhắn tin mới</button>
        </div>
      ) : (
        <div className="card chat-list">
          {conversations.map((c) => (
            <button
              key={c.peerId}
              type="button"
              className={`chat-row${c.unread > 0 ? ' chat-row--unread' : ''}`}
              onClick={() => { void openThread({ id: c.peerId, name: c.peerName, avatarUrl: c.peerAvatarUrl }); }}
            >
              <ChatAvatar name={c.peerName} avatarUrl={c.peerAvatarUrl} size="lg" />
              <span className="chat-row-main">
                <span className="chat-row-top">
                  <strong className="chat-row-name">{c.peerName}</strong>
                  <span className="chat-row-time">{fmtRelative(c.lastAt)}</span>
                </span>
                <span className="chat-row-last">
                  {c.lastFromMe ? 'Bạn: ' : ''}{c.lastBody}
                </span>
              </span>
              {c.unread > 0 && (
                <span className="chat-unread-badge" aria-label={`${c.unread} tin chưa đọc`}>
                  {c.unread > 99 ? '99+' : c.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
