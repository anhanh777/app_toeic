// Bối cảnh kỳ thi đang chọn (TOEIC / IELTS Academic) — kế hoạch giai đoạn 2.
// Mọi màn hình IELTS đi sau lựa chọn exam; mặc định TOEIC như cũ.
// Quy ước chung: IELTS Listening Section N → part N (1–4); Reading
// Passage N → part 4+N (5, 6, 7).
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, type Attempt, type ExamInfo, type TestSet } from './api';
import { ErrorBox } from './components';
import { useMenuIcons } from './menuIcons';

export type ExamId = 'toeic' | 'ielts';

const KEY = 'app_exam';

interface ExamCtx {
  exam: ExamId | null;
  setExam: (e: ExamId) => void;
  clearExam: () => void;
}
const Ctx = createContext<ExamCtx | null>(null);

function readSaved(): ExamId | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'toeic' || v === 'ielts') return v;
  } catch {
    /* localStorage không dùng được thì bắt chọn lại */
  }
  return null;
}

export function ExamProvider({ children }: { children: ReactNode }) {
  const [exam, setExamState] = useState<ExamId | null>(() => readSaved());
  const setExam = (e: ExamId) => {
    try { localStorage.setItem(KEY, e); } catch { /* bỏ qua */ }
    setExamState(e);
  };
  const clearExam = () => {
    try { localStorage.removeItem(KEY); } catch { /* bỏ qua */ }
    setExamState(null);
  };
  return <Ctx.Provider value={{ exam, setExam, clearExam }}>{children}</Ctx.Provider>;
}

export function useExam(): ExamCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useExam phải dùng trong ExamProvider');
  return c;
}

/**
 * IELTS-only: sau khi chọn exam=ielts, nếu chưa làm thiết lập lần đầu
 * (và chưa bấm "Bỏ qua") thì chuyển sang /ielts/setup 1 lần.
 * Kiểm tra localStorage trước (nhanh, không chặn), rồi xác nhận bằng
 * GET /api/ielts/profile; backend lỗi thì tin bản local. TOEIC không
 * bao giờ bị chuyển. Không chặn người dùng: lỗi nào cũng cho đi tiếp.
 */
export function useIeltsSetupRedirect() {
  const { exam } = useExam();
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => {
    if (exam !== 'ielts') return;
    if (loc.pathname === '/ielts/setup') return;
    let done = false;
    try { done = localStorage.getItem('ielts_setup_done') === '1'; } catch { /* bỏ qua */ }
    if (done) return;
    let cancelled = false;
    api.ieltsProfile()
      .then(p => {
        if (cancelled) return;
        if (p.setupDone || p.skipped) return;
        nav('/ielts/setup');
      })
      .catch(() => { /* backend chưa sẵn sàng: tin bản local, không chặn */ });
    return () => { cancelled = true; };
  }, [exam, loc.pathname, nav]);
}

// ---- Cỡ chữ luyện/thi (A- / A+) — lưu localStorage, áp cho đoạn văn,
// chữ câu hỏi và phương án ở màn Luyện tập, Thi thử và Ôn câu sai. ----
const TEXT_SIZE_KEY = 'app_text_size';
export const TEXT_SIZE_LABELS = ['Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'];
// Cỡ chữ dùng chung cả app (context) để nút 🔠 trên thanh nav và các trang
// Luyện tập/Thi thử/Câu sai luôn đồng bộ — đổi ở header thì trang đang mở
// cập nhật ngay, không cần tải lại.
interface TextSizeCtx { level: number; setLevel: (n: number) => void; label: string }
const TextSizeContext = createContext<TextSizeCtx | null>(null);
export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [level, setLevelState] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem(TEXT_SIZE_KEY));
      return Number.isInteger(v) && v >= 0 && v <= 3 ? v : 1;
    } catch {
      return 1;
    }
  });
  const setLevel = (n: number) => {
    const v = Math.max(0, Math.min(3, n));
    try { localStorage.setItem(TEXT_SIZE_KEY, String(v)); } catch { /* bỏ qua */ }
    setLevelState(v);
  };
  return (
    <TextSizeContext.Provider value={{ level, setLevel, label: TEXT_SIZE_LABELS[level] }}>
      {children}
    </TextSizeContext.Provider>
  );
}
export function useTextSize(): TextSizeCtx {
  const c = useContext(TextSizeContext);
  if (!c) throw new Error('useTextSize phải dùng trong TextSizeProvider');
  return c;
}

