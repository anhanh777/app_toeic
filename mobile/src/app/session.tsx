// Luyện tập theo Part — port của frontend/src/pages/PracticeSession.tsx.
// Danh sách liên tục (1 FlatList, render theo cửa sổ): các câu cùng 1
// đoạn văn nhóm thành 1 khối (đoạn chỉ hiện 1 lần); câu Reading trắc
// nghiệm xếp 2 câu 1 hàng khi màn rộng (≥600dp), màn hẹp xếp 1 cột.
// Chấm tức thì từng câu (api.practiceAnswer); Part 1/2 TOEIC ẩn chữ
// trước khi trả lời từng câu; 1 nút nghe duy nhất cho cả Part khi luyện
// trong 1 bộ đề có audio cấp Part.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type DictionaryEntry, type Question } from '../api';
import { useExam, type ExamId } from '../exam';
import {
  columnsForWidth,
  horizontalPadding,
  LIST_DEFAULTS_WITH_MEDIA,
  MAX_CONTENT_WIDTH,
  RADIUS,
  SPACING,
} from '../layout';
import {
  isFillIn,
  paperNumbersFor,
  partLabel,
  realQuestionNumber,
  wordCount,
} from '../lib';
import { themedCard, themedChip, themedButton, useTextSize, useTheme } from '../theme';
import AudioPlayer from '../components/AudioPlayer';
import { BackButton } from '../components/BackButton';
import { useConfirm } from '../components/ConfirmDialog';
import { LoadingLine } from '../components/LoadingLine';
import { saveWordFromLookup, useSavedWords } from '../components/WordLookup';
import PassageView, { type BlankState } from '../components/PassageView';
import QuestionView, { isListeningOnly, partName, type AnswerResult } from '../components/QuestionView';

type Block = { key: string; passageText?: string; questions: { q: Question; n: number; label: string }[] };
type Row =
  | { key: string; kind: 'cluster'; block: Block }
  | { key: string; kind: 'duo'; items: { q: Question; n: number; label: string }[] }
  | { key: string; kind: 'single'; item: { q: Question; n: number; label: string } };

/** Nhóm các câu liên tiếp cùng 1 đoạn văn (như web: cùng passageId hoặc
 * cùng passageText) — đoạn chỉ hiện 1 lần. Số n là SỐ THẬT trong đề;
 * câu gộp list_selection chiếm 2–3 số nên label hiển thị dạng khoảng
 * "11–12". */
function groupBlocks(questions: Question[], exam: ExamId, allQuestions: Question[] = questions): Block[] {
  const blocks: Block[] = [];
  const paperNumbers = paperNumbersFor(exam, allQuestions);
  questions.forEach((q) => {
    const { n, label } = paperNumbers.get(q.id) ?? { n: realQuestionNumber(exam, q.part, 1), label: `${realQuestionNumber(exam, q.part, 1)}` };
    const last = blocks[blocks.length - 1];
    const sameId = !!q.passageId && !!last && last.questions[0]?.q.passageId === q.passageId;
    const sameText = !!q.passageText && !!last && last.passageText === q.passageText;
    if ((sameId || sameText) && last) last.questions.push({ q, n, label });
    else blocks.push({ key: q.id, passageText: q.passageText, questions: [{ q, n, label }] });
  });
  return blocks;
}

function isDuoQuestion(q: Question, exam: ExamId): boolean {
  const t = q.questionType || 'multiple_choice';
  return q.part >= 5 && (t === 'multiple_choice' || t === 'choosing_title') && !isListeningOnly(q, exam);
}

