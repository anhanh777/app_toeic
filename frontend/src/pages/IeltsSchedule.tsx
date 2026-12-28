import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  api,
  type IeltsScheduleProgress,
  type IeltsScheduleResource,
  type TestSet,
} from '../api';
import { ErrorBox, confirmDialog } from '../components';
import { QUESTION_TYPE_NAMES, questionTypeName } from '../exam';
import {
  IELTS_SCHEDULE,
  SCHEDULE_PHASES,
  SCHEDULE_TAG_LABELS,
  type ScheduleSession,
} from '../data/ieltsSchedule';

/**
 * Lịch ôn IELTS 6 tháng: 258 buổi theo thời khoá biểu của người dùng
 * (25/12/2026–24/6/2027). Mỗi buổi lọc sẵn bài trong app khớp nội dung
 * buổi đó (dạng bài / section / passage / đề trọn vẹn), tick xong +
 * kết quả + lỗi chính lưu theo tài khoản. Tips/bộ đề sưu tầm thêm dần:
 * gắn vào 1 buổi, hoặc gắn thẻ (dạng bài/kỹ năng/giai đoạn) để hiện ở
 * mọi buổi khớp thẻ.
 */

type RangeFilter = 'today' | 'week' | 'all';

const EMPTY_PROGRESS: Omit<IeltsScheduleProgress, 'sessionId'> = {
  done: false, result: '', errorNote: '', note: '',
};

function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fmtDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function tagLabel(tag: string): string {
  return SCHEDULE_TAG_LABELS[tag] || QUESTION_TYPE_NAMES[tag] || tag;
}

/** Số cuốn Cambridge trong tiêu đề đề (vd "Cambridge IELTS 12 Test 04"). */
function cambridgeBook(title: string): number | null {
  const m = title.match(/cambridge(?:\s+ielts)?\s+(\d+)/i);
  return m ? Number(m[1]) : null;
}

/**
 * Bài luyện gợi ý cho 1 buổi: luôn là CẢ SECTION/PASSAGE trọn vẹn (kể cả
 * câu dạng khác trong section đó), ghi rõ nguồn đề + section + số câu
 * dạng của buổi nằm trong section. Cho nhiều bài để luyện thoải mái.
 * - buổi theo dạng bài: mọi section có chứa dạng đó;
 * - buổi section/passage: section đó ở nhiều đề;
 * - buổi thi thử/trọn đề: đề trọn vẹn.
 * Ưu tiên bộ đề MỚI NHẤT trước (Cambridge cuốn cao nhất trước) ở mọi
 * giai đoạn: nửa đầu danh sách luôn là đề mới nhất, nửa sau xoay vòng
 * theo thứ tự buổi để các buổi khác nhau có thêm đề khác nhau.
 */
interface Recommendation {
  set: TestSet;
  part?: number; // section/passage làm trọn vẹn; undefined = cả đề
  typeCount?: number; // số câu dạng của buổi trong section này
  partTotal?: number; // tổng số câu của section
}