export function TextSizeControl({ level, setLevel }: { level: number; setLevel: (n: number) => void }) {
  return (
    <span className="text-size" role="group" aria-label="Cỡ chữ">
      <button type="button" className="btn btn-sm" disabled={level <= 0} onClick={() => setLevel(level - 1)} aria-label="Giảm cỡ chữ">A-</button>
      <input
        type="range" min={0} max={3} step={1} value={level}
        onChange={e => setLevel(Number(e.target.value))}
        className="ts-slider" aria-label="Kéo chọn cỡ chữ"
        title={`Cỡ chữ: ${TEXT_SIZE_LABELS[level]}`}
      />
      <span className="text-size-label" aria-live="polite">{TEXT_SIZE_LABELS[level]}</span>
      <button type="button" className="btn btn-sm" disabled={level >= 3} onClick={() => setLevel(level + 1)} aria-label="Tăng cỡ chữ">A+</button>
    </span>
  );
}

/** Nhãn ngắn cho 1 Part theo kỳ thi: "Part 1" / "Section 1" / "Passage 1". */
export function partLabel(part: number, exam: ExamId | null | undefined): string {
  if (exam === 'ielts') return part <= 4 ? `Section ${part}` : `Passage ${part - 4}`;
  return `Part ${part}`;
}

/** Tên đầy đủ cho 1 Part theo kỳ thi (dùng cho tiêu đề, thẻ chọn, thống kê). */
export function partNameFor(part: number, exam: ExamId | null | undefined): string {
  if (exam === 'ielts') return partLabel(part, exam);
  // TOEIC: tên đầy đủ nằm ở components.tsx (partName) — tránh vòng import.
  return `Part ${part}`;
}

type PracticeProgressRow = NonNullable<TestSet['progress']>['byPart'][number];

/** Trang thai luyen tron 1 Part/Section/Passage — dung chung cho picker
 * theo Part, the Part trong chi tiet de va tom tat 1 Part tren the bo de.
 * `fallbackTotal` la so cau tren de that; tien do IELTS dem theo row nen
 * uu tien progress.total khi backend tra ve. */
export function practicePartStatus(progress: PracticeProgressRow | undefined, fallbackTotal: number): string {
  const practice = progress?.practice;
  const rowTotal = progress?.total ?? fallbackTotal;
  const inProgress = Math.min(practice?.inProgressAnswered ?? 0, rowTotal);
  if (practice && practice.completedRuns > 0) {
    let status = `Đã luyện ${practice.completedRuns} lần`;
    if (practice.latestCorrect != null && practice.latestTotal != null) {
      status += ` • Gần nhất ${practice.latestCorrect}/${practice.latestTotal}`;
    }
    if (practice.bestPercent != null) status += ` • Cao nhất ${practice.bestPercent}%`;
    if (inProgress > 0 && inProgress < rowTotal) status += ` • Đang làm lại ${inProgress}/${rowTotal}`;
    else if (inProgress >= rowTotal && rowTotal > 0) status += ` • Đã làm lại hết ${rowTotal}/${rowTotal}`;
    return status;
  }
  if (inProgress > 0 && inProgress < rowTotal) return `Đang làm dở ${inProgress}/${rowTotal}`;
  if (inProgress >= rowTotal && rowTotal > 0) {
    return `Đã làm hết ${rowTotal}/${rowTotal} • Chưa ghi lượt hoàn chỉnh`;
  }
  return 'Chưa làm';
}

/** Tom tat luyen tap tren the 1 bo de. Chi dem luot tron Part da ghi
 * trong practice_sessions; du lieu cu da lam het nhung chua co session
 * thi noi ro "chua ghi luot", khong suy dien so lan. */
