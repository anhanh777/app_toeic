// Luyện tập theo Part — dạng danh sách liền mạch như tờ đề thi:
// LUYỆN HẾT câu của Part (không giới hạn số lượng): toàn bộ câu của Part
// đó — trong 1 đề hoặc toàn ngân hàng — nằm trong 1 tờ giấy (.paper),
// hoặc luyện cả đề không bấm giờ (?part=all, IELTS): toàn bộ câu của đề
// (80 câu), có tiêu đề từng Section/Passage. IELTS Reading chia đôi màn
// hình (đoạn văn trái, câu hỏi phải, màn hình rộng) + thanh số câu ở dưới.
// các câu nối tiếp nhau bằng đường kẻ mảnh; mặc định chấm điểm theo
// từng câu ngay sau khi bấm "Nộp đáp án" của câu đó (giữ nguyên API
// practiceAnswer, XP, ghi câu sai), hoặc chọn "Làm xong mới chấm" ở đầu
// trang để làm hết rồi bấm "Nộp tất cả" chấm 1 lượt (câu chưa làm tính
// sai, không gọi API). Người học được làm các câu theo thứ tự bất kỳ. Part 1/2
// (TOEIC) vẫn ẨN chữ trước khi trả lời từng câu (đúng đề thi thật), chỉ
// hiện lại sau khi đã nộp đáp án.
// IELTS: Section N (Listening, part 1–4) / Passage N (Reading, part 5–7),
// đủ dạng câu hỏi (T/F/NG, Y/N/NG, matching, điền từ có giới hạn số từ).
import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { LoadingLine } from '../uiSettings';
import { api, type DictionaryEntry, type Question } from '../api';
import { ErrorBox, ListeningAudio, PassageWithBlanks, QuestionPalette, QuestionText, confirmDialog, partName, type BlankState, type PaletteItemState } from '../components';
import { WordText, saveWordFromLookup, useSavedWords } from '../wordLookup';
import { isFillIn, isMultiAnswer, paperNumbersFor, parseSelectedLabels, partLabel, questionTypeName, realQuestionNumber, stripLeadingNumber, useExam, useTextSize, fillInWordCount } from '../exam';
import { IeltsAnswerControl, IeltsMatchingBoard, IeltsNotesBlock, FlagButton, splitGroupSegments } from '../ielts-ui';
import { clearHighlights, getHighlightCount, highlightSelection, highlightSupported, IeltsNotePanel, IeltsToolsBar, useIeltsNotes } from '../ielts-tools';
import { RootCausePicker, fmtClock, skillOfPart } from '../ielts-phase1';
import { stopSpeak, ttsTextFor } from '../tts';
import { recordExposureForText } from '../vocabExposure';

type AnswerResult = { correct: boolean; correctLabel: string; correctText?: string; explanation?: string; transcript?: string; xpAwarded?: number; marks?: number; maxMarks?: number };

