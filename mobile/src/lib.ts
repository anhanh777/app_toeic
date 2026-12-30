// Helpers port từ frontend/src/exam.tsx (web) — logic dùng chung,
// không phụ thuộc DOM nên giữ nguyên hành vi.
import type { TestSet } from './api';
import type { ExamId } from './exam';

// Số câu THẬT trong đề. Luyện riêng 1 Part/Section thì danh sách chỉ chứa
// câu của Part đó nên số thứ tự trong danh sách (1–39) không phải số thật
// (32–70) — cộng thêm mốc đầu Part: TOEIC P1=1, P2=7, P3=32, P4=71,
// P5=101, P6=131, P7=147; IELTS Listening S1=1, S2=11, S3=21, S4=31,
// Reading P1=41, P2=54, P3=67 (part 5/6/7).
export const QUESTION_NUMBER_OFFSETS: Record<string, Record<number, number>> = {
  toeic: { 1: 1, 2: 7, 3: 32, 4: 71, 5: 101, 6: 131, 7: 147 },
  ielts: { 1: 1, 2: 11, 3: 21, 4: 31, 5: 41, 6: 54, 7: 67 },
};

export function realQuestionNumber(
  exam: string | null | undefined,
  part: number,
  indexWithinPart: number,
): number {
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

/** Nhãn ngắn cho 1 Part theo kỳ thi: "Part 1" / "Section 1" / "Passage 1". */
export function partLabel(part: number, exam: ExamId | null | undefined): string {
  if (exam === 'ielts') return part <= 4 ? `Section ${part}` : `Passage ${part - 4}`;
  return `Part ${part}`;
}

/** Tên đầy đủ cho 1 Part theo kỳ thi (dùng cho tiêu đề, thẻ chọn, thống kê). */
export function partNameFor(part: number, exam: ExamId | null | undefined): string {
  return partLabel(part, exam);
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
  return [...new Set(value.split(',').map((s) => s.trim()).filter(Boolean))].sort();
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

/** Nhãn mức cho band IELTS (chỉ để tham khảo). */
export function bandLevel(band?: number | null): string {
  if (band == null) return '—';
  if (band < 5) return 'Cơ bản';
  if (band < 6) return 'Trung bình';
  if (band < 7) return 'Khá';
  if (band < 8) return 'Tốt';
  return 'Xuất sắc';
}

// ---- Chat 1-1: giờ + ngày (port từ web Chat.tsx; tự định dạng tay,
// không dùng toLocale* để tránh khác biệt Intl trên Hermes) ----

/** Giờ gửi trong bong bóng chat: HH:mm. */
export function fmtClock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Giờ tin cuối ở danh sách chat: "Vừa xong" / "N phút trước" /
 * HH:mm hôm nay / "Hôm qua" / dd/MM. */
export function fmtRelative(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60_000 && diff >= 0) return 'Vừa xong';
  if (diff < 3_600_000 && diff >= 0) return `${Math.floor(diff / 60_000)} phút trước`;
  if (sameDay(d, now)) return fmtClock(iso);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (sameDay(d, yesterday)) return 'Hôm qua';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return d.getFullYear() === now.getFullYear() ? `${dd}/${mm}` : `${dd}/${mm}/${d.getFullYear()}`;
}

/** Khóa ngày (yyyy-m-d) để nhóm tin nhắn theo ngày trong màn chat. */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Nhãn dải phân cách ngày trong chat: "Hôm nay" / "Hôm qua" / dd/MM/yyyy. */
export function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (sameDay(d, now)) return 'Hôm nay';
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (sameDay(d, yesterday)) return 'Hôm qua';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** Bỏ dấu để tìm tên không cần gõ đúng dấu (chat: tìm bạn học). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