export function practiceSetSummary(ts: TestSet, exam: ExamId | null | undefined): string {
  const unit = exam === 'ielts' ? 'Section/Passage' : 'Part';
  const available = ts.parts.filter((p) => p.count > 0);
  if (!available.length) return `Chưa có ${unit} nào để luyện`;
  const rows = available.map((p) => {
    const progress = ts.progress?.byPart.find((b) => b.part === p.part);
    const rowTotal = progress?.total ?? p.count;
    const inProgress = Math.min(progress?.practice?.inProgressAnswered ?? 0, rowTotal);
    return { part: p.part, count: p.count, progress, rowTotal, inProgress };
  });
  const completed = rows.filter((r) => (r.progress?.practice?.completedRuns ?? 0) > 0);
  const totalRuns = completed.reduce((sum, r) => sum + (r.progress?.practice?.completedRuns ?? 0), 0);
  const partial = rows.filter((r) => r.inProgress > 0 && r.inProgress < r.rowTotal);
  const historicalFull = rows.filter(
    (r) => (r.progress?.practice?.completedRuns ?? 0) === 0 && r.rowTotal > 0 && r.inProgress >= r.rowTotal,
  );

  if (completed.length === 1) {
    const only = completed[0];
    let summary = `${partLabel(only.part, exam)} ${practicePartStatus(only.progress, only.count).replace(/^Đã luyện/, 'đã luyện')}`;
    const otherPartial = partial.filter((r) => r.part !== only.part).length;
    if (otherPartial > 0) summary += ` • Đang làm dở ${otherPartial} ${unit} khác`;
    if (historicalFull.length > 0) summary += ` • ${historicalFull.length} ${unit} đã làm hết chưa ghi lượt`;
    return summary;
  }
  if (completed.length > 1) {
    let summary = completed.length === available.length
      ? `Đã luyện trọn cả ${available.length} ${unit} • Tổng ${totalRuns} lượt`
      : `Đã luyện trọn ${completed.length}/${available.length} ${unit} • Tổng ${totalRuns} lượt`;
    const otherPartial = partial.filter((r) => (r.progress?.practice?.completedRuns ?? 0) === 0).length;
    if (otherPartial > 0) summary += ` • Đang làm dở ${otherPartial} ${unit}`;
    if (historicalFull.length > 0) summary += ` • ${historicalFull.length} ${unit} đã làm hết chưa ghi lượt`;
    return summary;
  }
  if (partial.length > 0) {
    let summary = `Đang làm dở ${partial.length} ${unit} • Chưa hoàn thành ${unit} nào`;
    if (historicalFull.length > 0) summary += ` • ${historicalFull.length} ${unit} đã làm hết chưa ghi lượt`;
    return summary;
  }
  if (historicalFull.length > 0) {
    return historicalFull.length === available.length
      ? 'Đã làm hết • Chưa ghi lượt hoàn chỉnh'
      : `Đã làm hết ${historicalFull.length}/${available.length} ${unit} • Chưa ghi lượt hoàn chỉnh`;
  }
  return `Chưa luyện ${unit} nào`;
}

/** Dong tom tat luyen ca de (part=0), tach rieng khoi luyen tung Part.
 * Tra null khi chua co gi de hien tren the de (detail tu hien dong
 * "Chua luyen ca de" neu can). Du lieu cu da lam het ca de truoc khi co
 * ghi luot thi noi ro chua ghi luot, khong suy dien so lan. */