// Box dịch nhanh (Google Dịch) — port của TranslateBox bên web: gõ chữ
// rồi bấm Dịch, gọi endpoint public của Google từ máy người dùng.
// Endpoint không chính thức nên thỉnh thoảng Google chặn (429); khi đó
// hiện nút mở Google Dịch với sẵn chữ đã gõ.
// Tra 1 từ tiếng Anh thì có nút "＋ Lưu vào từ vựng": nghĩa lấy đúng bản
// dịch Google vừa hiện, phiên âm/từ loại/ví dụ lấy thêm từ tra từ điển.
function TranslateBox() {
  const { colors } = useTheme();
  const { scaled } = useTextSize();
  const [text, setText] = useState('');
  const [from, setFrom] = useState<'en' | 'vi'>('en');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const savedWords = useSavedWords();
  const to = from === 'en' ? 'vi' : 'en';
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
    <View style={[styles.translateBox, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors)]}>
      <Text style={{ color: colors.text, fontWeight: '700', fontSize: scaled(16) }}>🌐 Dịch nhanh</Text>
      <View style={styles.translateLang}>
        <Text style={[styles.translateLangLabel, { color: colors.text }]}>{from === 'en' ? 'Tiếng Anh' : 'Tiếng Việt'}</Text>
        <Pressable style={[styles.translateSwap, { borderColor: colors.border }]} onPress={() => { setFrom(from === 'en' ? 'vi' : 'en'); setResult(''); setFailed(false); }} accessibilityLabel="Đổi chiều dịch">
          <Text style={{ color: colors.text, fontSize: scaled(15) }}>⇄</Text>
        </Pressable>
        <Text style={[styles.translateLangLabel, { color: colors.text }]}>{to === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'}</Text>
      </View>
      <TextInput
        style={[styles.translateInput, { color: colors.text, borderColor: colors.border }]}
        value={text}
        onChangeText={setText}
        multiline
        placeholder={from === 'en' ? 'Gõ tiếng Anh cần dịch…' : 'Gõ tiếng Việt cần dịch…'}
        placeholderTextColor={colors.muted}
        onSubmitEditing={() => void doTranslate()}
      />
      <Pressable
        style={[styles.button, { backgroundColor: colors.accent }, themedButton(colors), (!text.trim() || loading) && styles.disabled]}
        disabled={loading || !text.trim()}
        onPress={() => void doTranslate()}
      >
        <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>{loading ? 'Đang dịch…' : 'Dịch'}</Text>
      </Pressable>
      {result ? (
        <Text style={[styles.translateResult, { color: colors.text, borderColor: colors.border }]}>{result}</Text>
      ) : null}
      {result && canSave ? (
        alreadySaved ? (
          <Text style={{ color: colors.accent, fontWeight: '700', fontSize: scaled(14) }}>✓ Đã có trong từ vựng</Text>
        ) : (
          <Pressable
            style={[styles.button, { borderWidth: 1, borderColor: colors.accent, backgroundColor: 'transparent' }, saving && styles.disabled]}
            disabled={saving}
            onPress={() => void saveWord()}
          >
            <Text style={[styles.buttonText, { color: colors.accent, fontSize: scaled(14) }]}>{saving ? 'Đang lưu…' : '＋ Lưu vào từ vựng'}</Text>
          </Pressable>
        )
      ) : null}
      {saveFailed ? (
        <Text style={{ color: colors.muted, fontSize: scaled(13) }}>Không lưu được, thử lại sau nhé.</Text>
      ) : null}
      {failed ? (
        <View style={{ gap: SPACING.sm }}>
          <Text style={{ color: colors.muted, fontSize: scaled(13) }}>Google chặn tạm thời, không dịch được trong box.</Text>
          <Pressable onPress={() => void Linking.openURL(openGoogle)}>
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: scaled(14) }}>Mở Google Dịch →</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** Chuyển blocks thành các hàng FlatList: khối có đoạn văn giữ nguyên;
 * các câu duo liên tiếp không có đoạn văn gom 2 câu 1 hàng (chỉ khi màn
 * rộng); còn lại mỗi câu 1 hàng. */
function buildRows(blocks: Block[], columns: 1 | 2, exam: ExamId): { rows: Row[]; rowByQuestionId: Map<string, number> } {
  const rows: Row[] = [];
  const rowByQuestionId = new Map<string, number>();
  let duoRun: { q: Question; n: number; label: string }[] = [];
  const flushDuo = (key: string) => {
    if (!duoRun.length) return;
    const idx = rows.length;
    duoRun.forEach(({ q }) => rowByQuestionId.set(q.id, idx));
    rows.push({ key, kind: 'duo', items: duoRun });
    duoRun = [];
  };
  for (const block of blocks) {
    const duoBlock = !block.passageText && block.questions.every(({ q }) => isDuoQuestion(q, exam));
    if (duoBlock && columns === 2) {
      duoRun.push(...block.questions);
      if (duoRun.length >= 2) {
        const pair = duoRun.slice(0, 2);
        duoRun = duoRun.slice(2);
        const idx = rows.length;
        pair.forEach(({ q }) => rowByQuestionId.set(q.id, idx));
        rows.push({ key: `duo-${pair[0].q.id}`, kind: 'duo', items: pair });
      }
      continue;
    }
    flushDuo(`duo-${block.key}`);
    if (block.passageText) {
      const idx = rows.length;
      block.questions.forEach(({ q }) => rowByQuestionId.set(q.id, idx));
      rows.push({ key: block.key, kind: 'cluster', block });
    } else {
      for (const item of block.questions) {
        const idx = rows.length;
        rowByQuestionId.set(item.q.id, idx);
        rows.push({ key: item.q.id, kind: 'single', item });
      }
    }
  }
  flushDuo('duo-last');
  return { rows, rowByQuestionId };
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
  return `run-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export default function PracticeSessionScreen() {
  const params = useLocalSearchParams<{ part?: string; testSetId?: string; exam?: string; attemptId?: string; wrongOnly?: string }>();
  const { exam: ctxExam } = useExam();
  const { colors } = useTheme();
  const { scaled } = useTextSize();
  const confirm = useConfirm();
  const { width } = useWindowDimensions();
  const columns = columnsForWidth(width);

  const isFullPractice = params.part === 'all';
  const part = isFullPractice ? 0 : Number(params.part || 5);
  const attemptIdNum = Number(params.attemptId || 0);
  const wrongOnlyAttemptId = params.wrongOnly === '1' && attemptIdNum > 0 ? attemptIdNum : null;
  const qExam = params.exam;
  const exam: ExamId = qExam === 'ielts' || qExam === 'toeic' ? qExam : ctxExam ?? 'toeic';
  const isIelts = exam === 'ielts';
  const testSetId = params.testSetId || undefined;

  const [testSetTitle, setTestSetTitle] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedById, setSelectedById] = useState<Record<string, string>>({});
  const [resultById, setResultById] = useState<Record<string, AnswerResult>>({});
  // Đang chờ API chấm câu nào (nút Nộp của câu đó hiện spinner + khóa
  // lại) và đang chấm tất cả (nút Nộp tất cả hiện tiến độ từng câu).
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [submittingAll, setSubmittingAll] = useState(false);
  const [submitAllProgress, setSubmitAllProgress] = useState<{ done: number; total: number } | null>(null);
  const [guessedById, setGuessedById] = useState<Record<string, boolean>>({});
  const [causeById, setCauseById] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [runKind, setRunKind] = useState<'full' | 'wrong'>('full');
  const [activeQuestionIds, setActiveQuestionIds] = useState<string[] | null>(null);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  const [recordingCompletion, setRecordingCompletion] = useState(false);
  const [completionError, setCompletionError] = useState('');
  const runKeyRef = useRef(newPracticeRunKey());
  const completionAttemptedKeyRef = useRef('');
  const startedAtRef = useRef(0);
  // Chế độ chấm: 'instant' = chấm từng câu ngay khi nộp (mặc định, như
  // cũ); 'submit-all' = làm hết rồi nộp 1 lần. Khóa khi đã chọn đáp án
  // câu đầu tiên — không đổi chế độ giữa buổi luyện.
  const [gradingMode, setGradingMode] = useState<'instant' | 'submit-all'>('instant');
  const [submittedAll, setSubmittedAll] = useState(false);
  const [partMedia, setPartMedia] = useState<Record<number, string>>({});
  const [partMediaLoaded, setPartMediaLoaded] = useState(false);
  const listRef = useRef<FlatList<Row> | null>(null);

  // Đổi Part/đề/kỳ thi: reset toàn bộ state của buổi luyện ngay trong
  // lúc render (pattern "adjusting state when props change"); việc tải
  // câu hỏi nằm trong effect bên dưới.
  const sessionKey = `${part}|${testSetId ?? ''}|${exam}|${wrongOnlyAttemptId ?? ''}`;
  const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
  if (prevSessionKey !== sessionKey) {
    setPrevSessionKey(sessionKey);
    setLoading(true);
    // Part đọc (5–7) không có audio cấp Part nên coi như đã tải xong.
    setPartMediaLoaded(part > 4 && !isFullPractice);
    setQuestions([]);
    setSelectedById({});
    setResultById({});
    setGuessedById({});
    setCauseById({});
    setFinished(false);
    setRunKind('full');
    setActiveQuestionIds(null);
    setSummary(null);
    setCompletionError('');
    setGradingMode('instant');
    setSubmittedAll(false);
    setError(null);
    setTestSetTitle('');
  }

  useEffect(() => {
    runKeyRef.current = newPracticeRunKey();
    completionAttemptedKeyRef.current = '';
    startedAtRef.current = Date.now();
  }, [sessionKey]);

  useEffect(() => {
    if (testSetId) api.testSet(testSetId).then((t) => setTestSetTitle(t.title)).catch(() => undefined);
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
          setActiveQuestionIds(ids.length ? ids : (r.wrongQuestionIds ?? []));
          setRunKind('wrong');
        })
      : Promise.resolve();
    Promise.all([loadQuestions, loadWrong])
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, [part, testSetId, exam, isFullPractice, wrongOnlyAttemptId]);

  const isListening = !isFullPractice && part <= 4;
  const usePartAudio = isListening && !!testSetId && !!partMedia[part];
  const ieltsNoAudio =
    isIelts && partMediaLoaded && !questions.some((q) => q.audioUrl) &&
    (isFullPractice ? ![1, 2, 3, 4].some((pp) => partMedia[pp]) : isListening && !partMedia[part]);
  // TOEIC: Part thiếu audio cũng chỉ báo 1 lần ở đầu Part (như IELTS),
  // không vẽ hộp "chưa có audio" trong từng câu nữa (QuestionView chỉ
  // vẽ player khi có file thật). Chỉ báo khi đã biết rõ đề (testSetId):
  // luyện toàn ngân hàng thì không biết audio của từng đề.
  const toeicNoAudio =
    !isIelts && !!testSetId && partMediaLoaded && !questions.some((q) => q.audioUrl) &&
    (isFullPractice ? ![1, 2, 3, 4].some((pp) => partMedia[pp]) : isListening && !partMedia[part]);
  const noAudio = ieltsNoAudio || toeicNoAudio;

  const visibleQuestions = useMemo(
    () => (activeQuestionIds && !finished
      ? questions.filter((q) => activeQuestionIds.includes(q.id))
      : questions),
    [questions, activeQuestionIds, finished],
  );
  const score = useMemo(() => ({
    correct: visibleQuestions.filter((q) => resultById[q.id]?.correct).length,
    done: submittedAll ? visibleQuestions.length : visibleQuestions.filter((q) => resultById[q.id]).length,
  }), [visibleQuestions, resultById, submittedAll]);

  const blocks = useMemo(
    () => groupBlocks(visibleQuestions, exam, questions),
    [visibleQuestions, exam, questions],
  );
  const { rows, rowByQuestionId } = useMemo(() => buildRows(blocks, columns, exam), [blocks, columns, exam]);

  // Đếm số lần mỗi tiêu đề được chọn (matching_headings) để cảnh báo khi
  // 2 câu trong cùng 1 passage chọn trùng 1 tiêu đề.
  const headingCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    visibleQuestions.forEach((q) => {
      if (q.questionType === 'matching_headings') {
        const v = selectedById[q.id];
        if (v) counts[v] = (counts[v] ?? 0) + 1;
      }
    });
    return counts;
  }, [visibleQuestions, selectedById]);

  // Số câu theo số thật (cho chip Part 6 bấm để tới câu hỏi).
  const idByNum = useMemo(() => {
    const map: Record<number, string> = {};
    blocks.forEach((b) => b.questions.forEach(({ q, n }) => {
      map[n] = q.id;
    }));
    return map;
  }, [blocks]);

  // Số thật theo id câu (để báo lỗi giới hạn từ đúng số câu).
  const nById = useMemo(() => {
    const map: Record<string, number> = {};
    blocks.forEach((b) => b.questions.forEach(({ q, n }) => {
      map[q.id] = n;
    }));
    return map;
  }, [blocks]);

  // Số câu đã chọn đáp án (cho nút "Nộp tất cả").
  const answeredCount = useMemo(
    () => visibleQuestions.filter((q) => selectedById[q.id]).length,
    [visibleQuestions, selectedById],
  );
  // Khóa chọn chế độ chấm khi đã chọn đáp án câu đầu tiên.
  const modeLocked = finished || runKind === 'wrong' || visibleQuestions.some((q) => selectedById[q.id]);

  // Callback ổn định (dùng ref đọc state mới nhất) để QuestionView memo
  // không bị phá mỗi lần parent re-render.
  const stateRef = useRef({ selectedById, resultById, questions: visibleQuestions, gradingMode, nById, runKind, isFullPractice });
  useEffect(() => {
    stateRef.current = { selectedById, resultById, questions: visibleQuestions, gradingMode, nById, runKind, isFullPractice };
  });

  const handleSelect = useCallback((id: string, v: string) => {
    setSelectedById((m) => ({ ...m, [id]: v }));
  }, []);
  const handleGuessedChange = useCallback((id: string, b: boolean) => {
    setGuessedById((m) => ({ ...m, [id]: b }));
  }, []);
  const handleCauseLogged = useCallback((id: string, code: string) => {
    setCauseById((m) => ({ ...m, [id]: code }));
  }, []);
  const handleAudioError = useCallback((e: unknown) => {
    setError(e instanceof Error ? e.message : String(e));
  }, []);

  const buildSummary = useCallback((
    kind: 'full' | 'wrong',
    qs: Question[],
    results: Record<string, AnswerResult> = resultById,
    submitted = submittedAll,
  ): PracticeSummary => {
    const wrongIds = qs.filter((q) => !results[q.id]?.correct).map((q) => q.id);
    const done = submitted ? qs.length : qs.filter((q) => results[q.id]).length;
    return {
      kind,
      correct: qs.filter((q) => results[q.id]?.correct).length,
      total: qs.length,
      wrongIds,
      complete: qs.length > 0 && done >= qs.length,
    };
  }, [resultById, submittedAll]);

  const showSummary = useCallback((
    kind: 'full' | 'wrong',
    qs: Question[],
    results?: Record<string, AnswerResult>,
    submitted?: boolean,
  ) => {
    setSummary(buildSummary(kind, qs, results, submitted));
    setFinished(true);
  }, [buildSummary]);

  const handleSubmit = useCallback(
    async (id: string) => {
      const { selectedById: sel, resultById: res, questions: qs, gradingMode: mode, runKind: kind, isFullPractice: full } = stateRef.current;
      // Chế độ nộp tất cả: không có chấm từng câu (nút nộp từng câu đã ẩn).
      if (mode === 'submit-all') return;
      const q = qs.find((x) => x.id === id);
      const selected = sel[id];
      if (!q || !selected || res[id]) return;
      if (isFillIn(q.questionType) && q.wordLimit != null && wordCount(selected) > q.wordLimit) {
        setError(`Quá giới hạn số từ cho câu này (tối đa ${q.wordLimit} từ). Hãy rút gọn đáp án rồi nộp lại.`);
        return;
      }
      try {
        setSubmittingId(q.id);
        const r = await api.practiceAnswer(q.id, selected, { wrongReview: kind === 'wrong', fullPractice: full && kind !== 'wrong' });
        const nextResults = { ...res, [q.id]: r };
        setResultById((m) => ({ ...m, [q.id]: r }));
        if (qs.length > 0 && qs.every((item) => nextResults[item.id])) {
          showSummary(kind, qs, nextResults, false);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setSubmittingId(null);
      }
    },
    [showSummary],
  );

  // Nộp tất cả (chế độ 'submit-all'): kiểm tra giới hạn từ TRƯỚC cho
  // mọi câu điền từ đã làm, rồi chấm tuần tự từng câu đã làm theo thứ
  // tự trong đề. Câu chưa làm thì reveal đáp án đúng + giải thích
  // (backend không ghi attempt/câu sai/XP) — tính là sai. Lỗi giữa
  // chừng khi chấm thì dừng; câu đã chấm giữ nguyên kết quả.
  const handleSubmitAll = useCallback(async () => {
    const doSubmit = async () => {
      const { selectedById: sel, resultById: res, questions: qs, nById: nums, runKind: kind, isFullPractice: full } = stateRef.current;
      const nextResults = { ...res };
      // (a) Kiểm tra giới hạn từ cho MỌI câu điền từ đã làm — lỗi thì
      // dừng, chưa nộp gì cả.
      for (const q of qs) {
        const v = sel[q.id];
        if (!v || res[q.id]) continue;
        if (isFillIn(q.questionType) && q.wordLimit != null && wordCount(v) > q.wordLimit) {
          setError(
            `Câu ${nums[q.id] ?? '?'}: quá giới hạn số từ (tối đa ${q.wordLimit} từ). Hãy rút gọn đáp án rồi nộp lại.`,
          );
          return;
        }
      }
      // (b) Chấm tuần tự các câu đã làm, chưa chấm.
      const answeredCount = qs.filter((q) => sel[q.id]).length;
      setSubmittingAll(true);
      setSubmitAllProgress({ done: 0, total: answeredCount });
      try {
        let done = 0;
        for (const q of qs) {
          const r = res[q.id];
          if (r) {
            done += 1;
          }
        }
        setSubmitAllProgress({ done, total: answeredCount });
        for (const q of qs) {
          const v = sel[q.id];
          if (!v || res[q.id]) continue;
          try {
            const r = await api.practiceAnswer(q.id, v, { wrongReview: kind === 'wrong', fullPractice: full && kind !== 'wrong' });
            nextResults[q.id] = r;
            setResultById((m) => ({ ...m, [q.id]: r }));
            done += 1;
            setSubmitAllProgress({ done, total: answeredCount });
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
            return;
          }
        }
      // (b2) Câu chưa làm: hiện đáp án đúng + giải thích (reveal —
      // backend không ghi attempt/câu sai/XP). Lỗi thì bỏ qua, câu đó
      // giữ nguyên dòng "Chưa làm".
      for (const q of qs) {
        const v = sel[q.id];
        if (v || res[q.id]) continue;
        try {
          const r = await api.practiceAnswer(q.id, '', { reveal: true });
          nextResults[q.id] = r;
          setResultById((m) => ({ ...m, [q.id]: r }));
        } catch {
          // giữ nguyên "Chưa làm"
        }
      }
      // (c) Xong: câu chưa làm tính là sai trong tổng số.
      setSubmittedAll(true);
      showSummary(kind, qs, nextResults, true);
      } finally {
        setSubmittingAll(false);
        setSubmitAllProgress(null);
      }
    };
    const { selectedById: sel, questions: qs } = stateRef.current;
    const answered = qs.filter((q) => sel[q.id]).length;
    if (!answered) return;
    const unanswered = qs.length - answered;
    if (unanswered > 0) {
      const ok = await confirm({
        title: `Còn ${unanswered} câu chưa làm, vẫn nộp?`,
        confirmText: 'Nộp',
        cancelText: 'Để sau',
      });
      if (!ok) return;
    }
    void doSubmit();
  }, [confirm, showSummary]);

  useEffect(() => {
    if (finished) {
      try { listRef.current?.scrollToOffset({ offset: 0, animated: true }); } catch { /* bo qua */ }
    }
  }, [finished]);

  const canRecordCompletion = !!(
    summary?.kind === 'full' && summary.complete && testSetId
  );

  const recordCompletion = useCallback(async () => {
    if (!canRecordCompletion || !testSetId) return;
    const key = runKeyRef.current;
    if (completionAttemptedKeyRef.current === key) return;
    completionAttemptedKeyRef.current = key;
    setRecordingCompletion(true);
    setCompletionError('');
    try {
      const result = await api.completePracticeSession({
        testSetId,
        part,
        exam,
        unansweredIds: questions.filter((q) => !selectedById[q.id]).map((q) => q.id),
        durationSec: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
        idempotencyKey: key,
      });
      if (runKeyRef.current === key) {
        setSummary((cur) => (cur ? { ...cur, recordedRuns: result.stats?.completedRuns } : cur));
      }
    } catch {
      if (runKeyRef.current === key) {
        completionAttemptedKeyRef.current = '';
        setCompletionError('Chưa lưu được lượt luyện này. Bấm thử lưu lại nhé.');
      }
    } finally {
      setRecordingCompletion(false);
    }
  }, [canRecordCompletion, testSetId, part, exam, questions, selectedById]);

  useEffect(() => {
    if (finished && canRecordCompletion) void recordCompletion();
  }, [finished, canRecordCompletion, recordCompletion]);

  const retryFullPart = useCallback(() => {
    setSelectedById({});
    setResultById({});
    setGuessedById({});
    setCauseById({});
    setSubmittedAll(false);
    setFinished(false);
    setSummary(null);
    setActiveQuestionIds(null);
    setRunKind('full');
    setCompletionError('');
    runKeyRef.current = newPracticeRunKey();
    completionAttemptedKeyRef.current = '';
    startedAtRef.current = Date.now();
    try { listRef.current?.scrollToOffset({ offset: 0, animated: true }); } catch { /* bo qua */ }
  }, []);

  const redoWrongQuestions = useCallback(() => {
    const ids = summary?.wrongIds || [];
    if (!ids.length) return;
    const idSet = new Set(ids);
    const drop = <T,>(record: Record<string, T>) => Object.fromEntries(
      Object.entries(record).filter(([id]) => !idSet.has(id)),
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
    try { listRef.current?.scrollToOffset({ offset: 0, animated: true }); } catch { /* bo qua */ }
  }, [summary]);

  const scrollToQuestion = useCallback(
    (num: number) => {
      const qid = idByNum[num];
      if (!qid) return;
      const idx = rowByQuestionId.get(qid);
      if (idx == null) return;
      try {
        listRef.current?.scrollToIndex({ index: idx, viewPosition: 0.5 });
      } catch {
        /* FlatList chưa render tới hàng đó — bỏ qua */
      }
    },
    [idByNum, rowByQuestionId],
  );

  // Thoát = quay lại màn trước (pop), KHÔNG push thêm 1 màn mới:
  // push sẽ xếp chồng cùng 1 trang luyện đề nhiều lần lên stack, khiến
  // nút Back của điện thoại cứ quay lại trang cũ thay vì về danh sách.
  const exit = useCallback(() => {
    // Thoat ra danh sach chon de cua Part dang luyen (nhu web), khong
    // quay lai chi tiet de vua lam keo bam Part lai vao dung de cu.
    if (isFullPractice) router.replace('/practice');
    else router.replace({ pathname: '/part-sets', params: { part: String(part), exam } });
  }, [part, exam, isFullPractice]);

  const renderQuestion = useCallback(
    (q: Question, n: number, label: string) => {
      const result = resultById[q.id] ?? null;
      // Part 1/2 TOEIC: ẩn chữ trước khi trả lời từng câu, trả lời xong
      // mới hiện lại đầy đủ.
      const hideText = exam === 'toeic' && (q.part === 1 || q.part === 2) && !result;
      return (
        <QuestionView
          q={q}
          n={n}
          label={label}
          exam={exam}
          selected={selectedById[q.id] ?? ''}
          onSelect={handleSelect}
          mode="practice"
          result={result}
          onSubmit={handleSubmit}
          submitting={submittingId === q.id}
          // Nộp tất cả: ẩn nút nộp từng câu; sau khi nộp, khóa cả câu
          // chưa làm (không gọi API cho đáp án rỗng).
          hideSubmitButton={gradingMode === 'submit-all'}
          submittedAll={submittedAll}
          guessed={!!guessedById[q.id]}
          onGuessedChange={handleGuessedChange}
          causeLogged={!!causeById[q.id]}
          onCauseLogged={handleCauseLogged}
          hideText={hideText}
          isListening={q.part <= 4}
          usePartAudio={usePartAudio}
          audioUrl={q.audioUrl || partMedia[q.part]}
          onAudioError={handleAudioError}
          duplicateHeading={
            q.questionType === 'matching_headings' && !!selectedById[q.id] && (headingCounts[selectedById[q.id]] ?? 0) > 1
          }
        />
      );
    },
    [
      exam, selectedById, resultById, guessedById, causeById, headingCounts,
      handleSelect, handleSubmit, handleGuessedChange, handleCauseLogged,
      handleAudioError, usePartAudio, partMedia,
      gradingMode, submittedAll, submittingId,
    ],
  );

  const renderRow = useCallback(
    ({ item }: { item: Row }) => {
      if (item.kind === 'cluster') {
        const block = item.block;
        const bPart = block.questions[0]?.q.part ?? 0;
        const isReading = exam === 'toeic' ? bPart >= 6 : bPart >= 5;
        const isP6Block = exam === 'toeic' && bPart === 6;
        const blanks: Record<number, BlankState> = {};
        if (isP6Block) {
          for (const { q, n } of block.questions) {
            const sel = selectedById[q.id] ?? '';
            const res = resultById[q.id];
            if (sel || res) blanks[n] = { selected: sel || undefined, graded: res ? res.correct : null };
          }
        }
        const allDuo = block.questions.every(({ q }) => isDuoQuestion(q, exam));
        const qs = block.questions;
        const duoPairs: { q: Question; n: number; label: string }[][] = [];
        if (allDuo && columns === 2) {
          for (let i = 0; i < qs.length; i += 2) duoPairs.push(qs.slice(i, i + 2));
        }
        return (
          <View style={styles.cluster}>
            {block.passageText ? (
              <View style={[styles.passage, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }, themedCard(colors, 'card')]}>
                <PassageView
                  text={block.passageText}
                  isP6={isP6Block}
                  blanks={blanks}
                  onBlankClick={scrollToQuestion}
                  wordLookup={isReading}
                />
              </View>
            ) : null}
            {duoPairs.length ? (
              duoPairs.map((pair) => (
                <View key={pair[0].q.id} style={styles.duoRow}>
                  {pair.map(({ q, n, label }) => (
                    <View key={q.id} style={styles.duoCell}>
                      {renderQuestion(q, n, label)}
                    </View>
                  ))}
                  {pair.length === 1 ? <View style={styles.duoCell} /> : null}
                </View>
              ))
            ) : (
              qs.map(({ q, n, label }) => <View key={q.id}>{renderQuestion(q, n, label)}</View>)
            )}
          </View>
        );
      }
      if (item.kind === 'duo') {
        return (
          <View style={styles.duoRow}>
            {item.items.map(({ q, n, label }) => (
              <View key={q.id} style={styles.duoCell}>
                {renderQuestion(q, n, label)}
              </View>
            ))}
            {item.items.length === 1 ? <View style={styles.duoCell} /> : null}
          </View>
        );
      }
      return renderQuestion(item.item.q, item.item.n, item.item.label);
    },
    [colors, columns, exam, renderQuestion, resultById, scrollToQuestion, selectedById],
  );

  const audioParts = isFullPractice
    ? [1, 2, 3, 4].filter((pp) => partMedia[pp] && visibleQuestions.some((q) => q.part === pp))
    : usePartAudio ? [part] : [];
  const pad = horizontalPadding(width);
  // Khoảng cách trên cùng tường minh (như màn Thi thử): header không
  // được vẽ lấn lên status bar — lấy max của inset hệ thống và chiều
  // cao status bar Android.
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, StatusBar.currentHeight ?? 0) + SPACING.md;

  if (loading || ((isListening || isFullPractice) && !!testSetId && !partMediaLoaded)) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingLine location="page" text="Đang tải câu hỏi…" />
      </SafeAreaView>
    );
  }

  if (!questions.length) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={[styles.center, { paddingHorizontal: pad }]}>
          {error ? <Text style={{ color: colors.danger, fontSize: scaled(15) }}>{error}</Text> : null}
          <Text style={{ color: colors.text, fontSize: scaled(16), textAlign: 'center' }}>
            {isFullPractice ? 'Chưa có câu hỏi trong đề này.' : `Chưa có câu hỏi cho ${isIelts ? partLabel(part, exam) : `Part ${part}`} này.`}
          </Text>
          <Pressable style={[styles.button, { backgroundColor: colors.accent }, themedButton(colors)]} onPress={exit}>
            <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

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
      <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
        <Text style={[styles.title, { color: colors.text, fontSize: scaled(20) }]}>{title}</Text>
        {testSetTitle ? (
          <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>📚 {testSetTitle}</Text>
        ) : null}
        <Text style={[styles.big, { color: colors.text, fontSize: scaled(22) }]}>
          {summary.correct}/{summary.total} câu đúng ({percent}%)
        </Text>
        <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
          {summary.wrongIds.length > 0
            ? `Còn ${summary.wrongIds.length} câu sai/chưa làm`
            : 'Không còn câu sai 🎉'}
        </Text>
        {summary.kind === 'full' && summary.complete && testSetId ? (
          <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
            {recordingCompletion
              ? 'Đang lưu lượt luyện…'
              : summary.recordedRuns
                ? `Đã lưu lượt luyện ${isFullPractice ? 'cả đề' : 'này'} • Tổng cộng ${summary.recordedRuns} lần`
                : completionError || 'Đang lưu lượt luyện…'}
          </Text>
        ) : null}
        <View style={styles.btnRow}>
          {summary.wrongIds.length > 0 ? (
            <Pressable style={[styles.button, styles.flexButton, { backgroundColor: colors.accent }, themedButton(colors)]} onPress={redoWrongQuestions}>
              <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>
                Ôn câu sai ngay ({summary.wrongIds.length})
              </Text>
            </Pressable>
          ) : null}
          {!summary.complete ? (
            <Pressable
              style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]}
              onPress={() => { setFinished(false); setSummary(null); }}
            >
              <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Tiếp tục làm</Text>
            </Pressable>
          ) : null}
          <Pressable style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]} onPress={retryFullPart}>
            <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>{retryLabel}</Text>
          </Pressable>
          {completionError ? (
            <Pressable
              style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }, recordingCompletion && styles.disabled]}
              disabled={recordingCompletion}
              onPress={() => void recordCompletion()}
            >
              <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Thử lưu lại</Text>
            </Pressable>
          ) : null}
          <Pressable style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]} onPress={exit}>
            <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Chọn đề khác</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Câu điền từ (IELTS): bàn phím iOS che nút "Nộp đáp án" + thanh
          dưới "Nộp tất cả / Xem kết quả" — đẩy cả buổi luyện lên khi gõ
          (Android đã resize sẵn). */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <View style={[styles.container, { paddingHorizontal: pad, paddingTop: topPad }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <BackButton onPress={exit} />
            <View style={styles.headerText}>
              {testSetTitle ? (
                <Text style={[styles.tag, { color: colors.muted, fontSize: scaled(13) }]}>📚 {testSetTitle}</Text>
              ) : null}
              <Text
                style={[
                  styles.title,
                  // Chữ 18 thay vì 20: tiêu đề viết hoa ("SECTION 2 — LISTENING") dài, 20 vỡ 2 dòng xấu ở màn hẹp và 25 ở mức Rất lớn
                  { color: colors.examBlue, fontSize: scaled(18), textTransform: 'uppercase' },
                ]}
              >
                {wrongOnlyAttemptId && runKind === 'wrong'
                  ? 'Ôn câu sai của bài thi thử'
                  : isFullPractice
                    ? 'Luyện cả đề'
                    : isIelts
                      ? `${partLabel(part, exam)} — ${part <= 4 ? 'Listening' : 'Reading'}`
                      : partName(part)}
              </Text>
            </View>
          </View>
          <Text style={[styles.badge, { color: colors.text, fontSize: scaled(14), borderColor: colors.border }, themedChip(colors)]}>
            Đã làm {score.done}/{visibleQuestions.length}
          </Text>
        </View>
        {error ? <Text style={{ color: colors.danger, fontSize: scaled(14) }}>{error}</Text> : null}
        <View style={[styles.modeRow, { borderColor: colors.border }, modeLocked && styles.disabled, themedCard(colors, 'compact')]}>
          <Pressable
            style={[
              styles.modeOption,
              gradingMode === 'instant' && { backgroundColor: colors.accent },
            ]}
            disabled={modeLocked}
            onPress={() => setGradingMode('instant')}
            accessibilityLabel="Chấm từng câu"
          >
            <Text
              style={{
                color: gradingMode === 'instant' ? colors.onAccent : colors.text,
                fontSize: scaled(14),
                fontWeight: '700',
                textAlign: 'center',
              }}
            >
              Chấm từng câu
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.modeOption,
              gradingMode === 'submit-all' && { backgroundColor: colors.accent },
            ]}
            disabled={modeLocked}
            onPress={() => setGradingMode('submit-all')}
            accessibilityLabel="Làm xong mới chấm"
          >
            <Text
              style={{
                color: gradingMode === 'submit-all' ? colors.onAccent : colors.text,
                fontSize: scaled(14),
                fontWeight: '700',
                textAlign: 'center',
              }}
            >
              Làm xong mới chấm
            </Text>
          </Pressable>
        </View>
        {modeLocked && !submittedAll ? (
          <Text style={{ color: colors.muted, fontSize: scaled(13) }}>
            Đã chọn đáp án nên không đổi được chế độ chấm trong buổi này.
          </Text>
        ) : null}
        <FlatList
          ref={listRef}
          data={rows}
          keyExtractor={(r) => r.key}
          renderItem={renderRow}
          contentContainerStyle={styles.list}
          onScrollToIndexFailed={() => {
            /* hàng chưa render — bỏ qua, người dùng tự cuộn */
          }}
          ListHeaderComponent={
            finished && summary || audioParts.length || noAudio ? (
              <View style={styles.listHead}>
                {finished && summary ? renderSummary() : null}
                {audioParts.map((pp) => (
                  <View key={pp} style={styles.listHead}>
                    <AudioPlayer audioUrl={partMedia[pp]} stopKey={`part-${pp}`} onError={handleAudioError} />
                    <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
                      🎧 Nghe cả {isIelts ? `Section ${pp}` : `Part ${pp}`}{finished ? '' : ' — bấm 1 lần rồi làm hết các câu trong lúc nghe.'}
                    </Text>
                  </View>
                ))}
                {ieltsNoAudio ? (
                  <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
                    📌 Bộ đề mẫu chưa có audio — bạn vẫn làm bài bình thường.
                  </Text>
                ) : null}
                {toeicNoAudio ? (
                  <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
                    📌 Đề này chưa có file audio — bạn vẫn làm bài bình thường.
                  </Text>
                ) : null}
              </View>
            ) : undefined
          }
          {...LIST_DEFAULTS_WITH_MEDIA}
          ListFooterComponent={<TranslateBox />}
        />
        <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <Text
            style={[
              styles.progress,
              {
                color: colors.text,
                fontSize: scaled(14),
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
              themedChip(colors),
            ]}
          >
            Đã làm {score.done}/{visibleQuestions.length} • Đúng {score.correct}
          </Text>
          <Pressable style={[styles.barButton, { borderColor: colors.border }]} onPress={exit}>
            <Text style={{ color: colors.text, fontSize: scaled(14) }}>← Thoát</Text>
          </Pressable>
          {finished && summary ? (
            <>
              {summary.wrongIds.length > 0 ? (
                <Pressable style={[styles.barButton, { backgroundColor: colors.accent }, themedButton(colors)]} onPress={redoWrongQuestions}>
                  <Text style={{ color: colors.onAccent, fontSize: scaled(14), fontWeight: '700' }}>Ôn câu sai ngay</Text>
                </Pressable>
              ) : null}
              <Pressable style={[styles.barButton, { borderColor: colors.border }]} onPress={retryFullPart}>
                <Text style={{ color: colors.text, fontSize: scaled(14), fontWeight: '700' }}>{retryLabel}</Text>
              </Pressable>
            </>
          ) : gradingMode === 'submit-all' && !submittedAll ? (
            <Pressable
              style={[styles.barButton, { backgroundColor: colors.accent }, (answeredCount === 0 || submittingAll) && styles.disabled, themedButton(colors)]}
              disabled={answeredCount === 0 || submittingAll}
              onPress={handleSubmitAll}
            >
              <Text style={{ color: colors.onAccent, fontSize: scaled(14), fontWeight: '700' }}>
                {submittingAll ? `Đang chấm…${submitAllProgress ? ` ${submitAllProgress.done}/${submitAllProgress.total}` : ''}` : `Nộp tất cả · ${answeredCount}/${visibleQuestions.length} câu`}
              </Text>
            </Pressable>
          ) : (
            <Pressable style={[styles.barButton, { backgroundColor: colors.accent }, themedButton(colors)]} onPress={() => showSummary(runKind, visibleQuestions)}>
              <Text style={{ color: colors.onAccent, fontSize: scaled(14), fontWeight: '700' }}>Xem kết quả</Text>
            </Pressable>
          )}
        </View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', paddingTop: SPACING.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap', marginBottom: SPACING.sm },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 1, flexShrink: 1 },
  headerText: { flexShrink: 1, gap: 2 },
  tag: { flexWrap: 'wrap' },
  title: { fontWeight: '700', flexWrap: 'wrap' },
  badge: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  list: { gap: SPACING.md, paddingBottom: SPACING.md },
  listHead: { gap: SPACING.sm },
  cluster: { gap: SPACING.md },
  passage: { borderWidth: 1, borderRadius: RADIUS.card, padding: SPACING.md },
  duoRow: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  duoCell: { flex: 1, minWidth: 0 },
  line: { flexWrap: 'wrap' },
  big: { fontWeight: '700', textAlign: 'center' },
  card: { borderWidth: 1, borderRadius: RADIUS.card, padding: SPACING.lg, gap: SPACING.md, width: '100%', alignItems: 'center' },
  summaryCard: { borderWidth: 1, borderRadius: RADIUS.card, padding: SPACING.lg, gap: SPACING.sm, width: '100%' },
  btnRow: { flexDirection: 'row', gap: SPACING.md, width: '100%', flexWrap: 'wrap' },
  button: { borderRadius: RADIUS.button, paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  // 3 nút cuối ("Quay lại đề thi" / "Ôn câu sai" / "Về trang chủ") mà
  // flex:1 cả 3 trên màn 360dp thì mỗi nút chỉ ~100dp, chữ vỡ 3 dòng —
  // cho mỗi nút rộng tối thiểu để tự xuống 2 nút/hàng.
  flexButton: { flex: 1, minWidth: 140 },
  buttonText: { fontWeight: '700', textAlign: 'center' },
  bottomBar: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: SPACING.sm,
    flexWrap: 'wrap',
  },
  // Thanh tiến độ ở thanh dưới — dạng pill bo tròn như web
  // (.practice-bar .progress: viền + bo 999px + padding).
  progress: {
    flexGrow: 1,
    flexShrink: 1,
    flexWrap: 'wrap',
    fontWeight: '700',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  barButton: { borderWidth: 1, borderRadius: RADIUS.button, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, minHeight: 44, justifyContent: 'center' },
  modeRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADIUS.button,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  modeOption: { flex: 1, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  disabled: { opacity: 0.6 },
  // Box dich nhanh (Google Dich) — chan cuoi danh sach cau hoi.
  translateBox: { borderWidth: 1, borderRadius: RADIUS.card, padding: SPACING.lg, gap: SPACING.md, width: '100%' },
  translateLang: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  translateLangLabel: { flex: 1, textAlign: 'center', fontWeight: '700' },
  translateSwap: { borderWidth: 1, borderRadius: RADIUS.button, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, alignItems: 'center', justifyContent: 'center', minHeight: 44, minWidth: 44 },
  translateInput: { borderWidth: 1, borderRadius: RADIUS.button, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, minHeight: 64, textAlignVertical: 'top' },
  translateResult: { borderWidth: 1, borderRadius: RADIUS.button, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, lineHeight: 22 },
});