// Box dịch nhanh (Google Dịch, miễn phí, không cần key): gõ chữ rồi bấm
// Dịch — gọi thẳng endpoint public của Google từ trình duyệt người dùng.
// Endpoint này không chính thức nên thỉnh thoảng Google chặn (429); khi đó
// hiện nút mở Google Dịch với sẵn chữ đã gõ.
// Tra 1 từ tiếng Anh thì có nút "＋ Lưu vào từ vựng": nghĩa lấy đúng bản
// dịch Google vừa hiện, phiên âm/từ loại/ví dụ lấy thêm từ tra từ điển
// (cùng luồng với popup tra từ trong bài đọc); từ điển lỗi thì vẫn lưu
// chay từ + nghĩa.
function TranslateBox() {
  const [text, setText] = useState('');
  const [from, setFrom] = useState<'en' | 'vi'>('en');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const savedWords = useSavedWords();
  const to = from === 'en' ? 'vi' : 'en';
  // Từ để lưu: chỉ khi chiều Anh→Việt và gõ đúng 1 từ (không có khoảng
  // trắng); cụm từ/câu không lưu vào từ vựng được.
  const word = text.trim().replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
  const canSave = from === 'en' && !!result && word !== '' && !/\s/.test(word);
  const alreadySaved = canSave && savedWords.has(word.toLowerCase());
  async function saveWord() {
    if (!canSave || saving || alreadySaved) return;
    setSaving(true); setSaveFailed(false);
    try {
      let entry: DictionaryEntry = { word, meaning_vi: result };
      try {
        const d = await api.dictionaryLookup(word);
        entry = { ...d, word, meaning_vi: result };
      } catch { /* tra từ điển lỗi thì lưu chay từ + nghĩa Google */ }
      await saveWordFromLookup(entry);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }
  async function doTranslate() {
    const q = text.trim();
    if (!q || loading) return;
    setLoading(true); setFailed(false); setSaveFailed(false); setResult('');
    try {
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: unknown = await res.json();
      const segs = Array.isArray(data) ? (data[0] as unknown[]) : [];
      const out = segs.map(s => (Array.isArray(s) && typeof s[0] === 'string' ? s[0] : '')).join('');
      if (!out) throw new Error('empty');
      setResult(out);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  const openGoogle = `https://translate.google.com/?sl=${from}&tl=${to}&text=${encodeURIComponent(text.trim())}&op=translate`;
  return (
    <div className="room-side-block room-side-translate">
      <h3 className="room-side-title">🌐 Dịch nhanh</h3>
      <div className="translate-lang">
        <span>{from === 'en' ? 'Tiếng Anh' : 'Tiếng Việt'}</span>
        <button type="button" className="btn btn-sm secondary" title="Đổi chiều dịch" aria-label="Đổi chiều dịch"
          onClick={() => { setFrom(from === 'en' ? 'vi' : 'en'); setResult(''); setFailed(false); }}>⇄</button>
        <span>{to === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'}</span>
      </div>
      <textarea value={text} onChange={e => setText(e.target.value)} rows={2}
        placeholder={from === 'en' ? 'Gõ tiếng Anh cần dịch…' : 'Gõ tiếng Việt cần dịch…'} aria-label="Chữ cần dịch"
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void doTranslate(); } }} />
      <button type="button" className="btn btn-sm" disabled={loading || !text.trim()} onClick={() => void doTranslate()}>
        {loading ? 'Đang dịch…' : 'Dịch'}
      </button>
      {result && <div className="translate-result">{result}</div>}
      {result && canSave && (
        alreadySaved ? (
          <div className="translate-saved">✓ Đã có trong từ vựng</div>
        ) : (
          <button type="button" className="btn btn-sm secondary" disabled={saving} onClick={() => void saveWord()}>
            {saving ? 'Đang lưu…' : '＋ Lưu vào từ vựng'}
          </button>
        )
      )}
      {saveFailed && <div className="translate-error">Không lưu được, thử lại sau nhé.</div>}
      {failed && (
        <div className="translate-error">
          Google chặn tạm thời, không dịch được trong box.
          <a href={openGoogle} target="_blank" rel="noreferrer">Mở Google Dịch →</a>
        </div>
      )}
    </div>
  );
}

type PracticeSummary = {
  kind: 'full' | 'wrong';
  correct: number;
  total: number;
  wrongIds: string[];
  complete: boolean;
  recordedRuns?: number;
};

function newPracticeRunKey(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `run-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export default function PracticeSession() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  // Luyện cả đề không bấm giờ (IELTS, từ hộp thoại chọn chế độ):
  // ?part=all — toàn bộ câu của đề, không lọc theo Part. Ngược lại thì
  // luyện 1 Part như trước (mặc định Part 5 nếu thiếu tham số).
  const partParam = params.get('part');
  const isFullPractice = partParam === 'all';
  const part = isFullPractice ? 0 : Number(partParam || 5);
  const { exam: ctxExam } = useExam();
  const qExam = params.get('exam');
  const exam = qExam === 'ielts' || qExam === 'toeic' ? qExam : ctxExam ?? 'toeic';
  const isIelts = exam === 'ielts';
  // Luyện HẾT câu của Part (không giới hạn số lượng): lấy toàn bộ qua
  // phân trang. Tham số count cũ trên URL (nếu còn từ link cũ) được bỏ qua.
  const testSetId = params.get('testSetId') || undefined;
  // On cau sai ngay tu ket qua thi thu: ?attemptId=..&wrongOnly=1 — tai
  // ket qua bai thi (backend chi tra cho chu bai/admin), loc cau sai +
  // chua lam, lam lai ngay trong buoi nay (runKind='wrong').
  const attemptIdParam = Number(params.get('attemptId') || 0);
  const wrongOnlyAttemptId = params.get('wrongOnly') === '1' && attemptIdParam > 0 ? attemptIdParam : null;
  // Mở từ trang Lịch ôn IELTS (?scheduleSession=s001): làm xong tự lưu
  // kết quả + tick buổi học đó, khỏi ghi tay lại.
  const scheduleSessionParam = params.get('scheduleSession') || '';
  const scheduleSessionId = /^s\d{3}$/.test(scheduleSessionParam) ? scheduleSessionParam : null;
  // Thoat / xong bai -> danh sach chon de cua Part dang luyen (khong quay
  // lai trang chi tiet de vua lam, tranh bam Part lai ra dung de cu).
  const exitTarget = isFullPractice ? '/practice' : `/practice/part/${part}?exam=${exam}`;
  const [testSetTitle, setTestSetTitle] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  // Chọn đáp án + kết quả chấm lưu theo id câu (mỗi câu chấm độc lập).
  const [selectedById, setSelectedById] = useState<Record<string, string>>({});
  const [resultById, setResultById] = useState<Record<string, AnswerResult>>({});
  // Đang chờ API chấm câu nào (nút Nộp của câu đó hiện spinner + khóa
  // lại) và đang chấm tất cả (nút Nộp tất cả hiện tiến độ từng câu).
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [submittingAll, setSubmittingAll] = useState(false);
  const [submitAllProgress, setSubmitAllProgress] = useState<{ done: number; total: number } | null>(null);
  // IELTS-only: đánh dấu đoán mò + mã nguyên nhân gốc đã ghi (theo id câu).
  // Giải thích bị ẨN ở UI cho tới khi ghi xong nguyên nhân (xem renderQuestion).
  const [guessedById, setGuessedById] = useState<Record<string, boolean>>({});
  const [causeById, setCauseById] = useState<Record<string, string>>({});
  // Phòng nghe kiểu YouPass: câu được đánh dấu (theo id câu) + câu đang làm
  // (để highlight trên thanh số câu) — chỉ lưu trong phiên luyện.
  const [flaggedById, setFlaggedById] = useState<Record<string, boolean>>({});
  const [currentId, setCurrentId] = useState<string | null>(null);
  // Đồng hồ đếm lên lúc luyện tập (IELTS-only, kiểu YouPass).
  const [elapsed, setElapsed] = useState(0);
  // Công cụ luyện tập (IELTS-only): ghi chú theo câu (lưu localStorage)
  // + panel ghi chú + vùng tờ đề (để highlight chỉ tô chữ trong đề).
  const { notesById, setNote } = useIeltsNotes();
  const [notePanelOpen, setNotePanelOpen] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  // Số đoạn chữ đang tô vàng — nút "Xóa highlight" chỉ hiện khi > 0.
  const [hlCount, setHlCount] = useState(0);
  const doHighlight = () => {
    if (highlightSelection(paperRef.current)) setHlCount(getHighlightCount());
  };
  const doClearHighlights = () => {
    clearHighlights();
    setHlCount(0);
  };
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  // Luong moi: ket qua nam ngay trong buoi luyen (khong nhay sang man
  // hinh trong rieng). runKind='wrong' la dang lam lai chi cac cau sai /
  // chua lam cua luot vua xong; activeQuestionIds loc to de theo subset do.
  const [runKind, setRunKind] = useState<'full' | 'wrong'>('full');
  const [activeQuestionIds, setActiveQuestionIds] = useState<string[] | null>(null);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  const [recordingCompletion, setRecordingCompletion] = useState(false);
  const [completionError, setCompletionError] = useState('');
  const runKeyRef = useRef(newPracticeRunKey());
  const completionAttemptedKeyRef = useRef('');
  const typeFilteredRunRef = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  // Chế độ chấm: 'instant' (chấm từng câu ngay sau khi nộp, như trước)
  // hoặc 'submit-all' (làm hết rồi bấm "Nộp tất cả" mới chấm 1 lượt).
  // Mặc định instant; khóa chọn chế độ ngay khi đã chọn đáp án đầu tiên.
  const [gradingMode, setGradingMode] = useState<'instant' | 'submit-all'>('instant');
  // submit-all: true sau khi đã nộp cả bài (kể cả câu chưa làm — tính sai).
  const [submittedAll, setSubmittedAll] = useState(false);
  // Audio cấp Part (Part 1–4): fallback khi câu/đoạn chưa có audio riêng.
  // Tải thất bại (backend chưa có endpoint) thì bỏ qua, fallback về {}.
  const [partMedia, setPartMedia] = useState<Record<number, string>>({});
  // Đã tải xong part-media hay chưa — để quyết định "1 nút cả Part" hay
  // "nút từng câu" rồi mới render, tránh nhấp nháy đổi dạng giữa chừng.
  const [partMediaLoaded, setPartMediaLoaded] = useState(false);
  // Cỡ chữ luyện (A- / A+), lưu localStorage.
  const { level: textLevel } = useTextSize();

  useEffect(() => {
    setLoading(true);
    setPartMediaLoaded(false);
    // Đổi buổi luyện (part / đề / exam) thì reset chế độ chấm về mặc định.
    setGradingMode('instant');
    setSubmittedAll(false);
    setElapsed(0);
    setCurrentId(null);
    setSelectedById({});
    setResultById({});
    setGuessedById({});
    setCauseById({});
    setFlaggedById({});
    setFinished(false);
    setRunKind('full');
    setActiveQuestionIds(null);
    setSummary(null);
    setCompletionError('');
    runKeyRef.current = newPracticeRunKey();
    completionAttemptedKeyRef.current = '';
    typeFilteredRunRef.current = false;
    if (testSetId) api.testSet(testSetId).then(t => setTestSetTitle(t.title)).catch(() => undefined);
    // Luyện cả đề (part = 0) vẫn có Listening nên vẫn tải audio cấp Part.
    if (part <= 4) {
      (testSetId ? api.partMedia(testSetId) : Promise.resolve<Record<number, string>>({}))
        .then(setPartMedia)
        .catch(() => setPartMedia({}))
        .finally(() => setPartMediaLoaded(true));
    }
    const loadQuestions = api.questionsAll(isFullPractice ? undefined : part, testSetId, exam).then(setQuestions);
    const loadWrong = wrongOnlyAttemptId
      ? api.testResult(wrongOnlyAttemptId).then((r) => {
          const ids = (r.detail ?? []).filter((d) => d.correct !== true).map((d) => d.questionId);
          const fallback = r.wrongQuestionIds ?? [];
          setActiveQuestionIds(ids.length ? ids : fallback);
          setRunKind('wrong');
        })
      : Promise.resolve();
    Promise.all([loadQuestions, loadWrong]).catch(setError).finally(() => setLoading(false));
    return () => stopSpeak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part, testSetId, exam, wrongOnlyAttemptId]);

  // Exposure (phuong phap 4b): ghi nhan cac tu trong "Tu cua toi" xuat
  // hien trong de vua tai — 1 lan moi luot vao phong (key theo
  // part/de/exam), chay ngam, khong doi giao dien hay hanh vi phong thi.
  const exposureKeyRef = useRef('');
  useEffect(() => {
    if (loading || !questions.length) return;
    const key = `${exam}|${testSetId ?? ''}|${part}`;
    if (exposureKeyRef.current === key) return;
    exposureKeyRef.current = key;
    const text = questions.map((q) => [q.passageText, q.content].filter(Boolean).join('\n')).join('\n');
    void recordExposureForText(text);
  }, [loading, questions, exam, testSetId, part]);

  // Ý 2 (IELTS-only): luyện theo dạng câu hỏi — ?questionType=... trên URL
  // (nối từ gợi ý luyện tiếp ở trang Thống kê, đợt 3) hoặc chọn trong
  // dropdown ở đầu trang. Lọc client-side trên câu hỏi đã tải (cùng mẫu
  // Today.tsx); đáp án/kết quả đã làm giữ nguyên theo id câu khi đổi lọc.
  const typeParam = params.get('questionType') || '';
  const [typeFilter, setTypeFilter] = useState(typeParam);
  useEffect(() => { setTypeFilter(typeParam); if (typeParam) typeFilteredRunRef.current = true; }, [typeParam]);

  // Phím tắt công cụ (IELTS-only, chỉ ở phòng Luyện tập): H = tô vàng đoạn
  // chữ đang bôi đen, N = mở ghi chú câu đang làm. Không bắt phím khi đang
  // gõ trong ô nhập/textarea/select. Rời trang thì xóa highlight.
  useEffect(() => {
    if (!isIelts) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'h' || e.key === 'H') {
        if (highlightSelection(paperRef.current)) { setHlCount(getHighlightCount()); e.preventDefault(); }
      } else if (e.key === 'n' || e.key === 'N') {
        setNotePanelOpen(true);
        e.preventDefault();
      } else if (e.key === 'Escape') {
        setNotePanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearHighlights();
    };
  }, [isIelts]);

  // Đồng hồ đếm lên: chạy khi đã tải xong câu hỏi và chưa kết thúc buổi.
  useEffect(() => {
    if (loading || finished || !questions.length) return;
    const t = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [loading, finished, questions.length]);

  // Thanh số câu theo dõi câu đang nhìn thấy (scroll-spy) — lúc mở bài
  // và khi cuộn, số của câu trong vùng nhìn sẽ sáng lên. Trước đây
  // currentId chỉ đổi khi bấm/chọn đáp án nên lúc mới mở không có số nào
  // sáng. Mỗi đơn vị câu đều mang id `q-<id>` (câu lẻ, dòng ghi chú,
  // hàng matching) nên quan sát chung 1 selector được.
  // (Đặt trước các early return để không vi phạm thứ tự hook.)
  useEffect(() => {
    if (loading) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[id^="q-"]'));
    if (els.length === 0) return;
    const obs = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting);
      if (visible.length === 0) return;
      visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      setCurrentId(visible[0].target.id.slice(2));
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [loading, questions, typeFilter]);

  // Chọn đáp án cho 1 câu (mọi dạng điều khiển đều qua đây) + ghi nhận
  // câu đang làm để highlight trên thanh số câu.
  const selectAnswer = (q: Question, v: string) => {
    setSelectedById(m => ({ ...m, [q.id]: v }));
    setCurrentId(q.id);
  };
  const toggleFlag = (q: Question) => setFlaggedById(m => ({ ...m, [q.id]: !m[q.id] }));
  const availableTypes = [...new Set(questions.map(q => q.questionType || 'multiple_choice'))];
  const baseQuestions = isIelts && typeFilter
    ? questions.filter(q => (q.questionType || 'multiple_choice') === typeFilter)
    : questions;
  const visibleQuestions = activeQuestionIds && !finished
    ? baseQuestions.filter(q => activeQuestionIds.includes(q.id))
    : baseQuestions;
  // Điểm tính trực tiếp từ kết quả của các câu ĐANG HIỆN (đã lọc) — không
  // giữ state riêng để khỏi lệch khi đổi bộ lọc. Nộp tất cả rồi thì câu
  // chưa làm cũng tính là đã làm (sai).
  const doneCount = submittedAll ? visibleQuestions.length : visibleQuestions.filter(q => resultById[q.id]).length;
  const correctCount = visibleQuestions.filter(q => resultById[q.id]?.correct).length;
  // Số thật trong đề của từng câu — tính trên TOÀN BỘ câu hỏi, không phải
  // danh sách đã lọc (lọc theo dạng không được làm lệch số câu). Câu gộp
  // list_selection chiếm 2–3 số nên label hiển thị dạng khoảng "11–12",
  // còn n (số bắt đầu) dùng cho stripLeadingNumber/thông báo lỗi.
  const paperNumbers = paperNumbersFor(exam, questions);
  const trueNumberById: Record<string, number> = {};
  const trueLabelById: Record<string, string> = {};
  paperNumbers.forEach((v, id) => { trueNumberById[id] = v.n; trueLabelById[id] = v.label; });

  // Luyện 1 Part: isListening theo Part đó. Luyện cả đề: nghe/đọc tính theo
  // từng câu (q.part) — xem usePartAudioFor + renderQuestion.
  const isListening = !isFullPractice && part <= 4;
  // 1 nút nghe DUY NHẤT cho cả Part: khi có file audio cấp Part cho Part
  // đó. (Ở phòng luyện, part-media chỉ tải khi có testSetId nên điều
  // kiện này hiện tương đương với cũ — giữ cùng ngữ nghĩa với phòng
  // thi thử, nơi thi mini không kèm đề vẫn có part-media của đề ngẫu
  // nhiên backend đã chọn.) Đề chưa có audio Part (hoặc luyện theo
  // Part không kèm đề) thì giữ nút nghe từng câu như cũ.
  // Luyện cả đề: mỗi Listening Part có 1 nút riêng (xem renderPaper).
  const usePartAudioFor = (p: number) => p <= 4 && !!partMedia[p];
  const usePartAudio = isListening && usePartAudioFor(part);
  // Audio thật để nghe cho 1 câu: file audio của câu, file audio cấp Part,
  // hoặc (TOEIC) transcript thật để đọc TTS. IELTS không dùng TTS (đọc
  // transcript thì lộ nội dung bài nghe) nên chỉ tính file audio thật.
  // Câu không có audio thật thì KHÔNG vẽ player từng câu nữa (trước đây
  // mỗi câu vẽ 1 hộp audio-missing chết) — xem thông báo thiếu audio ở
  // đầu Part (dưới đây + trong renderPaper khi luyện cả đề).
  const hasPlayableAudio = (q: Question) =>
    !!q.audioUrl || !!partMedia[q.part] || (exam === 'toeic' && !!ttsTextFor(q));
  // Part có audio thật để nghe không (để quyết định hiện thông báo thiếu audio).
  const partHasAudio = (p: number) =>
    !!partMedia[p] || questions.some(q => q.part === p && hasPlayableAudio(q));
  // IELTS: đề chưa có audio (VD đề mẫu TS-024) — không render nút nghe hỏng,
  // chỉ hiện ghi chú và cho làm bài bình thường. Đề chẩn đoán TS-028 đã có
  // audio cấp Part. Cũng không dùng TTS đọc transcript cho IELTS (đọc trước
  // thì lộ nội dung bài nghe).
  const ieltsNoAudio = isIelts && partMediaLoaded && !questions.some(q => q.audioUrl)
    && (isFullPractice
      ? ![1, 2, 3, 4].some(p => partMedia[p])
      : isListening && !partMedia[part]);

  // Câu chỉ-nghe (Part 1/2 TOEIC): toàn bộ phương án đều rỗng nội dung
  // (chỉ có nhãn) — người học chỉ nghe audio rồi chọn chữ cái.
  const isListeningOnly = (q: Question) =>
    exam === 'toeic' &&
    (q.part === 1 || q.part === 2) &&
    q.options.length > 0 &&
    q.options.every(o => !o.content || !o.content.trim());

  // Đếm số lần mỗi tiêu đề được chọn (matching_headings) để cảnh báo khi
  // 2 câu trong cùng 1 passage chọn trùng 1 tiêu đề — chỉ tính câu đang
  // hiện (câu bị lọc ẩn không gây cảnh báo nhầm).
  const headingCounts: Record<string, number> = {};
  visibleQuestions.forEach(q => {
    if (q.questionType === 'matching_headings') {
      const v = selectedById[q.id];
      if (v) headingCounts[v] = (headingCounts[v] ?? 0) + 1;
    }
  });

  // Tự lưu kết quả vào buổi Lịch ôn khi làm xong section (bấm Xem kết quả
  // hoặc nộp tất cả). Ghi nối thêm vào ô Kết quả của buổi, giữ nguyên lỗi
  // chính/ghi chú đã ghi tay, và tick buổi là đã xong.
  const [scheduleSaved, setScheduleSaved] = useState(false);
  const scheduleSavedKeyRef = useRef<string>('');
  useEffect(() => {
    if (!scheduleSessionId || !isIelts || !doneCount || runKind !== 'full') return;
    if (!finished && !submittedAll) return;
    const where = isFullPractice ? 'cả đề' : partLabel(part, exam);
    const line = `${testSetTitle || 'Đề luyện'} — ${where}: ${correctCount}/${doneCount} câu đúng`;
    const key = `${scheduleSessionId}|${line}`;
    if (scheduleSavedKeyRef.current === key) return;
    scheduleSavedKeyRef.current = key;
    void (async () => {
      try {
        const state = await api.ieltsScheduleState();
        const prev = state.progress.find((x) => x.sessionId === scheduleSessionId);
        const prevResult = prev?.result?.trim() || '';
        const result = prevResult.includes(line)
          ? prevResult
          : (prevResult ? `${prevResult}; ${line}` : line).slice(0, 200);
        await api.saveIeltsScheduleProgress(scheduleSessionId, {
          done: true,
          result,
          errorNote: prev?.errorNote || '',
          note: prev?.note || '',
        });
        setScheduleSaved(true);
      } catch {
        scheduleSavedKeyRef.current = '';
      }
    })();
  }, [scheduleSessionId, isIelts, finished, submittedAll, doneCount, correctCount, testSetTitle, isFullPractice, part, exam, runKind]);

  const submit = async (q: Question) => {
    const selected = selectedById[q.id];
    // Đã chấm rồi thì không chấm lại (nút cũng đã bị khóa, đây là chốt chặn).
    if (!selected || resultById[q.id]) return;
    // Câu điền từ: chặn ngay ở client khi vượt giới hạn số từ (backend
    // cũng trả 400 vuot_gioi_han_tu nếu lọt qua).
    if (isFillIn(q.questionType) && q.wordLimit != null && fillInWordCount(selected) > q.wordLimit) {
      setError(new Error(`Quá giới hạn số từ cho câu này (tối đa ${q.wordLimit} từ). Hãy rút gọn đáp án rồi nộp lại.`));
      return;
    }
    try {
      setSubmittingId(q.id);
      const r = await api.practiceAnswer(q.id, selected, { wrongReview: runKind === 'wrong', fullPractice: isFullPractice && runKind !== 'wrong' && !typeFilter });
      setResultById(m => ({ ...m, [q.id]: r }));
    } catch (e) { setError(e); } finally { setSubmittingId(null); }
  };

  // Số thật trong đề của 1 câu (để báo lỗi giới hạn từ đúng câu).
  const questionNumber = (target: Question) => trueNumberById[target.id] ?? realQuestionNumber(exam, target.part, 1);
  const questionLabel = (target: Question) => trueLabelById[target.id] ?? `${questionNumber(target)}`;

  const buildSummary = (kind: 'full' | 'wrong', qs: Question[]): PracticeSummary => {
    const wrongIds = qs.filter(q => !resultById[q.id]?.correct).map(q => q.id);
    const done = submittedAll ? qs.length : qs.filter(q => resultById[q.id]).length;
    return {
      kind,
      correct: qs.filter(q => resultById[q.id]?.correct).length,
      total: qs.length,
      wrongIds,
      complete: qs.length > 0 && done >= qs.length,
    };
  };

  const showSummary = (kind: 'full' | 'wrong', qs: Question[]) => {
    stopSpeak();
    setSummary(buildSummary(kind, qs));
    setFinished(true);
  };

  // Cham xong toan bo phan dang hien thi tu hien tong ket ngay trong buoi
  // (instant: cau cuoi vua cham; submit-all: vua nop xong; on cau sai:
  // subset vua cham het). To de van nam duoi panel tong ket de xem lai.
  useEffect(() => {
    if (loading || finished || submittingAll || !visibleQuestions.length) return;
    const allGraded = submittedAll || visibleQuestions.every(q => resultById[q.id]);
    if (allGraded) showSummary(runKind, visibleQuestions);
    // showSummary doc resultById/submittedAll hien tai; chi kich hoat khi
    // cac gia tri nay doi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, finished, submittingAll, visibleQuestions, resultById, submittedAll, runKind]);

  useEffect(() => {
    if (finished) summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [finished]);

  const canRecordCompletion = !!(
    summary?.kind === 'full' && summary.complete && testSetId && !typeFilter && !typeFilteredRunRef.current
  );

  const recordCompletion = async () => {
    if (!canRecordCompletion || !testSetId) return;
    const key = runKeyRef.current;
    if (completionAttemptedKeyRef.current === key) return;
    completionAttemptedKeyRef.current = key;
    setRecordingCompletion(true);
    setCompletionError('');
    try {
      const unansweredIds = questions.filter(q => !selectedById[q.id]).map(q => q.id);
      const result = await api.completePracticeSession({
        testSetId,
        part,
        exam,
        unansweredIds,
        durationSec: elapsed,
        idempotencyKey: key,
      });
      if (runKeyRef.current === key) {
        setSummary(cur => cur ? { ...cur, recordedRuns: result.stats?.completedRuns } : cur);
      }
    } catch {
      if (runKeyRef.current === key) {
        completionAttemptedKeyRef.current = '';
        setCompletionError('Chưa lưu được lượt luyện này. Bấm thử lưu lại nhé.');
      }
    } finally {
      setRecordingCompletion(false);
    }
  };

  useEffect(() => {
    if (finished && canRecordCompletion) void recordCompletion();
    // recordCompletion tu chong trung bang run key + idempotency server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, canRecordCompletion]);

  const retryFullPart = () => {
    stopSpeak();
    setSelectedById({});
    setResultById({});
    setGuessedById({});
    setCauseById({});
    setFlaggedById({});
    setSubmittedAll(false);
    setFinished(false);
    setSummary(null);
    setActiveQuestionIds(null);
    setRunKind('full');
    setElapsed(0);
    setCurrentId(null);
    setCompletionError('');
    runKeyRef.current = newPracticeRunKey();
    completionAttemptedKeyRef.current = '';
    typeFilteredRunRef.current = !!typeFilter;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const redoWrongQuestions = () => {
    const ids = summary?.wrongIds || [];
    if (!ids.length) return;
    stopSpeak();
    const idSet = new Set(ids);
    const drop = <T,>(record: Record<string, T>) => Object.fromEntries(
      Object.entries(record).filter(([id]) => !idSet.has(id))
    ) as Record<string, T>;
    setSelectedById(drop);
    setResultById(drop);
    setGuessedById(drop);
    setCauseById(drop);
    setActiveQuestionIds(ids);
    setRunKind('wrong');
    setGradingMode('instant');
    setSubmittedAll(false);
    setFinished(false);
    setSummary(null);
    setElapsed(0);
    setCurrentId(ids[0] || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Nộp tất cả (chế độ 'submit-all'): chấm lần lượt từng câu đã làm theo
  // thứ tự trong đề; câu chưa làm KHÔNG gọi API (backend trả 400 với đáp
  // án MC rỗng) mà tính là sai. Lỗi giữa chừng thì dừng lại, các câu đã
  // chấm vẫn giữ kết quả, bấm lại để chấm nốt phần còn lại.
  const submitAll = async () => {
    if (submittedAll) return;
    // Chỉ chấm các câu ĐANG HIỆN (đã lọc theo dạng) — câu bị lọc ẩn giữ
    // nguyên đáp án đã chọn, chấm khi chuyển lại bộ lọc đó.
    const answered = visibleQuestions.filter(q => selectedById[q.id]);
    if (!answered.length) return;
    const unanswered = visibleQuestions.length - answered.length;
    if (unanswered > 0 && !(await confirmDialog({ title: `Còn ${unanswered} câu chưa làm, vẫn nộp?`, confirmText: 'Nộp', cancelText: 'Để sau' }))) return;
    // (a) Kiểm tra giới hạn số từ cho TẤT CẢ câu điền từ đã làm TRƯỚC
    // khi nộp câu nào — vượt thì báo lỗi (ghi rõ số câu) và dừng hẳn.
    for (const q of answered) {
      if (isFillIn(q.questionType) && q.wordLimit != null && fillInWordCount(selectedById[q.id]) > q.wordLimit) {
        setError(new Error(`Câu ${questionLabel(q)} quá giới hạn số từ (tối đa ${q.wordLimit} từ). Hãy rút gọn đáp án rồi nộp lại.`));
        return;
      }
    }
    // (b) Chấm tuần tự theo thứ tự trong đề.
    const nextResults: Record<string, AnswerResult> = {};
    setSubmittingAll(true);
    setSubmitAllProgress({ done: 0, total: answered.length });
    try {
      let graded = 0;
      for (const q of answered) {
        const already = resultById[q.id];
        if (already) {
          nextResults[q.id] = already;
          graded += 1;
          setSubmitAllProgress({ done: graded, total: answered.length });
          continue;
        }
        try {
          const r = await api.practiceAnswer(q.id, selectedById[q.id], { wrongReview: runKind === 'wrong', fullPractice: isFullPractice && runKind !== 'wrong' && !typeFilter });
          nextResults[q.id] = r;
        } catch (e) {
          const merged = { ...resultById, ...nextResults };
          setResultById(merged);
          setError(e);
          return;
        }
        graded += 1;
        setSubmitAllProgress({ done: graded, total: answered.length });
      }
      // (b2) Câu chưa làm: hiện đáp án đúng + giải thích (reveal —
      // backend không ghi attempt/câu sai/XP). Lỗi thì bỏ qua, câu đó
      // giữ nguyên dòng "Chưa làm".
      for (const q of visibleQuestions) {
        if (selectedById[q.id] || nextResults[q.id]) continue;
        try {
          const r = await api.practiceAnswer(q.id, '', { reveal: true });
          nextResults[q.id] = r;
        } catch {
          // giữ nguyên "Chưa làm"
        }
      }
      // (c) Xong: câu chưa làm tính là sai (done = tổng số câu đang hiện).
      setResultById(m => ({ ...m, ...nextResults }));
      setSubmittedAll(true);
    } finally {
      setSubmittingAll(false);
      setSubmitAllProgress(null);
    }
  };

  if (loading || ((isListening || isFullPractice) && !!testSetId && !partMediaLoaded)) return <LoadingLine location="page" text="Đang tải câu hỏi…" />;
  if (!questions.length) return <div><ErrorBox error={error} /><p>{isFullPractice ? 'Chưa có câu hỏi trong đề này.' : <>Chưa có câu hỏi cho {isIelts ? partLabel(part, exam) : `Part ${part}`} này.</>} <Link className="btn secondary btn-sm" to={exitTarget}>Quay lại chọn đề</Link></p></div>;
  if (!visibleQuestions.length) return (
    <div>
      <ErrorBox error={error} />
      <p>Không có câu dạng <strong>{questionTypeName(typeFilter)}</strong> trong {isFullPractice ? 'đề này' : `${partLabel(part, exam)} của đề này`}.</p>
      <div className="btn-row">
        <button className="btn" onClick={() => setTypeFilter('')}>Hiện tất cả các dạng</button>
        <Link className="btn secondary" to={exitTarget}>Quay lại chọn đề</Link>
      </div>
    </div>
  );
  // Câu Reading trắc nghiệm: xếp 2 câu 1 hàng (lưới 2 cột), đáp án 1 dọc.
  const isDuoQuestion = (q: Question) => {
    const t = q.questionType || 'multiple_choice';
    return q.part >= 5 && (t === 'multiple_choice' || t === 'choosing_title') && !isListeningOnly(q);
  };

  // Nhóm các câu liên tiếp cùng 1 đoạn văn (Part 3/4/6/7) để đoạn chỉ hiện
  // 1 lần, các câu hỏi của đoạn nối tiếp ngay bên dưới — như tờ đề thi thật.
  // Số thứ tự n là SỐ THẬT trong đề (mốc đầu Part + vị trí trong Part),
  // không phải vị trí trong danh sách (luyện riêng Part 3 thì 1–39 sai,
  // số thật là 32–70).
  type Block = { key: string; part: number; passageText?: string; questions: { q: Question; n: number; label: string }[] };
  const blocks: Block[] = [];
  // Nhóm trên các câu ĐANG HIỆN; số câu n lấy từ trueNumberById (số thật
  // trong đề) để lọc theo dạng không làm lệch số.
  visibleQuestions.forEach((q) => {
    const n = trueNumberById[q.id] ?? realQuestionNumber(exam, q.part, 1);
    const label = trueLabelById[q.id] ?? `${n}`;
    const last = blocks[blocks.length - 1];
    const sameId = !!q.passageId && !!last && last.questions[0]?.q.passageId === q.passageId;
    const sameText = !!q.passageText && !!last && last.passageText === q.passageText;
    if ((sameId || sameText) && last) last.questions.push({ q, n, label });
    else blocks.push({ key: q.id, part: q.part, passageText: q.passageText, questions: [{ q, n, label }] });
  });

  // Transcript nghe IELTS: chỉ hiện 1 lần mỗi Section — dưới câu đầu
  // tiên của mỗi khối (passageId) trong danh sách câu đang hiện. Các
  // câu còn lại cùng Section chỉ hiện giải thích, không in lại transcript.
  const firstQuestionIds = new Set(blocks.map(b => b.questions[0].q.id));

  // Hàng nộp đáp án + checkbox đoán mò của 1 câu — dùng chung cho câu
  // render thường (renderQuestion) và câu trong khối ghi chú / bảng
  // matching (renderGradingStrip). Logic y hệt như trước khi tách.
  const renderSubmitRow = (q: Question) => {
    const result = resultById[q.id];
    const selected = selectedById[q.id] ?? '';
    const qType = q.questionType || 'multiple_choice';
    const overLimit = isFillIn(qType) && q.wordLimit != null && fillInWordCount(selected) > q.wordLimit;
    return (
      <>
        {/* Chế độ instant: nút "Nộp đáp án" từng câu như trước. Chế độ
            submit-all: ẨN nút này (chấm chung ở thanh dưới), nhưng vẫn
            giữ checkbox "Đoán mò" của IELTS để ghi nhận trước khi nộp. */}
        {!result && (gradingMode === 'instant' || isIelts) && (
          <div className="btn-row">
            {gradingMode === 'instant' && (
              <button className="btn btn-sm" disabled={!selected || overLimit || submittingId === q.id} onClick={() => void submit(q)}>
                {submittingId === q.id ? (<><span className="ld-spinner" aria-hidden /> Đang chấm…</>) : 'Nộp đáp án'}
              </button>
            )}
            {/* IELTS-only: đánh dấu đoán mò — kể cả làm đúng mà đoán mò
                thì vẫn phải ghi nguyên nhân trước khi xem giải thích. */}
            {isIelts && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', fontWeight: 500, margin: 0 }}>
                <input type="checkbox" checked={!!guessedById[q.id]} disabled={submittedAll}
                  onChange={e => setGuessedById(m => ({ ...m, [q.id]: e.target.checked }))} />
                Đoán mò 🤔
              </label>
            )}
          </div>
        )}
        {/* Submit-all: câu chưa làm mà reveal lỗi thì không có kết quả —
            chỉ báo là chưa làm và tính sai. Câu reveal được thì hiện đáp
            án đúng + giải thích như câu sai (xem submitAll bước b2). */}
        {submittedAll && !result && (
          <p style={{ color: 'var(--red-ink)', fontWeight: 700, margin: '.5rem 0 0' }}>❌ Chưa làm — tính là sai</p>
        )}
      </>
    );
  };

  // Khối kết quả của 1 câu (đúng/sai + cổng nguyên nhân gốc + giải thích
  // + transcript) — dùng chung cho câu render thường và khối nhóm.
  const renderQuestionResult = (q: Question) => {
    const result = resultById[q.id];
    if (!result) return null;
    const qType = q.questionType || 'multiple_choice';
    return (
      <div className="exam-q-result">
        <p style={{ color: result.correct ? 'var(--green-ink)' : 'var(--red-ink)', fontWeight: 700 }}>
          {/* list_selection: đáp án đúng là tập nhãn, hiển thị "A, C".
              Đúng 1 phần (VD 1/2 nhãn) vẫn được điểm nhưng tính là sai
              khi ôn lại — hiện rõ để người học biết cần đủ cả 2–3 nhãn. */}
          {result.correct ? '✅ Đúng rồi!' : isMultiAnswer(qType) && result.marks != null && result.maxMarks != null && result.marks > 0 && result.marks < result.maxMarks
            ? `⚠️ Đúng ${result.marks}/${result.maxMarks} — cần đủ ${result.maxMarks} mới tính là đúng. Đáp án đúng: ${parseSelectedLabels(result.correctLabel).join(', ') || result.correctText || ''}`
            : `❌ Sai rồi. Đáp án đúng: ${isMultiAnswer(qType) ? (parseSelectedLabels(result.correctLabel).join(', ') || result.correctText || '') : (result.correctLabel ?? result.correctText ?? '')}`} {result.xpAwarded ? `(+${result.xpAwarded} XP)` : ''}
        </p>
        {(() => {
          // IELTS-only: cổng giải thích — câu sai HOẶC đoán mò thì ẨN
          // giải thích cho tới khi người học chọn + ghi nguyên nhân
          // gốc (POST /api/ielts/error-log). Giải thích đã có sẵn
          // trong API response, chỉ ẩn ở UI. TOEIC: hiện như cũ.
          const needsCause = isIelts && (!result.correct || !!guessedById[q.id]);
          const causeLogged = !!causeById[q.id];
          if (needsCause && !causeLogged) {
            return (
              <RootCausePicker
                skill={skillOfPart(q.part)}
                questionId={q.id}
                questionType={q.questionType}
                guessed={!!guessedById[q.id]}
                onLogged={code => setCauseById(m => ({ ...m, [q.id]: code }))}
              />
            );
          }
          return (
            <>
              {result.explanation && <p><strong>Giải thích:</strong> {result.explanation}</p>}
              {/* Transcript chỉ ở câu nghe (part 1–4) và CHỈ là script thật:
                 API không còn trả đoạn văn/bảng minh họa dưới tên transcript
                 (TOEIC P3/P4: bảng đó đã hiện 1 lần phía trên). IELTS: chỉ
                 hiện dưới câu ĐẦU TIÊN của mỗi Section (câu đầu của mỗi
                 khối passageId) để khỏi lặp lại cả script dưới từng câu.
                 TOEIC giữ như cũ. Luyện cả đề: tính theo Part của từng câu. */}
              {q.part <= 4 && result.transcript && (!isIelts || firstQuestionIds.has(q.id)) && <p><strong>Transcript:</strong> {result.transcript}</p>}
            </>
          );
        })()}
      </div>
    );
  };

  // Dải chấm cho 1 khối nhóm (ghi chú inline / bảng matching): mỗi câu
  // 1 dòng gọn — số câu + hàng nộp đáp án + kết quả (nếu đã chấm). Ô
  // nhập đáp án nằm trong khối nhóm phía trên.
  const renderGradingStrip = (items: { q: Question; n: number; label: string }[]) => (
    <div className="ielts-strip">
      {items.map(({ q, label }) => (
        <div key={q.id} className="ielts-strip-row">
          <span className="exam-q-num">{label}.</span>
          <div className="ielts-strip-main">
            {renderSubmitRow(q)}
            {renderQuestionResult(q)}
          </div>
        </div>
      ))}
    </div>
  );

  // Render các câu trong 1 khối: khối IELTS thì chia thành các đoạn
  // (khối ghi chú inline — chỉ Listening — / bảng matching — cả Listening
  // lẫn Reading, xếp dọc ở Reading vì cột phải hẹp — / câu lẻ); TOEIC
  // render từng câu như cũ.
  const renderBlockQuestions = (block: Block) => {
    if (!isIelts) return block.questions.map(item => renderQuestion(item));
    return splitGroupSegments(block.questions).map((seg, si) => {
      if (seg.kind === 'single') return renderQuestion(seg.item);
      const groupProps = {
        items: seg.items,
        valueOf: (q: Question) => selectedById[q.id] ?? '',
        onChange: (q: Question, v: string) => selectAnswer(q, v),
        disabled: submittedAll,
        gradedById: resultById,
        flaggedById,
        onToggleFlag: toggleFlag,
        onFocusQuestion: (q: Question) => setCurrentId(q.id),
      };
      return (
        <div key={`${block.key}-seg-${si}`}>
          {seg.kind === 'notes' ? <IeltsNotesBlock {...groupProps} /> : <IeltsMatchingBoard {...groupProps} layout={block.part >= 5 ? 'stacked' : 'side'} />}
          {renderGradingStrip(seg.items)}
        </div>
      );
    });
  };

  const renderQuestion = ({ q, n, label }: { q: Question; n: number; label: string }) => {
    const result = resultById[q.id];
    const selected = selectedById[q.id] ?? '';
    const listeningOnly = isListeningOnly(q);
    // Part 1/2 thi that (TOEIC): chi co tranh + nghe + chon A/B/C/D,
    // KHONG hien chu cau hoi/phuong an truoc khi tra loi cau do. Tra loi
    // xong moi hien day du chu de xem lai minh vua nghe gi.
    const hideListeningText = exam === 'toeic' && (q.part === 1 || q.part === 2) && !result;
    const letterOnly = listeningOnly || hideListeningText;
    const qType = q.questionType || 'multiple_choice';
    // choosing_title dùng lại nút .option như multiple_choice (không đặc
    // biệt); các dạng IELTS còn lại (kể cả list_selection, 4 dạng điền mới,
    // matching_sentence_endings) dùng IeltsAnswerControl.
    const isIeltsSpecial = isIelts && qType !== 'multiple_choice' && qType !== 'choosing_title';
    // Part 6 (TOEIC): câu hỏi chỉ còn số + phương án — câu chứa chỗ trống
    // đã nằm trong đoạn văn phía trên (chip số), không hiện lại gây lặp.
    const isP6 = exam === 'toeic' && q.part === 6;
    // Reading trắc nghiệm: 2 câu 1 hàng, đáp án 1 dọc.
    const isDuo = isDuoQuestion(q);
    const showContent = !!q.content && !hideListeningText && !isP6;
    return (
      <div id={`q-${q.id}`} className={`paper-q exam-q${isIeltsSpecial ? ' exam-q--ielts' : ''}${isDuo ? ' exam-q--duo' : ''}`} key={q.id}>
        <div className="exam-q-body">
          {/* Thứ tự trong cột trái: dòng hướng dẫn (Part 2) → ảnh → trình phát
              audio nổi bật ở đầu khối → rồi mới tới chữ câu hỏi. Bài nghe thì
              nút nghe phải thấy ngay, không bị chìm dưới chữ câu hỏi. */}
          {hideListeningText && q.part === 2 && listeningOnly ? (
            <p><strong>🎧 Nghe và chọn đáp án đúng</strong></p>
          ) : null}
          {q.imageUrl && (
            <img src={q.imageUrl} alt="Ảnh minh họa" style={{ maxWidth: '100%', borderRadius: 12 }} />
          )}
          {listeningOnly && q.part === 1 && !q.imageUrl && (
            <p className="muted">🖼 Chưa có ảnh minh họa cho câu này.</p>
          )}
          {q.part <= 4 && !usePartAudioFor(q.part) && hasPlayableAudio(q) && (
            <ListeningAudio
              // Ưu tiên: audio câu hỏi → audio đoạn văn đã gộp sẵn trong
              // q.audioUrl → audio cấp Part. Chỉ vẽ hộp này khi có audio
              // thật để nghe (file audio hoặc transcript thật để TTS);
              // câu không có audio thật thì không vẽ gì — thông báo thiếu
              // audio chỉ hiện 1 lần ở đầu Part.
              // Khi đề có file audio cấp Part thì KHÔNG render hộp này nữa —
              // cả Part chỉ còn 1 nút nghe duy nhất ở đầu Part (ngay dưới
              // tiêu đề PART X). IELTS: chỉ render khi có file audio thật,
              // không dùng TTS đọc transcript (lộ nội dung bài nghe).
              // Luyện cả đề: tính theo Part của từng câu (q.part), không
              // theo Part của buổi luyện.
              audioUrl={q.audioUrl || partMedia[q.part]}
              ttsText={ttsTextFor(q)}
              stopKey={q.id}
              onError={setError}
            />
          )}
          {/* Số câu gắn ngay đầu chữ câu hỏi (căn thẳng hàng với câu hỏi),
              thay vì nằm riêng ở cột phải như trước. Nội dung gốc đôi khi
              đã có số ở đầu ("147. Where...") thì bỏ đi để khỏi lặp.
              IELTS: chữ thường, chỉ chỗ trống in đậm (đỡ nặng mắt);
              TOEIC giữ in đậm như cũ. */}
          {showContent ? (
            <p><span className="exam-q-num">{label}.</span>{isIelts ? <QuestionText text={stripLeadingNumber(q.content, n)} /> : <strong>{stripLeadingNumber(q.content, n)}</strong>}</p>
          ) : null}
        </div>
        <div className="exam-q-side">
          {/* IELTS-only: đánh dấu câu để xem lại sau (hiện trên thanh số câu). */}
          {isIelts && <FlagButton flagged={!!flaggedById[q.id]} onToggle={() => toggleFlag(q)} label={`Đánh dấu câu ${label}`} />}
          {/* Chỉ-nghe (P1/P2) và Part 6 không có chữ câu hỏi: số câu nằm
              trên phương án như phiếu trả lời. */}
          {!isIeltsSpecial && (letterOnly || isP6) && <div className="exam-q-num">{label}.</div>}
          {isIeltsSpecial ? (
            <IeltsAnswerControl
              q={q}
              value={selected}
              onChange={v => selectAnswer(q, v)}
              disabled={submittedAll}
              graded={result}
              duplicateHeading={qType === 'matching_headings' && !!selected && (headingCounts[selected] ?? 0) > 1}
            />
          ) : (
            <div className="exam-opts">
              {q.options.map(o => {
                let cls = 'option';
                if (selected === o.label) cls += ' selected';
                if (result) {
                  if (o.label === result.correctLabel) cls += ' correct';
                  else if (selected === o.label && !result.correct) cls += ' wrong';
                }
                return <button key={o.label} className={cls} disabled={!!result || submittedAll} onClick={() => selectAnswer(q, o.label)}>{letterOnly ? <strong>{o.label}</strong> : <><strong>{o.label}</strong> {o.content}</>}</button>;
              })}
            </div>
          )}
          {renderSubmitRow(q)}
        </div>
        {renderQuestionResult(q)}
      </div>
    );
  };

  // Đoạn văn Part 6: chỗ trống thành chip số (bấm để tới câu hỏi).
  // Đoạn văn ĐỌC (TOEIC P6/P7, IELTS Reading): từ bấm được để tra từ.
  const renderPassage = (block: Block) => {
    const part = block.questions[0]?.q.part ?? 0;
    const isReading = exam === 'toeic' ? part >= 6 : part >= 5;
    const isP6Block = exam === 'toeic' && part === 6;
    if (!isP6Block || !block.passageText) return <div className="passage">{block.passageText && isReading ? <WordText text={block.passageText} /> : block.passageText}</div>;
    const blanks: Record<number, BlankState> = {};
    const idByNum: Record<number, string> = {};
    for (const { q, n } of block.questions) {
      idByNum[n] = q.id;
      const sel = selectedById[q.id] ?? '';
      const res = resultById[q.id];
      if (sel || res) blanks[n] = { selected: sel || undefined, graded: res ? res.correct : null };
    }
    return (
      <div className="passage">
        <PassageWithBlanks
          text={block.passageText}
          blanks={blanks}
          onBlankClick={num => document.getElementById(`q-${idByNum[num]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          renderText={(t) => <WordText text={t} />}
        />
      </div>
    );
  };

  // Tờ đề: câu Reading trắc nghiệm xếp 2 câu 1 hàng (lưới 2 cột); các khối
  // liên tiếp không có đoạn văn (Part 5) gom chung 1 lưới; khối có đoạn văn
  // (Part 6/7) thì lưới nằm trong cụm đoạn văn.
  // IELTS Reading: khối có đoạn văn thì chia đôi màn hình (đoạn văn trái,
  // câu hỏi phải, màn hình rộng — xem .paper-cluster--split trong CSS).
  // TOEIC giữ nguyên 1 cột. Luyện cả đề: thêm tiêu đề + nút nghe cấp Part
  // mỗi khi chuyển sang Part mới.
  const isSplitBlock = (block: Block) => isIelts && block.part >= 5 && !!block.passageText;
  const renderPaper = () => {
    const out: React.ReactNode[] = [];
    let duoRun: { q: Question; n: number; label: string }[] = [];
    const flushDuo = (key: string) => {
      if (!duoRun.length) return;
      out.push(<div className="exam-q-grid2" key={key}>{duoRun.map(item => renderQuestion(item))}</div>);
      duoRun = [];
    };
    let prevPart = -1;
    for (const block of blocks) {
      const split = isSplitBlock(block);
      if (isFullPractice && block.part !== prevPart) {
        flushDuo(`duo-before-part-${block.part}`);
        out.push(
          <h3 className="paper-part" key={`part-${block.part}`}>
            {isIelts ? `${partLabel(block.part, exam)} — ${block.part <= 4 ? 'Listening' : 'Reading'}` : `Part ${block.part}`}
          </h3>
        );
        if (block.part <= 4 && usePartAudioFor(block.part)) {
          out.push(
            <div className="part-audio" key={`audio-${block.part}`}>
              <ListeningAudio audioUrl={partMedia[block.part]} ttsText="" stopKey={`part-${block.part}`} onError={setError} />
              <p className="muted">🎧 Nghe cả {isIelts ? `Section ${block.part}` : `Part ${block.part}`} — bấm 1 lần rồi làm hết các câu của {isIelts ? 'Section' : 'Part'} trong lúc nghe.</p>
            </div>
          );
        }
        // TOEIC luyện cả đề: Part không có audio thật thì chỉ hiện 1 thông
        // báo ở đầu Part, không vẽ hộp audio-missing từng câu. IELTS giữ
        // nguyên thông báo chung ở đầu trang (ieltsNoAudio).
        if (!isIelts && block.part <= 4 && !usePartAudioFor(block.part) && !partHasAudio(block.part)) {
          out.push(
            <p className="muted" key={`noaudio-${block.part}`}>📌 Part {block.part} chưa có file audio — bạn vẫn làm bài bình thường.</p>
          );
        }
      }
      prevPart = block.part;
      const duoBlock = !block.passageText && block.questions.every(({ q }) => isDuoQuestion(q));
      if (duoBlock) { duoRun.push(...block.questions); continue; }
      flushDuo(`duo-${block.key}`);
      out.push(block.passageText ? (
        <div className={`paper-cluster${split ? ' paper-cluster--split' : ''}`} key={block.key}>
          {renderPassage(block)}
          {split ? (
            <div>{renderBlockQuestions(block)}</div>
          ) : block.questions.every(({ q }) => isDuoQuestion(q)) ? (
            <div className="exam-q-grid2">{block.questions.map(item => renderQuestion(item))}</div>
          ) : (
            renderBlockQuestions(block)
          )}
        </div>
      ) : (
        <div key={block.key}>{renderBlockQuestions(block)}</div>
      ));
    }
    flushDuo('duo-last');
    return out;
  };

  // Khóa chọn chế độ chấm khi đã chọn đáp án cho câu nào trong đề hiện
  // tại (chỉ tính câu đang hiện — selectedById cũ của buổi trước không
  // khóa nhầm). Chọn xong thì không đổi chế độ giữa buổi.
  const modeLocked = finished || runKind === 'wrong' || visibleQuestions.some(q => selectedById[q.id]);
  const answeredCount = visibleQuestions.filter(q => selectedById[q.id]).length;

  // Ghi chú của buổi hiện tại (theo số câu thật) + ghi chú của câu đang làm.
  const sessionNotes = questions
    .filter(q => notesById[q.id])
    .map(q => ({ id: q.id, n: trueNumberById[q.id] ?? 0, text: notesById[q.id] }))
    .sort((a, b) => a.n - b.n);
  const currentNote = currentId
    ? { id: currentId, n: trueNumberById[currentId] ?? 0, text: notesById[currentId] ?? '' }
    : null;

  // IELTS-only: thanh số câu (kiểu YouPass) — bấm số để nhảy tới câu đó.
  // Trạng thái: đã chấm thì xanh/đỏ theo đúng/sai, chưa chấm mà đã chọn
  // đáp án thì "done", nộp tất cả rồi mà câu chưa làm thì tính là sai.
  // Nhóm theo Section/Passage + dấu câu đã đánh dấu + câu đang làm.
  const paletteItems = blocks.flatMap(b => b.questions.map(({ q, n }) => {
    const r = resultById[q.id];
    const state: PaletteItemState = r ? (r.correct ? 'correct' : 'wrong') : submittedAll ? 'wrong' : selectedById[q.id] ? 'done' : 'todo';
    return { n, id: q.id, state, group: partLabel(q.part, exam), flagged: !!flaggedById[q.id], noted: !!notesById[q.id] };
  }));
  const jumpToQuestion = (id: string) => {
    setCurrentId(id);
    document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // IELTS-only: chuyển Section/Passage trước/sau (kiểu YouPass) — chỉ
  // hiện khi buổi có nhiều hơn 1 Section/Passage (luyện cả đề).
  const partOrder = [...new Set(blocks.map(b => b.part))];
  const currentPart = currentId ? (questions.find(q => q.id === currentId)?.part ?? partOrder[0]) : partOrder[0];
  const currentPartIdx = partOrder.indexOf(currentPart);
  const jumpToPart = (p: number) => {
    const first = blocks.find(b => b.part === p)?.questions[0];
    if (first) jumpToQuestion(first.q.id);
  };

  // Tiêu đề thanh đầu trang 2 hàng: dòng chính 1 dòng (không gãy), dòng phụ
  // nhỏ bên dưới. Badge "Đã làm" bỏ khỏi đầu trang (đã có ở thanh dưới).
  const headTitle = wrongOnlyAttemptId && runKind === 'wrong' ? 'Ôn câu sai của bài thi thử' : isFullPractice ? 'Luyện cả đề' : isIelts ? partLabel(part, exam) : `Part ${part}`;
  const headSub = isFullPractice
    ? `${visibleQuestions.length} câu · không bấm giờ${typeFilter ? ` · ${questionTypeName(typeFilter)}` : ''}`
    : isIelts
      ? `${part <= 4 ? 'Listening' : 'Reading'} · ${visibleQuestions.length} câu${typeFilter ? ` · ${questionTypeName(typeFilter)}` : ''}`
      : (partName(part).split('—')[1]?.trim() ?? '');

  const retryLabel = isFullPractice ? 'Làm lại cả đề' : isIelts ? `Làm lại ${partLabel(part, exam)}` : `Làm lại Part ${part}`;
  const renderSummary = () => {
    if (!finished || !summary) return null;
    const percent = summary.total ? Math.round((summary.correct / summary.total) * 100) : 0;
    const title = summary.kind === 'wrong'
      ? 'Hoàn thành ôn câu sai!'
      : summary.complete
        ? `Hoàn thành ${isFullPractice ? 'cả đề' : isIelts ? partLabel(part, exam) : `Part ${part}`}!`
        : 'Kết quả tạm thời';
    return (
      <div className="card practice-summary" ref={summaryRef}>
        <div className="practice-summary-main">
          <h3>{title}</h3>
          <p>
            <strong>{summary.correct}/{summary.total} câu đúng</strong> ({percent}%)
            {summary.wrongIds.length > 0
              ? <> • Còn {summary.wrongIds.length} câu sai/chưa làm</>
              : <> • Không còn câu sai 🎉</>}
          </p>
          {summary.kind === 'full' && summary.complete && testSetId && !typeFilter && !typeFilteredRunRef.current && (
            <p className="muted">
              {recordingCompletion
                ? 'Đang lưu lượt luyện…'
                : summary.recordedRuns
                  ? `Đã lưu lượt luyện ${isFullPractice ? 'cả đề' : 'này'} • Tổng cộng ${summary.recordedRuns} lần`
                  : completionError || 'Đang lưu lượt luyện…'}
            </p>
          )}
          {summary.kind === 'full' && summary.complete && (typeFilter || typeFilteredRunRef.current) && (
            <p className="muted">Đây là lượt luyện theo dạng câu hỏi nên không tính vào số lần luyện trọn {isFullPractice ? 'cả đề' : isIelts ? partLabel(part, exam) : `Part ${part}`}.</p>
          )}
          {scheduleSessionId && isIelts && summary.kind === 'full' && (
            <p>{scheduleSaved
              ? '✅ Đã tự lưu kết quả này và tick buổi học trong Lịch ôn 6 tháng.'
              : 'Đang lưu kết quả vào buổi học trong Lịch ôn…'}</p>
          )}
        </div>
        <div className="btn-row practice-summary-actions">
          {summary.wrongIds.length > 0 && (
            <button className="btn" onClick={redoWrongQuestions}>Ôn câu sai ngay ({summary.wrongIds.length})</button>
          )}
          {!summary.complete && (
            <button className="btn secondary" onClick={() => { setFinished(false); setSummary(null); }}>Tiếp tục làm</button>
          )}
          <button className="btn secondary" onClick={retryFullPart}>{retryLabel}</button>
          {completionError && (
            <button className="btn secondary" disabled={recordingCompletion} onClick={() => void recordCompletion()}>Thử lưu lại</button>
          )}
          {scheduleSessionId && isIelts
            ? <Link className="btn secondary" to="/ielts/schedule">Về Lịch ôn 6 tháng</Link>
            : <Link className="btn secondary" to={exitTarget}>Chọn đề khác</Link>}
        </div>
      </div>
    );
  };

  return (
    <div className={`ts-${textLevel} exam-room exam-room--sidelayout${isIelts ? ' exam-room--has-timer' : ''}`}>
      <div className="exam-main">
        {testSetTitle && <p className="tag" style={{ margin: '.15rem 0' }}>📚 {testSetTitle}</p>}
        <div className="exam-head exam-head--2row">
          <div className="exam-head-row">
            <div className="exam-head-title">
              <h2 className="exam-part">{headTitle}</h2>
              {headSub && <span className="exam-head-sub">{headSub}</span>}
            </div>
          </div>
          <div className="exam-head-row exam-head-controls">
            {/* Ý 2 (IELTS-only): lọc theo dạng câu hỏi trong phạm vi buổi luyện. */}
            {isIelts && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem', fontWeight: 500 }}>
                Dạng:
                <select value={typeFilter} disabled={finished || runKind === 'wrong'} onChange={e => { if (e.target.value) typeFilteredRunRef.current = true; setTypeFilter(e.target.value); }} aria-label="Lọc theo dạng câu hỏi">
                  <option value="">Tất cả các dạng</option>
                  {availableTypes.map(t => (
                    <option key={t} value={t}>{questionTypeName(t)}</option>
                  ))}
                </select>
              </label>
            )}
            {/* Chọn chế độ chấm — chỉ đổi được trước khi chọn đáp án đầu tiên. */}
            <span role="group" aria-label="Chế độ chấm điểm" title={modeLocked ? 'Đã chọn đáp án nên không đổi được chế độ chấm trong buổi này' : undefined}
              style={{ display: 'inline-flex', border: '1px solid var(--accent)', borderRadius: 12, overflow: 'hidden', opacity: modeLocked ? .55 : 1 }}>
              {(['instant', 'submit-all'] as const).map(m => (
                <button key={m} type="button" className="btn btn-sm" disabled={modeLocked} aria-pressed={gradingMode === m}
                  onClick={() => setGradingMode(m)}
                  style={gradingMode === m
                    ? { borderRadius: 0, boxShadow: 'none' }
                    : { borderRadius: 0, boxShadow: 'none', background: 'transparent', color: 'var(--accent-dark)' }}>
                  {m === 'instant' ? 'Chấm từng câu' : 'Làm xong mới chấm'}
                </button>
              ))}
            </span>
          </div>
        </div>
        {/* Đồng hồ nổi (phương án 3): thanh đầu trang không dính nữa, đồng hồ
            tách thành chip cố định góc phải, luôn thấy được khi cuộn. */}
        {isIelts && <span className="timer-chip" title="Thời gian đã luyện trong buổi này"><span className="timer-chip-ico" aria-hidden="true">⏱️</span> {fmtClock(elapsed)}</span>}
        {usePartAudio && (
          <div className="part-audio">
            <ListeningAudio audioUrl={partMedia[part]} ttsText="" stopKey={`part-${part}`} onError={setError} />
            <p className="muted">🎧 Nghe cả {isIelts ? `Section ${part}` : `Part ${part}`} — bấm 1 lần rồi làm hết các câu của {isIelts ? 'Section' : 'Part'} trong lúc nghe.</p>
          </div>
        )}
        {ieltsNoAudio && (
          <p className="muted">📌 Bộ đề mẫu chưa có audio — bạn vẫn làm bài bình thường.</p>
        )}
        {/* TOEIC luyện 1 Part: Part không có audio thật (không file audio cấp
            Part, không câu nào có audio riêng/transcript thật) thì chỉ hiện
            1 thông báo ở đầu Part, không vẽ hộp audio-missing từng câu.
            Luyện cả đề: thông báo theo từng Part nằm trong renderPaper. */}
        {!isIelts && !isFullPractice && partMediaLoaded && isListening && !partHasAudio(part) && (
          <p className="muted">📌 Part {part} chưa có file audio — bạn vẫn làm bài bình thường.</p>
        )}
        <ErrorBox error={error} />
        {isIelts && (
          <IeltsToolsBar
            onHighlight={doHighlight}
            onNotes={() => setNotePanelOpen(true)}
            onClearHighlights={doClearHighlights}
            hlSupported={highlightSupported()}
            notesCount={sessionNotes.length}
            hlCount={hlCount}
          />
        )}
        {renderSummary()}
        <div className="paper" ref={paperRef}>
          {renderPaper()}
        </div>
        <div className="practice-bar">
          <QuestionPalette items={paletteItems} onJump={jumpToQuestion} currentId={currentId} />
          {isIelts && partOrder.length > 1 && (
            <span className="btn-row" style={{ margin: 0 }}>
              <button className="btn btn-sm secondary" disabled={currentPartIdx <= 0}
                onClick={() => jumpToPart(partOrder[currentPartIdx - 1])}>← {currentPartIdx > 0 ? partLabel(partOrder[currentPartIdx - 1], exam) : ''}</button>
              <button className="btn btn-sm secondary" disabled={currentPartIdx < 0 || currentPartIdx >= partOrder.length - 1}
                onClick={() => jumpToPart(partOrder[currentPartIdx + 1])}>{currentPartIdx < partOrder.length - 1 ? partLabel(partOrder[currentPartIdx + 1], exam) : ''} →</button>
            </span>
          )}
          <span className="progress">Đã làm {doneCount}/{visibleQuestions.length} • Đúng {correctCount}</span>
          <span className="btn-row" style={{ margin: 0 }}>
            <button className="btn secondary btn-sm" onClick={() => { stopSpeak(); nav(exitTarget); }}>← Thoát</button>
            {finished && summary ? (
              <>
                {summary.wrongIds.length > 0 && (
                  <button className="btn btn-sm" onClick={redoWrongQuestions}>Ôn câu sai ngay</button>
                )}
                <button className="btn secondary btn-sm" onClick={retryFullPart}>{retryLabel}</button>
              </>
            ) : gradingMode === 'submit-all' && !submittedAll ? (
              <button className="btn btn-sm" disabled={answeredCount === 0 || submittingAll} onClick={() => void submitAll()}>
                {submittingAll ? (<><span className="ld-spinner" aria-hidden /> Đang chấm…{submitAllProgress ? ` ${submitAllProgress.done}/${submitAllProgress.total}` : ''}</>) : (`Nộp tất cả · ${answeredCount}/${visibleQuestions.length} câu`)}
              </button>
            ) : (
              <button className="btn btn-sm" onClick={() => showSummary(runKind, visibleQuestions)}>Xem kết quả</button>
            )}
          </span>
        </div>
        {isIelts && notePanelOpen && (
          <IeltsNotePanel
            current={currentNote}
            sessionNotes={sessionNotes}
            onSave={setNote}
            onJump={id => { jumpToQuestion(id); setNotePanelOpen(false); }}
            onClose={() => setNotePanelOpen(false)}
          />
        )}
      </div>
      {/* Cot phai (phuong an A): man hinh rong (>=1100px) thi bang cau hoi
          + tien do + nut bam nam o day, thanh duoi an di; man hinh hep
          thi cot nay an, thanh duoi hien nhu cu. */}
      <aside className="room-side">
        <h3 className="room-side-title">Câu hỏi</h3>
        <div className="room-side-palette">
          <QuestionPalette variant="side" items={paletteItems} onJump={jumpToQuestion} currentId={currentId} />
        </div>
        <div className="room-side-block room-side-controls">
          {/* Ban sao cua hang dieu khien o dau trang (loc Dang + che do cham):
              man hinh rong thi hien o cot phai, man hinh hep thi an cung cot
              phai va hang dieu khien o dau trang hien lai. Ca hai ban cung
              tro vao mot state nen luon dong bo. */}
          {isIelts && (
            <label className="room-side-filter">
              Dạng:
              <select value={typeFilter} disabled={finished || runKind === 'wrong'} onChange={e => { if (e.target.value) typeFilteredRunRef.current = true; setTypeFilter(e.target.value); }} aria-label="Lọc theo dạng câu hỏi">
                <option value="">Tất cả các dạng</option>
                {availableTypes.map(t => (
                  <option key={t} value={t}>{questionTypeName(t)}</option>
                ))}
              </select>
            </label>
          )}
          <span className="room-side-toggle" role="group" aria-label="Chế độ chấm điểm" title={modeLocked ? 'Đã chọn đáp án nên không đổi được chế độ chấm trong buổi này' : undefined}
            style={{ display: 'flex', width: '100%', border: '1px solid var(--accent)', borderRadius: 12, overflow: 'hidden', opacity: modeLocked ? .55 : 1 }}>
            {(['instant', 'submit-all'] as const).map(m => (
              <button key={m} type="button" className="btn btn-sm" disabled={modeLocked} aria-pressed={gradingMode === m}
                onClick={() => setGradingMode(m)}
                style={gradingMode === m
                  ? { borderRadius: 0, boxShadow: 'none' }
                  : { borderRadius: 0, boxShadow: 'none', background: 'transparent', color: 'var(--accent-dark)' }}>
                {m === 'instant' ? 'Chấm từng câu' : 'Làm xong mới chấm'}
              </button>
            ))}
          </span>
        </div>
        <div className="room-side-block room-side-actions">
          {isIelts && partOrder.length > 1 && (
            <span className="btn-row" style={{ margin: 0 }}>
              <button className="btn btn-sm secondary" disabled={currentPartIdx <= 0}
                onClick={() => jumpToPart(partOrder[currentPartIdx - 1])}>← {currentPartIdx > 0 ? partLabel(partOrder[currentPartIdx - 1], exam) : ''}</button>
              <button className="btn btn-sm secondary" disabled={currentPartIdx < 0 || currentPartIdx >= partOrder.length - 1}
                onClick={() => jumpToPart(partOrder[currentPartIdx + 1])}>{currentPartIdx < partOrder.length - 1 ? partLabel(partOrder[currentPartIdx + 1], exam) : ''} →</button>
            </span>
          )}
          <span className="progress">Đã làm {doneCount}/{visibleQuestions.length} • Đúng {correctCount}</span>
          <span className="btn-row" style={{ margin: 0 }}>
            <button className="btn secondary btn-sm" onClick={() => { stopSpeak(); nav(exitTarget); }}>← Thoát</button>
            {finished && summary ? (
              <>
                {summary.wrongIds.length > 0 && (
                  <button className="btn btn-sm" onClick={redoWrongQuestions}>Ôn câu sai ngay</button>
                )}
                <button className="btn secondary btn-sm" onClick={retryFullPart}>{retryLabel}</button>
              </>
            ) : gradingMode === 'submit-all' && !submittedAll ? (
              <button className="btn btn-sm" disabled={answeredCount === 0 || submittingAll} onClick={() => void submitAll()}>
                {submittingAll ? (<><span className="ld-spinner" aria-hidden /> Đang chấm…{submitAllProgress ? ` ${submitAllProgress.done}/${submitAllProgress.total}` : ''}</>) : (`Nộp tất cả · ${answeredCount}/${visibleQuestions.length} câu`)}
              </button>
            ) : (
              <button className="btn btn-sm" onClick={() => showSummary(runKind, visibleQuestions)}>Xem kết quả</button>
            )}
          </span>
        </div>
        <TranslateBox />
      </aside>
    </div>
  );
}