export function fullPracticeSummary(ts: TestSet): string | null {
  const fp = ts.progress?.fullPractice;
  const total = fp?.total ?? ts.progress?.total ?? ts.totalQuestions;
  if (fp && fp.completedRuns > 0) {
    let out = `📝 Luyện cả đề ${fp.completedRuns} lần`;
    if (fp.latestCorrect != null && fp.latestTotal != null) out += ` • Gần nhất ${fp.latestCorrect}/${fp.latestTotal}`;
    if (fp.bestPercent != null) out += ` • Cao nhất ${fp.bestPercent}%`;
    const doing = Math.min(fp.inProgressAnswered ?? 0, total);
    if (doing > 0 && doing < total) out += ` • Đang làm lại ${doing}/${total}`;
    return out;
  }
  const doing = Math.min(fp?.inProgressAnswered ?? 0, total);
  if (doing > 0 && doing < total) return `📝 Đang luyện cả đề dở ${doing}/${total}`;
  if (doing >= total && total > 0) return '📝 Đã làm hết cả đề • Chưa ghi lượt hoàn chỉnh';
  const answered = ts.progress?.answeredTotal ?? 0;
  if (total > 0 && answered >= total) return '📝 Đã làm hết cả đề • Chưa ghi lượt hoàn chỉnh';
  return null;
}

/** Dong tom tat thi thu ca de tu aggregate backend (progress.mock). */
export function mockSummary(ts: TestSet, exam: ExamId | null | undefined): string | null {
  const mock = ts.progress?.mock;
  if (!mock || mock.completedRuns <= 0) return null;
  let out = `🏆 Thi thử ${mock.completedRuns} lần`;
  if (exam === 'ielts') {
    if (mock.latestBand != null) out += ` • Gần nhất Band ${mock.latestBand}`;
    if (mock.bestBand != null) out += ` • Cao nhất Band ${mock.bestBand}`;
  } else {
    if (mock.latestScore != null) out += ` • Gần nhất ${mock.latestScore} điểm`;
    if (mock.bestScore != null) out += ` • Cao nhất ${mock.bestScore} điểm`;
  }
  return out;
}

// ---- Dạng câu hỏi IELTS ----

export const QUESTION_TYPE_NAMES: Record<string, string> = {
  multiple_choice: 'Trắc nghiệm',
  true_false_not_given: 'True / False / Not Given',
  yes_no_not_given: 'Yes / No / Not Given',
  matching_headings: 'Nối tiêu đề (Matching Headings)',
  matching_information: 'Nối thông tin (Matching Information)',
  matching_features: 'Nối đặc điểm (Matching Features)',
  matching: 'Nối (Matching)',
  labelling: 'Ghi nhãn (Labelling)',
  form_completion: 'Điền form (Form Completion)',
  sentence_completion: 'Hoàn thành câu (Sentence Completion)',
  summary_completion: 'Hoàn thành tóm tắt (Summary Completion)',
  short_answer: 'Trả lời ngắn (Short Answer)',
  note_completion: 'Điền ghi chú (Note Completion)',
  table_completion: 'Điền bảng (Table Completion)',
  flow_chart_completion: 'Điền sơ đồ quy trình (Flow-chart Completion)',
  diagram_completion: 'Ghi nhãn sơ đồ (Diagram Completion)',
  matching_sentence_endings: 'Nối câu (Matching Sentence Endings)',
  list_selection: 'Chọn từ danh sách (List Selection)',
  choosing_title: 'Chọn tiêu đề (Choosing a Title)',
};
export function questionTypeName(t?: string | null): string {
  return (t && QUESTION_TYPE_NAMES[t]) || 'Trắc nghiệm';
}

/** Dạng điền từ: form/sentence/summary completion + short_answer. */
export const FILL_IN_TYPES = new Set([
  'form_completion', 'sentence_completion', 'summary_completion', 'short_answer',
  'note_completion', 'table_completion', 'flow_chart_completion', 'diagram_completion',
]);
export function isFillIn(t?: string | null): boolean {
  return !!t && FILL_IN_TYPES.has(t);
}
export function isMatching(t?: string | null): boolean {
  return !!t && (
    t === 'matching_headings' || t === 'matching_information' ||
    t === 'matching_features' || t === 'matching' || t === 'labelling' ||
    t === 'matching_sentence_endings'
  );
}