function recommendSets(session: ScheduleSession, sets: TestSet[]): Recommendation[] {
  if (!sets.length) return [];
  const sortRecs = (list: Recommendation[]) =>
    list.sort((a, b) => {
      const ba = cambridgeBook(a.set.title);
      const bb = cambridgeBook(b.set.title);
      // Đề mới nhất trước: cuốn Cambridge cao nhất lên đầu.
      if (ba != null && bb != null && ba !== bb) return bb - ba;
      if (ba != null && bb == null) return -1;
      if (ba == null && bb != null) return 1;
      const byTitle = a.set.title.localeCompare(b.set.title, 'vi', { numeric: true });
      if (byTitle !== 0) return byTitle;
      return (a.part ?? 0) - (b.part ?? 0);
    });
  // Nửa đầu: đề mới nhất (luôn hiện). Nửa sau: xoay vòng phần còn lại
  // theo thứ tự buổi để buổi sau có thêm đề khác, không trùng mãi 1 list.
  const rotate = (list: Recommendation[], take: number): Recommendation[] => {
    if (list.length <= take) return list;
    const headCount = Math.ceil(take / 2);
    const head = list.slice(0, headCount);
    const rest = list.slice(headCount);
    const start = session.index % rest.length;
    const rotated = [...rest.slice(start), ...rest.slice(0, start)];
    return [...head, ...rotated.slice(0, take - headCount)];
  };
  const partTotalOf = (set: TestSet, part: number) =>
    set.parts.find((x) => x.part === part)?.count;

  if (session.questionTypes.length) {
    const byKey = new Map<string, Recommendation>();
    for (const set of sets) {
      for (const type of session.questionTypes) {
        // Chỉ lấy section thuộc kỹ năng của buổi (Listening 1-4, Reading 5-7).
        const rows = set.byTypePart?.filter((x) =>
          x.questionType === type && x.count > 0 &&
          (session.skills.includes('listening') ? x.part <= 4
            : session.skills.includes('reading') ? x.part >= 5
            : true)) ?? [];
        if (rows.length) {
          for (const row of rows) {
            const key = `${set.id}:${row.part}`;
            const prev = byKey.get(key);
            if (prev) prev.typeCount = (prev.typeCount ?? 0) + row.count;
            else byKey.set(key, { set, part: row.part, typeCount: row.count, partTotal: partTotalOf(set, row.part) });
          }
        } else {
          // Backend cũ chưa có byTypePart: lấy section của buổi (nếu biết).
          const count = set.byType?.find((t) => t.questionType === type)?.count;
          if (count && session.part != null) {
            const key = `${set.id}:${session.part}`;
            if (!byKey.has(key)) {
              byKey.set(key, { set, part: session.part, typeCount: count, partTotal: partTotalOf(set, session.part) });
            }
          }
        }
      }
    }
    return rotate(sortRecs([...byKey.values()]), 12);
  }
  if (session.part != null) {
    const matched = sortRecs(
      sets
        .filter((set) => set.parts.some((x) => x.part === session.part && x.count > 0))
        .map((set) => ({ set, part: session.part as number, partTotal: partTotalOf(set, session.part as number) })),
    );
    return rotate(matched, 12);
  }
  if (session.kind === 'mock' || session.skills.includes('listening') || session.skills.includes('reading')) {
    const matched = sortRecs(
      sets.filter((set) => set.totalQuestions >= 40).map((set) => ({ set })),
    );
    return rotate(matched, 8);
  }
  return [];
}

function partLabel(part: number): string {
  return part <= 4 ? `Listening Section ${part}` : `Reading Passage ${part - 4}`;
}

function practiceLink(session: ScheduleSession, rec: Recommendation): string {
  if (rec.part != null) {
    // Làm cả section trọn vẹn, không lọc riêng dạng bài. Kèm scheduleSession
    // để phòng luyện tự lưu kết quả + tick buổi này khi làm xong.
    return `/practice/session?part=${rec.part}&testSetId=${rec.set.id}&exam=ielts&scheduleSession=${session.id}`;
  }
  return `/practice/test-set/${rec.set.id}`;
}

interface TipFormState {
  title: string;
  url: string;
  note: string;
  attach: string; // 'session' | 'tag:<tag>' | 'general'
}

const EMPTY_TIP: TipFormState = { title: '', url: '', note: '', attach: 'general' };

