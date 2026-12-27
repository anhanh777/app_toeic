// Luyện Writing IELTS (Giai đoạn 1, v3) — IELTS-only.
// Đề mẫu (Task 1/Task 2), editor + đếm giờ + đếm từ, nộp bài, xem lại
// bài đã nộp. Chưa chấm AI — sẽ có ở Giai đoạn 2.
import { useEffect, useState } from 'react';
import { api, type WritingMarking, type WritingSubmission, type WritingTask } from '../api';
import { ErrorBox } from '../components';
import { wordCount } from '../exam';
import { fmtClock, useCountdown } from '../ielts-phase1';
import { ChartTable } from '../ielts-phase1';

/* Bai mau de doi chieu sau khi nop: hien nguyen van + cac diem can so
   voi bai cua minh (don vi, overview, cach chia nhom...). */
function ModelAnswer({ task, marking }: { task: WritingTask; marking?: WritingMarking | null }) {
  const answer = marking?.modelAnswer || task.modelAnswer;
  const notes = marking?.modelNotes?.length ? marking.modelNotes : task.modelNotes;
  if (!answer) return null;
  return (
    <div className="panel" style={{ marginTop: '.8rem' }}>
      <h3 style={{ marginTop: 0 }}>📝 Bài mẫu để đối chiếu</h3>
      {answer.split(/\n\s*\n/).map((para, i) => (
        <p key={i} style={{ margin: '.4rem 0' }}>{para}</p>
      ))}
      {!!notes?.length && (
        <>
          <p style={{ margin: '.8rem 0 .3rem' }}><strong>Đối chiếu với bài của bạn:</strong></p>
          <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
            {notes.map((n, i) => <li key={i} style={{ margin: '.2rem 0' }}>{n}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}

/* Ket qua cham gan theo bai nop: diem tong + 4 tieu chi + nhan xet. */
function MarkingView({ marking }: { marking: WritingMarking }) {
  const rows: [string, number | null | undefined][] = [
    ['Task Achievement', marking.taskAchievement],
    ['Coherence & Cohesion', marking.coherenceCohesion],
    ['Lexical Resource', marking.lexicalResource],
    ['Grammar', marking.grammar],
  ];
  return (
    <div className="panel" style={{ marginTop: '.8rem' }}>
      <h3 style={{ marginTop: 0 }}>🎯 Điểm chấm: {marking.overall.toFixed(1)}</h3>
      <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
        {rows.filter(([, v]) => v != null).map(([label, v]) => (
          <li key={label} style={{ margin: '.2rem 0' }}>{label}: <strong>{(v as number).toFixed(1)}</strong></li>
        ))}
      </ul>
      {marking.feedback && marking.feedback.split(/\n\s*\n/).map((para, i) => (
        <p key={i} style={{ margin: '.4rem 0' }}>{para}</p>
      ))}
    </div>
  );
}

export default function Writing() {
  const [tasks, setTasks] = useState<WritingTask[]>([]);
  const [subs, setSubs] = useState<WritingSubmission[]>([]);
  const [task, setTask] = useState<WritingTask | null>(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [running, setRunning] = useState(false);
  const minutes = task?.minutes ?? 20;
  const { left, reset } = useCountdown(minutes * 60, running, () => setRunning(false));

  const loadSubs = () => api.writingSubmissions().then(setSubs).catch(() => undefined);
  useEffect(() => {
    api.writingTasks().then(setTasks).catch(setError);
    loadSubs();
    // Quay lai tab thi tai lai bai nop: diem cham vua gan xong hien ngay,
    // khong phai tai lai ca trang.
    const onFocus = () => loadSubs();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const pick = (t: WritingTask) => {
    setTask(t); setContent(''); setSubmitted(false); setRunning(false); reset();
  };

  const submit = async () => {
    if (!task) return;
    setSaving(true); setError(null);
    try {
      await api.submitWriting({ taskId: task.id, content, durationSec: minutes * 60 - left });
      setSubmitted(true); setRunning(false);
      loadSubs();
    } catch (e) { setError(e); } finally { setSaving(false); }
  };

  const minWords = task?.type === 'task1' ? 150 : 250;

  return (
    <div>
      <div className="hero">
        <h1>✍️ Luyện Writing IELTS</h1>
        <p className="sub">Task 1 (20 phút, tối thiểu 150 từ) · Task 2 (40 phút, tối thiểu 250 từ). Đề mẫu — nội dung tự soạn, chưa phải đề thi thật.</p>
      </div>
      <ErrorBox error={error} />

      <div className="card">
        <h2>Chọn đề</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))' }}>
          {tasks.map(t => (
            <div key={t.id} className={`card part-card${task?.id === t.id ? ' selected' : ''}`} role="button" tabIndex={0}
              onClick={() => pick(t)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') pick(t); }}>
              <span className="pill">{t.type === 'task1' ? 'Task 1' : 'Task 2'}</span>
              {t.isSample && <span className="pill" style={{ marginLeft: '.3rem' }}>Đề mẫu</span>}
              <p style={{ margin: '.25rem 0 0' }}><strong>{t.title}</strong></p>
              <p className="muted" style={{ margin: 0 }}>{t.minutes} phút</p>
            </div>
          ))}
        </div>
        {!tasks.length && <p className="muted">Chưa có đề Writing mẫu.</p>}
      </div>

      {task && (
        <div className="card">
          <h2>{task.title} <span className="pill">{task.type === 'task1' ? 'Task 1' : 'Task 2'}</span></h2>
          <p>{task.prompt}</p>
          {task.chartData && <ChartTable data={task.chartData} />}
          <p>⏱️ Còn lại: <strong>{fmtClock(left)}</strong> · {wordCount(content)} từ (tối thiểu {minWords})</p>
          <div className="btn-row">
            <button className="btn btn-sm" disabled={running} onClick={() => setRunning(true)}>Bắt đầu làm bài</button>
          </div>
          <label htmlFor="writing-editor">Bài viết của bạn</label>
          <textarea id="writing-editor" rows={12} value={content} onChange={e => setContent(e.target.value)}
            placeholder="Viết bài của bạn ở đây…" />
          <div className="btn-row" style={{ marginTop: '.6rem' }}>
            <button className="btn" disabled={!content.trim() || saving} onClick={() => void submit()}>
              {saving ? 'Đang nộp…' : 'Nộp bài'}
            </button>
          </div>
          {submitted && <p style={{ color: 'var(--green-ink)' }}>✅ Đã nộp bài. Chưa chấm AI — tính năng này sẽ có sau.</p>}
          {(() => {
            const latest = subs.find(s => s.taskId === task.id);
            if (!submitted && !latest) {
              // Chua nop: bai mau van xem duoc nhung phai bam mo, tranh lo de.
              return task.modelAnswer ? (
                <details style={{ marginTop: '.8rem' }}>
                  <summary className="btn secondary" style={{ cursor: 'pointer', display: 'inline-block' }}>📝 Xem bài mẫu để đối chiếu</summary>
                  <ModelAnswer task={task} />
                </details>
              ) : null;
            }
            return (<>
              {latest?.marking && <MarkingView marking={latest.marking} />}
              <ModelAnswer task={task} marking={latest?.marking} />
            </>);
          })()}
        </div>
      )}

      <div className="card">
        <h2>Bài đã nộp ({subs.length})</h2>
        {!subs.length && <p className="muted">Chưa có bài nộp nào.</p>}
        {subs.map(s => (
          <div key={s.id} className="panel" style={{ marginBottom: '.5rem' }}>
            <p style={{ margin: '.1rem 0' }}>
              <strong>{s.taskId}</strong> · {s.wordCount ?? wordCount(s.content)} từ
              {s.createdAt ? ` · ${new Date(s.createdAt).toLocaleDateString('vi-VN')}` : ''}
              {s.isBaseline ? ' · Bài mẫu chẩn đoán' : ''}
            </p>
            {!s.marking && <p className="muted" style={{ margin: '.1rem 0' }}>Chưa có điểm chấm — gửi bài cho mình chấm, điểm và bài mẫu sẽ hiện ngay tại đây.</p>}
            <details><summary>Xem bài viết</summary><p style={{ whiteSpace: 'pre-wrap' }}>{s.content}</p></details>
            {s.marking && <MarkingView marking={s.marking} />}
            {(() => { const t = tasks.find(x => x.id === s.taskId); return t ? <ModelAnswer task={t} marking={s.marking} /> : null; })()}
          </div>
        ))}
      </div>
    </div>
  );
}