/** Dạng chọn nhiều đáp án: chỉ list_selection — đáp án là chuỗi các nhãn
 * đã chọn, sắp xếp rồi nối bằng dấu phẩy, VD "A,C". Chấm từng phần ở
 * backend: mỗi nhãn đúng tính 1 điểm (câu gộp 2–3 nhãn = 2–3 điểm);
 * đúng 1 phần vẫn được điểm nhưng tính là "sai" khi ôn lại (xem
 * paperSpanOf/paperNumbersFor bên dưới). */
export function isMultiAnswer(t?: string | null): boolean {
  return t === 'list_selection';
}

/** "A,C" / "A, C" → ["A", "C"]; chuỗi rỗng → []. */
export function parseSelectedLabels(value?: string | null): string[] {
  if (!value) return [];
  return [...new Set(value.split(',').map(s => s.trim()).filter(Boolean))].sort();
}

/** Bật/tắt 1 nhãn trong chuỗi đã chọn: trả về chuỗi đã sắp xếp, không
 * trùng, nối bằng dấu phẩy, VD toggleSelectedLabel("A,C", "B") → "A,B,C". */
export function toggleSelectedLabel(value: string, label: string): string {
  const set = new Set(parseSelectedLabels(value));
  if (set.has(label)) set.delete(label);
  else set.add(label);
  return [...set].sort().join(',');
}

export function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Đếm từ cho giới hạn điền từ đúng hướng dẫn thi thật
 * "NO MORE THAN X WORDS AND/OR A NUMBER": 1 con số (205, £15, 15%, 2.30)
 * được phép thêm ngoài số từ, không tính vào giới hạn. */
export function fillInWordCount(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  const tokens = t.split(/\s+/);
  const hasNumber = tokens.some((x) => /^[£$€]?\d[\d.,:/%-]*$/.test(x));
  return tokens.length - (hasNumber ? 1 : 0);
}

/** Nhãn mức cho band IELTS (chỉ để tham khảo). */
export function bandLevel(band?: number | null): string {
  if (band == null) return '—';
  if (band < 5) return 'Cơ bản';
  if (band < 6) return 'Trung bình';
  if (band < 7) return 'Khá';
  if (band < 8) return 'Tốt';
  return 'Xuất sắc';
}

/** Thống kê thi thử full của 1 bộ đề: số lần thi, band cao nhất, band lần
 * gần nhất. Lịch sử backend trả đã xếp mới nhất trước (started_at DESC)
 * nên "gần nhất" là phần tử đầu tiên có band. Chỉ tính bài full (bài mini
 * không có band). */
export function attemptStatsFor(attempts: Attempt[], testSetId: string): { count: number; bestBand: number | null; lastBand: number | null } {
  const mine = attempts.filter(a => a.testSetId === testSetId && a.mode === 'full');
  const bands = mine.map(a => a.overallBand).filter((b): b is number => typeof b === 'number');
  return {
    count: mine.length,
    bestBand: bands.length ? Math.max(...bands) : null,
    lastBand: bands.length ? bands[0] : null,
  };
}

/** Tiến độ tách Listening / Reading của 1 bộ đề: số câu đã làm / tổng số
 * câu mỗi kỹ năng. answered đếm theo ROW nên mẫu số cũng phải là số row:
 * dùng progress.byPart[].total (backend chỉ gửi cho đề IELTS); khi không
 * có (đề TOEIC, hoặc backend cũ) thì parts[].count chính là số row nên
 * dùng tổng parts như trước. */
export function listeningReadingProgress(ts: TestSet): { listening: { answered: number; total: number }; reading: { answered: number; total: number } } {
  const byPart = ts.progress?.byPart || [];
  const rowTotalFor = (pred: (p: number) => boolean) =>
    byPart.filter(b => pred(b.part)).reduce((s, b) => s + (b.total ?? 0), 0);
  const totalFor = (pred: (p: number) => boolean) => {
    const rowTotal = rowTotalFor(pred);
    if (rowTotal > 0) return rowTotal;
    return ts.parts.filter(p => pred(p.part)).reduce((s, p) => s + p.count, 0);
  };
  const answeredFor = (pred: (p: number) => boolean) =>
    byPart.filter(b => pred(b.part)).reduce((s, b) => s + b.answered, 0);
  return {
    listening: { answered: answeredFor(p => p <= 4), total: totalFor(p => p <= 4) },
    reading: { answered: answeredFor(p => p >= 5), total: totalFor(p => p >= 5) },
  };
}