export default function IeltsSchedule() {
  const [progress, setProgress] = useState<Record<string, IeltsScheduleProgress>>({});
  const [resources, setResources] = useState<IeltsScheduleResource[]>([]);
  const [sets, setSets] = useState<TestSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [range, setRange] = useState<RangeFilter>('week');
  const [drafts, setDrafts] = useState<Record<string, Omit<IeltsScheduleProgress, 'sessionId'>>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [tipOpenFor, setTipOpenFor] = useState<string | null>(null);
  const [tipForm, setTipForm] = useState<TipFormState>(EMPTY_TIP);
  const [tipBusy, setTipBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [state, testSets] = await Promise.all([
          api.ieltsScheduleState(),
          api.testSets('ielts').catch(() => [] as TestSet[]),
        ]);
        if (!alive) return;
        const byId: Record<string, IeltsScheduleProgress> = {};
        for (const p of state.progress) byId[p.sessionId] = p;
        setProgress(byId);
        setResources(state.resources);
        setSets(testSets.filter((s) => s.isPublished));
      } catch (e) {
        if (alive) setError(e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const today = todayStr();
  const visible = useMemo(() => {
    return IELTS_SCHEDULE.filter((s) => {
      if (phaseFilter !== 'all' && s.phaseId !== phaseFilter) return false;
      if (range === 'today') return s.date === today;
      if (range === 'week') return s.date >= today && s.date <= addDays(today, 6);
      return true;
    });
  }, [phaseFilter, range, today]);

  const byDate = useMemo(() => {
    const groups = new Map<string, ScheduleSession[]>();
    for (const s of visible) {
      const list = groups.get(s.date) || [];
      list.push(s);
      groups.set(s.date, list);
    }
    return [...groups.entries()];
  }, [visible]);

  const doneCount = IELTS_SCHEDULE.filter((s) => progress[s.id]?.done).length;
  const phaseStats = SCHEDULE_PHASES.map((phase) => {
    const list = IELTS_SCHEDULE.filter((s) => s.phaseId === phase.id);
    const done = list.filter((s) => progress[s.id]?.done).length;
    return { ...phase, total: list.length, done };
  });

  const draftOf = (session: ScheduleSession) =>
    drafts[session.id] || progress[session.id] || EMPTY_PROGRESS;

  const setDraft = (session: ScheduleSession, patch: Partial<Omit<IeltsScheduleProgress, 'sessionId'>>) => {
    setDrafts((prev) => ({
      ...prev,
      [session.id]: { ...draftOf(session), ...patch },
    }));
  };

  const saveProgress = async (session: ScheduleSession, patch?: Partial<Omit<IeltsScheduleProgress, 'sessionId'>>) => {
    const body = { ...draftOf(session), ...(patch || {}) };
    setDraft(session, body);
    setSavingId(session.id);
    try {
      const saved = await api.saveIeltsScheduleProgress(session.id, body);
      setProgress((prev) => ({ ...prev, [session.id]: saved }));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[session.id];
        return next;
      });
    } catch (e) {
      setError(e);
    } finally {
      setSavingId(null);
    }
  };

  const resourcesFor = (session: ScheduleSession) =>
    resources.filter(
      (r) =>
        r.sessionId === session.id ||
        (r.tag != null && (r.tag === 'general' || session.tags.includes(r.tag))),
    );

  const submitTip = async (session: ScheduleSession | null) => {
    if (!tipForm.title.trim()) return;
    setTipBusy(true);
    try {
      const body: { sessionId?: string; tag?: string; title: string; url?: string; note?: string } = {
        title: tipForm.title.trim(),
        url: tipForm.url.trim() || undefined,
        note: tipForm.note.trim() || undefined,
      };
      if (tipForm.attach === 'session' && session) body.sessionId = session.id;
      else if (tipForm.attach.startsWith('tag:')) body.tag = tipForm.attach.slice(4);
      else body.tag = 'general';
      const created = await api.addIeltsScheduleResource(body);
      setResources((prev) => [created, ...prev]);
      setTipForm(EMPTY_TIP);
      setTipOpenFor(null);
    } catch (e) {
      setError(e);
    } finally {
      setTipBusy(false);
    }
  };

  const deleteTip = async (resource: IeltsScheduleResource) => {
    if (!(await confirmDialog({
      title: `Xóa tip "${resource.title}"?`,
      confirmText: 'Xóa', cancelText: 'Hủy', danger: true,
    }))) return;
    try {
      await api.deleteIeltsScheduleResource(resource.id);
      setResources((prev) => prev.filter((r) => r.id !== resource.id));
    } catch (e) {
      setError(e);
    }
  };

  const allTags = useMemo(() => {
    const tags = new Set<string>(['general']);
    for (const s of IELTS_SCHEDULE) for (const t of s.tags) tags.add(t);
    return [...tags].sort((a, b) => tagLabel(a).localeCompare(tagLabel(b), 'vi'));
  }, []);

  const renderTipForm = (session: ScheduleSession | null) => (
    <div style={{ display: 'grid', gap: '.5rem', marginTop: '.6rem' }}>
      <input
        placeholder="Tên tip / bộ đề (vd: Tips Matching Headings của cô X)"
        value={tipForm.title}
        maxLength={200}
        onChange={(e) => setTipForm({ ...tipForm, title: e.target.value })}
      />
      <input
        placeholder="Link (https://…) — để trống nếu chỉ ghi chú"
        value={tipForm.url}
        maxLength={1000}
        onChange={(e) => setTipForm({ ...tipForm, url: e.target.value })}
      />
      <input
        placeholder="Ghi chú ngắn (tuỳ chọn)"
        value={tipForm.note}
        maxLength={1000}
        onChange={(e) => setTipForm({ ...tipForm, note: e.target.value })}
      />
      <label className="muted">
        Gắn vào:{' '}
        <select
          value={tipForm.attach}
          onChange={(e) => setTipForm({ ...tipForm, attach: e.target.value })}
          style={{ maxWidth: '100%' }}
        >
          {session && <option value="session">Chỉ buổi này ({fmtDate(session.date)} {session.time})</option>}
          {session?.tags.map((t) => (
            <option key={t} value={`tag:${t}`}>Mọi buổi: {tagLabel(t)}</option>
          ))}
          {!session && allTags.map((t) => (
            <option key={t} value={t === 'general' ? 'general' : `tag:${t}`}>{tagLabel(t)}</option>
          ))}
          {session && <option value="general">Chung cho mọi buổi</option>}
        </select>
      </label>
      <div className="btn-row">
        <button
          type="button" className="btn btn-sm"
          disabled={tipBusy || !tipForm.title.trim()}
          onClick={() => void submitTip(session)}
        >
          Lưu tip
        </button>
        <button
          type="button" className="btn secondary btn-sm"
          onClick={() => { setTipOpenFor(null); setTipForm(EMPTY_TIP); }}
        >
          Hủy
        </button>
      </div>
    </div>
  );

  const renderResource = (r: IeltsScheduleResource, showScope: boolean) => (
    <div key={r.id} style={{ display: 'flex', gap: '.5rem', alignItems: 'baseline', flexWrap: 'wrap' }}>
      <span aria-hidden>📌</span>
      {r.url ? (
        <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
      ) : (
        <span>{r.title}</span>
      )}
      {showScope && (
        <span className="pill">
          {r.sessionId ? 'Buổi riêng' : tagLabel(r.tag || 'general')}
        </span>
      )}
      {r.note && <span className="muted">— {r.note}</span>}
      <button
        type="button" className="btn danger btn-sm"
        onClick={() => void deleteTip(r)}
      >
        Xóa
      </button>
    </div>
  );

  if (loading) return <p className="muted">Đang tải lịch ôn…</p>;

  return (
    <div>
      <h1>🗓️ Lịch ôn IELTS 6 tháng</h1>
      <p className="muted">
        258 buổi từ 25/12/2026 đến 24/6/2027 — giai đoạn 1 ôn theo dạng bài,
        giai đoạn 2 ôn theo section, giai đoạn 3 đề trọn vẹn + sửa điểm yếu.
        Mỗi buổi đã lọc sẵn bài trong app khớp nội dung buổi đó; tips/bộ đề
        bạn sưu tầm được thì thêm dần vào từng buổi hoặc gắn thẻ để hiện ở
        mọi buổi cùng dạng.
      </p>
      <ErrorBox error={error} />

      <div className="card">
        <div className="xp-label">
          <span>Tiến độ chung</span>
          <span>{doneCount}/{IELTS_SCHEDULE.length} buổi ({Math.round((doneCount / IELTS_SCHEDULE.length) * 100)}%)</span>
        </div>
        <div className="xpbar" style={{ margin: '.4rem 0 .8rem' }}>
          <i style={{ width: `${(doneCount / IELTS_SCHEDULE.length) * 100}%` }} />
        </div>
        <div style={{ display: 'grid', gap: '.45rem' }}>
          {phaseStats.map((p) => (
            <div key={p.id}>
              <div className="xp-label">
                <span>{p.label}</span>
                <span>{p.done}/{p.total}</span>
              </div>
              <div className="bar green">
                <i style={{ width: p.total ? `${(p.done / p.total) * 100}%` : '0%' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>📌 Kho tips của mình ({resources.length})</h2>
        <p className="muted">
          Thêm bộ đề/tips hay bạn thu thập được: gắn thẻ theo dạng bài, kỹ năng
          hay giai đoạn thì tip tự hiện ở mọi buổi khớp thẻ; gắn vào một buổi
          riêng thì chỉ hiện ở buổi đó.
        </p>
        {resources.length > 0 && (
          <div style={{ display: 'grid', gap: '.4rem', marginBottom: '.6rem' }}>
            {resources.map((r) => renderResource(r, true))}
          </div>
        )}
        {tipOpenFor === 'kho' ? renderTipForm(null) : (
          <button
            type="button" className="btn btn-sm"
            onClick={() => { setTipOpenFor('kho'); setTipForm(EMPTY_TIP); }}
          >
            + Thêm tip / bộ đề
          </button>
        )}
      </div>

      <div className="btn-row" role="group" aria-label="Lọc theo thời gian">
        {([
          ['today', 'Hôm nay'],
          ['week', 'Tuần này'],
          ['all', 'Tất cả'],
        ] as [RangeFilter, string][]).map(([value, label]) => (
          <button
            key={value} type="button"
            className={`btn btn-sm ${range === value ? '' : 'secondary'}`}
            onClick={() => setRange(value)}
          >
            {label}
          </button>
        ))}
        <select
          aria-label="Lọc theo giai đoạn"
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value)}
        >
          <option value="all">Mọi giai đoạn</option>
          {SCHEDULE_PHASES.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>

      {byDate.length === 0 && (
        <div className="card">
          <p style={{ margin: 0 }}>
            {range === 'today'
              ? 'Hôm nay không có buổi nào trong lịch (lịch chạy 25/12/2026–24/6/2027).'
              : 'Không có buổi nào khớp bộ lọc này.'}
          </p>
        </div>
      )}

      {byDate.map(([date, sessions]) => (
        <div key={date}>
          <h2 style={{ marginTop: '1.2rem' }}>
            {sessions[0].weekday} {fmtDate(date)}
            {date === today && <span className="pill" style={{ marginLeft: '.5rem' }}>Hôm nay</span>}
          </h2>
          {sessions.map((session) => {
            const draft = draftOf(session);
            const recommended = recommendSets(session, sets);
            const sessionResources = resourcesFor(session);
            return (
              <div
                key={session.id} className="card"
                style={draft.done ? { opacity: 0.75 } : undefined}
              >
                <div style={{ display: 'flex', gap: '.6rem', alignItems: 'flex-start' }}>
                  <input
                    type="checkbox"
                    aria-label="Đánh dấu buổi này đã xong"
                    checked={draft.done}
                    disabled={savingId === session.id}
                    onChange={(e) => void saveProgress(session, { done: e.target.checked })}
                    style={{ marginTop: '.3rem', width: '1.2rem', height: '1.2rem' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <strong>{session.time}</strong>
                      <span className="pill">{session.phase}</span>
                      {session.questionTypes.map((t) => (
                        <span key={t} className="pill">{questionTypeName(t)}</span>
                      ))}
                      {session.part != null && (
                        <span className="pill">
                          {session.part <= 4 ? `Listening Section ${session.part}` : `Reading Passage ${session.part - 4}`}
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '.45rem 0' }}>{session.content}</p>

                    {recommended.length > 0 && (
                      <>
                        <p style={{ margin: '.45rem 0 .3rem', fontSize: '.9em', opacity: 0.85 }}>
                          Bài luyện cả section (nguồn đề ghi rõ từng bài, dính dạng khác vẫn làm trọn section):
                        </p>
                        <div className="btn-row">
                          {recommended.map((rec) => (
                            <Link
                              key={`${rec.set.id}:${rec.part ?? 'full'}`}
                              className="btn secondary btn-sm"
                              to={practiceLink(session, rec)}
                            >
                              ▶ Nguồn: {rec.set.title}
                              {rec.part != null ? ` — ${partLabel(rec.part)}` : ' — cả đề'}
                              {rec.partTotal != null ? ` (đủ ${rec.partTotal} câu` : ''}
                              {rec.typeCount != null && session.questionTypes.length
                                ? `, ${rec.typeCount} câu dạng này)`
                                : rec.partTotal != null
                                  ? ')'
                                  : ''}
                            </Link>
                          ))}
                        </div>
                      </>
                    )}
                    <div className="btn-row">
                      {session.skills.includes('writing') && (
                        <Link className="btn ghost btn-sm" to="/ielts/writing">✍️ Trang Viết</Link>
                      )}
                      {session.skills.includes('speaking') && (
                        <Link className="btn ghost btn-sm" to="/ielts/speaking">🎤 Trang Nói</Link>
                      )}
                      {session.skills.includes('vocabulary') && (
                        <Link className="btn ghost btn-sm" to="/vocabulary">📖 Từ vựng</Link>
                      )}
                      {session.kind === 'mock' && (
                        <Link className="btn ghost btn-sm" to="/mock">⏱️ Thi thử</Link>
                      )}
                    </div>

                    {sessionResources.length > 0 && (
                      <div style={{ display: 'grid', gap: '.35rem', margin: '.5rem 0' }}>
                        {sessionResources.map((r) => renderResource(r, false))}
                      </div>
                    )}

                    <div style={{ display: 'grid', gap: '.5rem', marginTop: '.6rem' }}>
                      <input
                        placeholder="Kết quả (band / số câu đúng)"
                        value={draft.result}
                        maxLength={200}
                        onChange={(e) => setDraft(session, { result: e.target.value })}
                        onBlur={() => { if (drafts[session.id]) void saveProgress(session); }}
                      />
                      <input
                        placeholder="Lỗi chính của buổi này"
                        value={draft.errorNote}
                        maxLength={1000}
                        onChange={(e) => setDraft(session, { errorNote: e.target.value })}
                        onBlur={() => { if (drafts[session.id]) void saveProgress(session); }}
                      />
                      <input
                        placeholder="Ghi chú"
                        value={draft.note}
                        maxLength={1000}
                        onChange={(e) => setDraft(session, { note: e.target.value })}
                        onBlur={() => { if (drafts[session.id]) void saveProgress(session); }}
                      />
                    </div>

                    {tipOpenFor === session.id ? renderTipForm(session) : (
                      <div className="btn-row">
                        <button
                          type="button" className="btn secondary btn-sm"
                          onClick={() => {
                            setTipOpenFor(session.id);
                            setTipForm({ ...EMPTY_TIP, attach: 'session' });
                          }}
                        >
                          + Thêm tip cho buổi này
                        </button>
                        {savingId === session.id && <span className="muted">Đang lưu…</span>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