// Gom nhóm đề IELTS theo sách Cambridge (Ý 2): parse số sách từ tiêu đề
// ("Cambridge IELTS 21 — Test 01" → 21). Nhóm sắp xếp sách mới trước,
// đề không thuộc sách Cambridge nào (VD đề mẫu tự soạn TS-024) gom vào
// nhóm "Đề khác" ở cuối. Tự động nhận sách mới (Cam 17/18...) nếu import
// thêm — không hardcode danh sách sách.
export type BookGroup = { label: string; book: number | null; sets: TestSet[] };
export function cambridgeBookOf(title: string): number | null {
  const m = /Cambridge IELTS (\d+)/i.exec(title);
  return m ? Number(m[1]) : null;
}
export function groupTestSetsByBook(testSets: TestSet[]): BookGroup[] {
  const byBook = new Map<number, TestSet[]>();
  const other: TestSet[] = [];
  for (const ts of testSets) {
    const book = cambridgeBookOf(ts.title);
    if (book == null) { other.push(ts); continue; }
    const arr = byBook.get(book) ?? [];
    arr.push(ts);
    byBook.set(book, arr);
  }
  const groups: BookGroup[] = [...byBook.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([book, sets]) => ({ label: `Cambridge IELTS ${book}`, book, sets }));
  if (other.length) groups.push({ label: 'Đề khác', book: null, sets: other });
  return groups;
}

// Trạng thái làm đề (Ý 2, tính từ progress đã có): 'todo' = chưa làm câu
// nào, 'doing' = làm dở, 'done' = đã làm hết số câu của đề.
export type SetStatus = 'todo' | 'doing' | 'done';
export function testSetStatus(ts: TestSet): SetStatus {
  // Mau so la so ROW (progress.total) vi answered dem theo row;
  // totalQuestions cua de IELTS la so cau tren de that (80) nen dung no
  // thi de lam het 74 row van chi 'doing', khong bao gio 'done'. TOEIC:
  // progress.total == totalQuestions nen hanh vi khong doi.
  const total = ts.progress?.total ?? ts.totalQuestions ?? 0;
  const answered = ts.progress?.answeredTotal || 0;
  if (answered <= 0) return 'todo';
  if (total > 0 && answered >= total) return 'done';
  return 'doing';
}

// Số câu THẬT trong đề. Luyện riêng 1 Part/Section thì danh sách chỉ chứa
// câu của Part đó nên số thứ tự trong danh sách (1–39) không phải số thật
// (32–70) — cộng thêm mốc đầu Part: TOEIC P1=1, P2=7, P3=32, P4=71,
// P5=101, P6=131, P7=147; IELTS Listening S1=1, S2=11, S3=21, S4=31,
// Reading P1=41, P2=54, P3=67 (part 5/6/7).
export const QUESTION_NUMBER_OFFSETS: Record<string, Record<number, number>> = {
  toeic: { 1: 1, 2: 7, 3: 32, 4: 71, 5: 101, 6: 131, 7: 147 },
  ielts: { 1: 1, 2: 11, 3: 21, 4: 31, 5: 41, 6: 54, 7: 67 },
};
export function realQuestionNumber(exam: string | null | undefined, part: number, indexWithinPart: number): number {
  const offsets = QUESTION_NUMBER_OFFSETS[exam || 'toeic'] || QUESTION_NUMBER_OFFSETS.toeic;
  return (offsets[part] ?? 1) + indexWithinPart - 1;
}

/** Số câu trên đề giấy mà 1 row chiếm: câu gộp list_selection ("Choose
 * TWO/THREE") chiếm 2–3 số; mọi câu khác chiếm 1. Backend tính sẵn
 * (mapQuestion: đếm số nhãn đúng của list_selection). */
export function paperSpanOf(q: { questionType?: string | null; paperSpan?: number | null }): number {
  return q.paperSpan != null && q.paperSpan > 0 ? q.paperSpan : 1;
}

/** Đánh số đề thật cho 1 danh sách câu đã xếp theo thứ tự đề: đếm tích
 * lũy theo Part, câu gộp (paperSpan 2–3) chiếm 2–3 số nên các câu sau
 * vẫn giữ đúng số trên đề giấy. Trả Map<id, { n, label }> với n = số
 * bắt đầu (dùng cho stripLeadingNumber, thông báo lỗi) và label = "11"
 * hoặc "11–12" (dùng để hiển thị). */
export function paperNumbersFor(
  exam: string | null | undefined,
  questions: { id: string; part: number; questionType?: string | null; paperSpan?: number | null }[],
): Map<string, { n: number; label: string }> {
  const map = new Map<string, { n: number; label: string }>();
  const nextInPart: Record<number, number> = {};
  for (const q of questions) {
    const start = nextInPart[q.part] ?? 1;
    const span = paperSpanOf(q);
    nextInPart[q.part] = start + span;
    const n = realQuestionNumber(exam, q.part, start);
    map.set(q.id, { n, label: span > 1 ? `${n}–${n + span - 1}` : `${n}` });
  }
  return map;
}

// Nội dung câu hỏi đôi khi đã chứa số câu ở đầu ("147. Where is...") do
// dữ liệu gốc giữ lại số — khi hiển thị số inline thì bỏ số đó đi để khỏi
// lặp "147. 147. ...". Chỉ bỏ khi số đầu câu đúng bằng số đang hiển thị.
export function stripLeadingNumber(content: string, n: number): string {
  return content.replace(new RegExp(`^${n}\\.\\s*`), '');
}

// ---- Màn hình chọn kỳ thi (hiện sau đăng nhập khi chưa chọn exam) ----

const FALLBACK_EXAMS: ExamInfo[] = [
  { id: 'toeic', title: 'TOEIC', subtitle: 'Listening + Reading', scale: '10–990', testSetCount: 20, questionCount: 4000 },
  { id: 'ielts', title: 'IELTS Academic', subtitle: 'Listening + Reading', scale: 'Band 0–9', testSetCount: 1, questionCount: 80 },
];

export function ExamPicker() {
  const { setExam } = useExam();
  const { icons } = useMenuIcons();
  const nav = useNavigate();
  const [exams, setExams] = useState<ExamInfo[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api.exams().then(setExams).catch(setError);
  }, []);

  const list = exams?.length ? exams : FALLBACK_EXAMS;
  const pick = (id: string) => {
    if (id !== 'toeic' && id !== 'ielts') return;
    setExam(id);
    nav('/');
  };

  return (
    <div>
      <div className="hero">
        <h1>📚 Chọn kỳ thi</h1>
        <p className="sub">Chọn kỳ thi bạn muốn luyện — lần sau mở app sẽ vào thẳng kỳ thi này. Đổi được bất cứ lúc nào bằng nút “Đổi bài thi”.</p>
      </div>
      <ErrorBox error={error} />
      <div className="exam-pick">
        {list.map(e => (
          <div key={e.id} className="card" role="button" tabIndex={0} onClick={() => pick(e.id)}
            onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') pick(e.id); }}>
            <div style={{ fontSize: '1.6rem' }}>{e.id === 'ielts' ? icons['exam-ielts'] : icons['exam-toeic']}</div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '.3rem' }}>{e.title}</h2>
            <p className="muted">{e.subtitle}</p>
            <p>
              {e.id === 'ielts'
                ? 'Listening 4 Section + Reading 3 Passage'
                : 'Listening + Reading, 7 Part'}
            </p>
            <p><span className="stat-num">{e.testSetCount}</span> đề • <span className="stat-num">{e.questionCount}</span> câu</p>
            <p>Thang điểm: <strong>{e.scale}</strong>{e.id === 'ielts' ? ' (band ước lượng để tham khảo)' : ' (điểm ước lượng)'}</p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <span className="btn">Chọn {e.title}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
