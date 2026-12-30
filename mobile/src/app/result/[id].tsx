// Kết quả thi thử — port của frontend/src/pages/Result.tsx.
// GET /api/tests/:id/result: hiện TẤT CẢ câu (không chỉ câu sai), lọc
// Tất cả / ✓ Đúng / ✗ Sai + số lượng, số câu thật, badge trạng thái,
// giải thích/transcript/đoạn văn. IELTS câu sai/chưa trả lời bị cổng
// sau RootCausePicker (phải ghi nguyên nhân gốc mới hiện đáp án đúng).
// Toàn màn hình là MỘT vùng cuộn duy nhất: tiêu đề + mascot + thẻ điểm
// + điểm theo Part + bộ lọc + chi tiết từng câu + nút cuối trang cuộn
// cùng nhau trong 1 FlatList (header/footer) — không còn FlatList con
// cuộn riêng trong View cố định như trước.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { api, scoreLevel, type Question, type TestResultDetail } from '../../api';
import { bandLevel, isFillIn, isMultiAnswer, paperNumbersFor, parseSelectedLabels, partLabel, partNameFor, realQuestionNumber, stripLeadingNumber } from '../../lib';
import type { ExamId } from '../../exam';
import { CARD_PADDING, columnsForWidth, horizontalPadding, LIST_DEFAULTS, MAX_CONTENT_WIDTH, RADIUS, SPACING } from '../../layout';
import { themedBarTrack, themedCard, themedChip, themedButton, useTextSize, useTheme } from '../../theme';
import { BackButton } from '../../components/BackButton';
import RootCausePicker, { skillOfPart } from '../../components/RootCausePicker';
import { TierBadge } from '../../components/TierBadge';
import { WordText } from '../../components/WordLookup';
import PassageView, { type BlankState } from '../../components/PassageView';
import QuestionView, { isListeningOnly, partName, type AnswerResult } from '../../components/QuestionView';

type Filter = 'all' | 'correct' | 'wrong';

interface DetailRow {
  d: TestResultDetail;
  n: number;
  /** Nhãn số để hiển thị: "11" hoặc "11–12" với câu gộp list_selection. */
  label: string;
}

/** 1 câu trong chế độ "Xem trên đề": câu hỏi tổng hợp từ detail + detail gốc. */
interface PaperItem {
  q: Question;
  d: TestResultDetail;
  n: number;
  label: string;
}
interface PaperBlock {
  key: string;
  part: number;
  passageText?: string | null;
  items: PaperItem[];
}
type PaperRow =
  | { key: string; kind: 'part'; part: number }
  | { key: string; kind: 'cluster'; block: PaperBlock }
  | { key: string; kind: 'duo'; items: PaperItem[] }
  | { key: string; kind: 'single'; item: PaperItem };

/** Nhóm các câu liên tiếp cùng 1 đoạn văn (như màn luyện: cùng passageId
 * hoặc cùng passageText) — đoạn chỉ hiện 1 lần. */
function groupPaperBlocks(items: PaperItem[]): PaperBlock[] {
  const blocks: PaperBlock[] = [];
  for (const item of items) {
    const last = blocks[blocks.length - 1];
    const sameId = !!item.q.passageId && !!last && last.items[0]?.q.passageId === item.q.passageId;
    const sameText = !!item.q.passageText && !!last && last.passageText === item.q.passageText;
    if ((sameId || sameText) && last) last.items.push(item);
    else blocks.push({ key: item.q.id, part: item.q.part, passageText: item.q.passageText, items: [item] });
  }
  return blocks;
}

function isDuoPaperQuestion(q: Question, exam: ExamId): boolean {
  const t = q.questionType || 'multiple_choice';
  return q.part >= 5 && (t === 'multiple_choice' || t === 'choosing_title') && !isListeningOnly(q, exam);
}

/** Chuyển blocks thành các hàng FlatList (như màn luyện) + 1 hàng tiêu đề
 * mỗi khi chuyển Part/Section. */
function buildPaperRows(
  blocks: PaperBlock[],
  columns: 1 | 2,
  exam: ExamId,
): { rows: PaperRow[]; rowByQuestionId: Map<string, number> } {
  const rows: PaperRow[] = [];
  const rowByQuestionId = new Map<string, number>();
  let duoRun: PaperItem[] = [];
  const flushDuo = (key: string) => {
    if (!duoRun.length) return;
    const idx = rows.length;
    duoRun.forEach(({ q }) => rowByQuestionId.set(q.id, idx));
    rows.push({ key, kind: 'duo', items: duoRun });
    duoRun = [];
  };
  let prevPart = -1;
  for (const block of blocks) {
    if (block.part !== prevPart) {
      flushDuo(`duo-before-part-${block.part}`);
      rows.push({ key: `part-${block.part}`, kind: 'part', part: block.part });
      prevPart = block.part;
    }
    const duoBlock = !block.passageText && block.items.every(({ q }) => isDuoPaperQuestion(q, exam));
    if (duoBlock && columns === 2) {
      duoRun.push(...block.items);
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
      block.items.forEach(({ q }) => rowByQuestionId.set(q.id, idx));
      rows.push({ key: block.key, kind: 'cluster', block });
    } else {
      for (const item of block.items) {
        const idx = rows.length;
        rowByQuestionId.set(item.q.id, idx);
        rows.push({ key: item.q.id, kind: 'single', item });
      }
    }
  }
  flushDuo('duo-last');
  return { rows, rowByQuestionId };
}

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors, isLively } = useTheme();
  const { scaled } = useTextSize();
  const { width } = useWindowDimensions();
  const [data, setData] = useState<Awaited<ReturnType<typeof api.testResult>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [causeById, setCauseById] = useState<Record<string, string>>({});
  const [guessedById, setGuessedById] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!id) return;
    api
      .testResult(Number(id))
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [id]);

  const handleCauseLogged = useCallback((qid: string, code: string) => {
    setCauseById((m) => ({ ...m, [qid]: code }));
  }, []);
  const toggleExpanded = useCallback((qid: string) => {
    setExpanded((m) => ({ ...m, [qid]: !m[qid] }));
  }, []);

  const pad = horizontalPadding(width);
  const attemptId = id ? Number(id) : undefined;

  const detailRows: DetailRow[] = useMemo(() => {
    if (!data) return [];
    const isIelts = data.exam === 'ielts' || data.overallBand != null;
    // Số câu thật trên đề: câu gộp list_selection chiếm 2–3 số nên các
    // câu sau vẫn giữ đúng số (label "11–12", n = số bắt đầu).
    const paperNumbers = paperNumbersFor(isIelts ? 'ielts' : 'toeic', (data.detail ?? []).map((d) => ({ id: d.questionId, part: d.part ?? 0, paperSpan: d.paperSpan ?? 1 })));
    return (data.detail ?? []).map((d) => {
      const { n, label } = paperNumbers.get(d.questionId) ?? { n: realQuestionNumber(isIelts ? 'ielts' : 'toeic', d.part ?? 0, 1), label: `${realQuestionNumber(isIelts ? 'ielts' : 'toeic', d.part ?? 0, 1)}` };
      return { d, n, label };
    });
  }, [data]);

  // Chế độ xem chi tiết: "Xem trên đề" (mặc định — đáp án + giải thích
  // hiện ngay trên tờ đề) hoặc "Danh sách" (kiểu liệt kê cũ, giữ nguyên).
  const [view, setView] = useState<'paper' | 'list'>('paper');
  const columns = columnsForWidth(width);
  const listRef = useRef<FlatList>(null);
  const paperExam: ExamId = data?.exam === 'ielts' || data?.overallBand != null ? 'ielts' : 'toeic';

  // "Xem trên đề": tổng hợp Question đầy đủ từ detail (đã có options /
  // passage / ảnh trong payload) rồi nhóm khối + hàng như màn luyện.
  const paperItems: PaperItem[] = useMemo(
    () =>
      detailRows.map(({ d, n, label }) => ({
        q: {
          id: d.questionId,
          part: d.part ?? 0,
          passageId: d.passageId ?? null,
          passageText: d.passageText ?? undefined,
          script: d.script ?? undefined,
          content: d.content ?? '',
          options: (d.options ?? []).map((o) => ({ label: o.label, content: o.content ?? '' })),
          questionType: d.questionType,
          wordLimit: d.wordLimit ?? undefined,
          imageUrl: d.imageUrl ?? null,
          exam: paperExam,
          paperSpan: d.paperSpan ?? undefined,
        },
        d,
        n,
        label,
      })),
    [detailRows, paperExam],
  );
  const paperBlocks = useMemo(() => groupPaperBlocks(paperItems), [paperItems]);
  const { rows: paperRows, rowByQuestionId: paperRowByQuestionId } = useMemo(
    () => buildPaperRows(paperBlocks, columns, paperExam),
    [paperBlocks, columns, paperExam],
  );
  const idByNum = useMemo(() => {
    const m: Record<number, string> = {};
    detailRows.forEach(({ d, n }) => {
      m[n] = d.questionId;
    });
    return m;
  }, [detailRows]);

  const scrollToPaperQuestion = useCallback(
    (num: number) => {
      const qid = idByNum[num];
      if (!qid) return;
      const idx = paperRowByQuestionId.get(qid);
      if (idx == null) return;
      try {
        listRef.current?.scrollToIndex({ index: idx, viewPosition: 0.5 });
      } catch {
        /* FlatList chưa render tới hàng đó — bỏ qua */
      }
    },
    [idByNum, paperRowByQuestionId],
  );

  const noopSelect = useCallback(() => {}, []);

  // 1 câu ở chế độ "Xem trên đề": dùng lại QuestionView ở trạng thái đã
  // chấm (như "Làm xong mới chấm" ở phòng luyện) — phương án tô màu theo
  // đáp án đã chọn/đáp án đúng, dưới câu là trạng thái + đáp án + giải
  // thích, IELTS sai/chưa trả lời vẫn bị cổng sau RootCausePicker.
  // Câu chưa làm vẫn hiện đáp án đúng + giải thích (như chế độ Danh
  // sách) nên luôn tổng hợp 1 kết quả — correct: false khi chưa làm.
  const renderPaperQuestion = useCallback(
    (item: PaperItem) => {
      const { q, d, n, label } = item;
      const result: AnswerResult = {
        correct: d.correct === true,
        correctLabel: d.correctLabel ?? '',
        correctText: d.correctText ?? undefined,
        explanation: d.explanation ?? undefined,
        transcript: d.script ?? undefined,
        marks: d.marks ?? undefined,
        maxMarks: d.maxMarks ?? undefined,
      };
      return (
        <QuestionView
          q={q}
          n={n}
          label={label}
          exam={paperExam}
          selected={d.selected ?? ''}
          onSelect={noopSelect}
          mode="practice"
          result={result}
          submittedAll
          guessed={!!guessedById[d.questionId]}
          causeLogged={!!causeById[d.questionId]}
          onCauseLogged={handleCauseLogged}
          hideText={false}
          isListening={(d.part ?? 0) <= 4}
          usePartAudio
        />
      );
    },
    [paperExam, guessedById, causeById, handleCauseLogged, noopSelect],
  );

  const renderPaperRow = useCallback(
    ({ item }: { item: PaperRow }) => {
      if (item.kind === 'part') {
        return (
          <Text style={[styles.partHead, { color: colors.accent, fontSize: scaled(17) }]}>
            {paperExam === 'ielts'
              ? `${partLabel(item.part, 'ielts')} — ${item.part <= 4 ? 'Listening' : 'Reading'}`
              : `Part ${item.part}`}
          </Text>
        );
      }
      if (item.kind === 'cluster') {
        const block = item.block;
        const bPart = block.items[0]?.q.part ?? 0;
        const isReading = paperExam === 'toeic' ? bPart >= 6 : bPart >= 5;
        const isP6Block = paperExam === 'toeic' && bPart === 6;
        const blanks: Record<number, BlankState> = {};
        if (isP6Block) {
          for (const { d, n } of block.items) {
            if (d.selected || d.correct != null) blanks[n] = { selected: d.selected || undefined, graded: d.correct ?? null };
          }
        }
        const allDuo = block.items.every(({ q }) => isDuoPaperQuestion(q, paperExam));
        const duoPairs: PaperItem[][] = [];
        if (allDuo && columns === 2) {
          for (let i = 0; i < block.items.length; i += 2) duoPairs.push(block.items.slice(i, i + 2));
        }
        return (
          <View style={styles.cluster}>
            {block.passageText ? (
              <View style={[styles.passage, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }, themedCard(colors, 'card')]}>
                <PassageView
                  text={block.passageText}
                  isP6={isP6Block}
                  blanks={blanks}
                  onBlankClick={scrollToPaperQuestion}
                  wordLookup={isReading}
                />
              </View>
            ) : null}
            {duoPairs.length ? (
              duoPairs.map((pair) => (
                <View key={pair[0].q.id} style={styles.duoRow}>
                  {pair.map((it) => (
                    <View key={it.q.id} style={styles.duoCell}>
                      {renderPaperQuestion(it)}
                    </View>
                  ))}
                  {pair.length === 1 ? <View style={styles.duoCell} /> : null}
                </View>
              ))
            ) : (
              block.items.map((it) => <View key={it.q.id}>{renderPaperQuestion(it)}</View>)
            )}
          </View>
        );
      }
      if (item.kind === 'duo') {
        return (
          <View style={styles.duoRow}>
            {item.items.map((it) => (
              <View key={it.q.id} style={styles.duoCell}>
                {renderPaperQuestion(it)}
              </View>
            ))}
            {item.items.length === 1 ? <View style={styles.duoCell} /> : null}
          </View>
        );
      }
      return renderPaperQuestion(item.item);
    },
    [colors, columns, paperExam, renderPaperQuestion, scaled, scrollToPaperQuestion],
  );

  if (error) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={[styles.center, { paddingHorizontal: pad }]}>
          <Text style={{ color: colors.danger, fontSize: scaled(15) }}>{error}</Text>
          <Pressable style={[styles.button, { backgroundColor: colors.accent }, themedButton(colors)]} onPress={() => router.push('/')}>
            <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>Về trang chủ</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }
  if (!data) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={{ color: colors.muted, fontSize: scaled(15) }}>Đang tải kết quả…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const mode = (data as { mode?: string }).mode;
  const isFull = mode === 'full';
  const isIelts = data.exam === 'ielts' || data.overallBand != null;
  const totalCorrect = (data.listening_correct ?? 0) + (data.reading_correct ?? 0);
  const detailAll = data.detail ?? [];
  const correctCount = detailAll.filter((d) => d.correct === true).length;
  const wrongCount = detailAll.length - correctCount;
  const filtered =
    filter === 'correct'
      ? detailRows.filter((r) => r.d.correct === true)
      : filter === 'wrong'
        ? detailRows.filter((r) => r.d.correct !== true)
        : detailRows;

  const renderRow = ({ item }: { item: DetailRow }) => {
    const { d, n, label } = item;
    const causeLogged = !!causeById[d.questionId];
    // Đúng 1 phần của câu gộp vẫn được điểm nhưng tính là sai khi ôn lại.
    const isPartial = isMultiAnswer(d.questionType) && d.correct !== true && d.marks != null && d.maxMarks != null && d.marks > 0 && d.marks < d.maxMarks;
    const status = d.correct === true ? '✓ Đúng' : isPartial ? `⚠️ Đúng ${d.marks}/${d.maxMarks}` : d.correct === false ? '✗ Sai' : '— Chưa trả lời';
    const statusColor = d.correct === true ? colors.success : d.correct === false ? colors.danger : colors.muted;
    const isReadingPassage = isIelts ? (d.part ?? 0) >= 5 : (d.part ?? 0) >= 6;
    const showTranscript = expanded[`t-${d.questionId}`];
    const showPassage = expanded[`p-${d.questionId}`];
    return (
      <View style={[styles.rowCard, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'compact')]}>
        <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>
          <Text style={{ fontWeight: '700' }}>
            Câu {label} · <Text style={{ color: statusColor }}>{status}</Text>
          </Text>
          {d.content ? <> — {stripLeadingNumber(d.content, n)}</> : null}
        </Text>
        {isIelts && d.correct !== true && !causeLogged ? (
          <View style={styles.gate}>
            <Pressable onPress={() => setGuessedById((m) => ({ ...m, [d.questionId]: !m[d.questionId] }))}>
              <Text style={{ color: colors.text, fontSize: scaled(15) }}>
                {guessedById[d.questionId] ? '☑' : '☐'} Câu này mình đoán mò 🤔
              </Text>
            </Pressable>
            <RootCausePicker
              skill={d.part ? skillOfPart(d.part) : ''}
              questionId={d.questionId}
              attemptId={attemptId}
              questionType={d.questionType}
              guessed={!!guessedById[d.questionId]}
              onLogged={(code) => handleCauseLogged(d.questionId, code)}
            />
          </View>
        ) : (
          <>
            <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
              {isFillIn(d.questionType) ? 'Đáp án bạn gõ: ' : 'Đáp án bạn chọn: '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {isMultiAnswer(d.questionType) ? parseSelectedLabels(d.selected).join(', ') || '—' : d.selected ?? '—'}
              </Text>
              {' • '}Đáp án đúng:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {isMultiAnswer(d.questionType)
                  ? parseSelectedLabels(d.correctLabel).join(', ') || d.correctText || '—'
                  : d.correctText ?? d.correctLabel ?? '—'}
              </Text>
              {isPartial ? (
                <Text style={{ color: colors.text }}>
                  {' • '}Đúng <Text style={{ fontWeight: '700' }}>{d.marks}/{d.maxMarks}</Text> (tính {d.marks} điểm, chưa đủ để tính là đúng)
                </Text>
              ) : null}
            </Text>
            {d.explanation ? (
              <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>
                <Text style={{ fontWeight: '700' }}>Giải thích: </Text>
                {d.explanation}
              </Text>
            ) : (
              <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>Chưa có giải thích chi tiết trong file đáp án.</Text>
            )}
            {d.script ? (
              <View style={styles.detailBlock}>
                <Pressable onPress={() => toggleExpanded(`t-${d.questionId}`)}>
                  <Text style={{ color: colors.accent, fontSize: scaled(14), fontWeight: '700' }}>
                    {showTranscript ? '▾ Ẩn transcript' : '▸ Xem transcript'}
                  </Text>
                </Pressable>
                {showTranscript ? <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>{d.script}</Text> : null}
              </View>
            ) : null}
            {d.passageText ? (
              <View style={styles.detailBlock}>
                <Pressable onPress={() => toggleExpanded(`p-${d.questionId}`)}>
                  <Text style={{ color: colors.accent, fontSize: scaled(14), fontWeight: '700' }}>
                    {showPassage ? '▾ Ẩn đoạn văn' : '▸ Xem đoạn văn'}
                  </Text>
                </Pressable>
                {showPassage ? (
                  isReadingPassage ? (
                    <WordText text={d.passageText} />
                  ) : (
                    <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>{d.passageText}</Text>
                  )
                ) : null}
              </View>
            ) : null}
          </>
        )}
      </View>
    );
  };

  // Header dùng chung cho cả 2 nhánh: tiêu đề + mascot + thẻ điểm +
  // điểm theo Part — nằm trong ListHeaderComponent (có chi tiết câu) hoặc
  // đầu ScrollView (không có chi tiết câu).
  const headerContent = (
    <View style={styles.headerWrap}>
      <View style={styles.headerRow}>
        <BackButton />
        <Text style={[styles.title, { flex: 1, color: colors.text, fontSize: scaled(22) }]}>Kết quả thi thử</Text>
      </View>
      {isLively ? (
        <View style={styles.mascotRow}>
          <Image
            source={require('../../../assets/mascot.png')}
            style={{ width: 80, height: 80 }}
            contentFit="contain"
          />
          <Text style={[styles.mascotText, { color: colors.text, fontSize: scaled(15) }]}>
            {detailAll.length > 0 && correctCount / detailAll.length >= 0.8
              ? 'Xuất sắc! 🎉'
              : detailAll.length > 0 && correctCount / detailAll.length >= 0.5
                ? 'Tốt lắm, cố thêm chút nữa! 💪'
                : 'Không sao, ôn lại câu sai nhé! 🌱'}{' '}
            {correctCount}/{detailAll.length} câu đúng.
          </Text>
        </View>
      ) : null}
      {isIelts ? (
        isFull && data.overallBand != null ? (
          <View style={[styles.card, styles.centerCard, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
            <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>Band tổng (band ước lượng để tham khảo)</Text>
            <Text style={[styles.big, { color: colors.text, fontSize: scaled(28) }]}>Band {data.overallBand}</Text>
            <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>Mức: {bandLevel(data.overallBand)}</Text>
            <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>
              {'★'.repeat(data.overallBand >= 8 ? 3 : data.overallBand >= 6.5 ? 2 : 1)}
              {'☆'.repeat(data.overallBand >= 8 ? 0 : data.overallBand >= 6.5 ? 1 : 2)}
            </Text>
            <View style={styles.scoreRow}>
              <View style={[styles.scoreBox, { backgroundColor: colors.surfaceMuted }, themedCard(colors, 'compact')]}>
                <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>🎧 Listening</Text>
                <Text style={[styles.big, { color: colors.text, fontSize: scaled(20) }]}>Band {data.listeningBand ?? '—'}</Text>
                <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>{data.listening_correct ?? 0}/40 câu đúng</Text>
              </View>
              <View style={[styles.scoreBox, { backgroundColor: colors.surfaceMuted }, themedCard(colors, 'compact')]}>
                <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>📖 Reading</Text>
                <Text style={[styles.big, { color: colors.text, fontSize: scaled(20) }]}>Band {data.readingBand ?? '—'}</Text>
                <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>{data.reading_correct ?? 0}/40 câu đúng</Text>
              </View>
            </View>
            <Text style={[styles.line, { color: colors.muted, fontSize: scaled(13) }]}>
              Band ước lượng theo bảng quy đổi tham khảo công khai, không phải band chính thức.
            </Text>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
            <Text style={[styles.big, { color: colors.text, fontSize: scaled(22) }]}>{totalCorrect} câu đúng</Text>
            <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
              Bài thi mini (1 Section/Passage) chỉ báo số câu đúng/tổng, không có band.
            </Text>
          </View>
        )
      ) : isFull && data.total_score != null ? (
        <View style={[styles.card, styles.centerCard, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
          <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>Tổng điểm (điểm ước lượng)</Text>
          <Text style={[styles.big, { color: colors.text, fontSize: scaled(28) }]}>{data.total_score} / 990</Text>
          <TierBadge total={data.total_score} />
          <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>Mức: {scoreLevel(data.total_score)}</Text>
          <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>
            {'★'.repeat(data.total_score >= 900 ? 3 : data.total_score >= 600 ? 2 : 1)}
            {'☆'.repeat(data.total_score >= 900 ? 0 : data.total_score >= 600 ? 1 : 2)}
          </Text>
          <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>
            Listening: {data.listening_score ?? '—'} ({data.listening_correct ?? 0} câu đúng) • Reading: {data.reading_score ?? '—'} (
            {data.reading_correct ?? 0} câu đúng)
          </Text>
          <Text style={[styles.line, { color: colors.muted, fontSize: scaled(13) }]}>
            Điểm ước lượng theo bảng quy đổi tham khảo công khai, không phải điểm chính thức của ETS.
          </Text>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
          <Text style={[styles.big, { color: colors.text, fontSize: scaled(22) }]}>{totalCorrect} câu đúng</Text>
          <Text style={[styles.line, { color: colors.muted, fontSize: scaled(14) }]}>
            Bài thi mini (1 Part) chỉ báo số câu đúng/tổng, không có điểm 10–990.
          </Text>
        </View>
      )}
      {data.byPart ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontSize: scaled(17) }]}>
            {isIelts ? 'Điểm theo Section/Passage' : 'Điểm theo Part'}
          </Text>
          {data.byPart.map((b) => (
            <View key={b.part} style={styles.byPartRow}>
              <View style={styles.byPartHead}>
                <Text style={{ color: colors.text, fontSize: scaled(15) }}>{isIelts ? partNameFor(b.part, 'ielts') : partName(b.part)}</Text>
                <Text style={{ color: colors.text, fontSize: scaled(15) }}>
                  {b.correct}/{b.total}
                </Text>
              </View>
              <View style={[styles.bar, { backgroundColor: colors.surfaceMuted }, themedBarTrack(colors)]}>
                <View style={[styles.barFill, { width: `${b.total ? (b.correct / b.total) * 100 : 0}%`, backgroundColor: colors.accent }]} />
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );

  const examId = isIelts ? 'ielts' : 'toeic';
  const goWrongNow = () => {
    if (data.testSetId && attemptId) {
      router.push({ pathname: '/session', params: { part: 'all', testSetId: data.testSetId, exam: examId, attemptId: String(attemptId), wrongOnly: '1' } });
    } else {
      router.push('/wrong');
    }
  };
  const bottomButtons = (
    <View style={styles.btnRow}>
      <Pressable
        style={[styles.button, styles.flexButton, { backgroundColor: colors.accent }, themedButton(colors)]}
        onPress={() => router.push({ pathname: '/mock', params: { exam: examId, ...(data.testSetId ? { testSetId: data.testSetId } : {}) } })}
      >
        <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>{data.testSetId ? 'Thi thử lại đề này' : 'Thi thử lại'}</Text>
      </Pressable>
      {data.testSetId ? (
        <Pressable
          style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]}
          onPress={() => router.push({ pathname: '/session', params: { part: 'all', testSetId: data.testSetId, exam: examId } })}
        >
          <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Luyện lại cả đề</Text>
        </Pressable>
      ) : null}
      <Pressable style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]} onPress={() => router.push('/practice')}>
        <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Chọn đề khác</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.flexButton, { backgroundColor: colors.surfaceMuted }]} onPress={() => router.push('/')}>
        <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Về trang chủ</Text>
      </Pressable>
    </View>
  );

  // Có chi tiết từng câu: 1 FlatList duy nhất — header + từng câu +
  // footer (nút Ôn lại câu sai + Thi thử lại/Về trang chủ) cuộn cùng nhau.
  // Chế độ "Xem trên đề" (mặc định) vẽ lại tờ đề; "Danh sách" giữ kiểu
  // liệt kê cũ.
  if (detailAll.length) {
    const paper = view === 'paper';
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <FlatList
          ref={listRef}
          data={paper ? paperRows : filtered}
          keyExtractor={(item) => ('kind' in item ? item.key : item.d.questionId)}
          renderItem={({ item }) => ('kind' in item ? renderPaperRow({ item }) : renderRow({ item }))}
          ListHeaderComponent={
            <View style={styles.headerWrap}>
              {headerContent}
              <View style={styles.tabs}>
                {(
                  [
                    ['paper', '📄 Xem trên đề'],
                    ['list', '📋 Danh sách'],
                  ] as const
                ).map(([v, label]) => (
                  <Pressable
                    key={v}
                    style={[styles.tab, { borderColor: colors.border }, view === v && { backgroundColor: colors.accent }, themedChip(colors), view === v && { backgroundColor: colors.accent, borderColor: colors.accent }]}
                    onPress={() => setView(v)}
                  >
                    <Text style={{ color: view === v ? colors.onAccent : colors.text, fontSize: scaled(14), fontWeight: '700' }}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              {paper ? (
                <Text style={[styles.sectionTitle, { color: colors.text, fontSize: scaled(17) }]}>
                  Xem trên đề ({correctCount}/{detailAll.length} đúng)
                </Text>
              ) : (
                <>
                  <Text style={[styles.sectionTitle, { color: colors.text, fontSize: scaled(17) }]}>
                    Chi tiết từng câu ({correctCount}/{detailAll.length} đúng)
                  </Text>
                  {wrongCount === 0 ? (
                    <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>🎉 Không có câu sai!</Text>
                  ) : null}
                  <View style={styles.tabs}>
                    {(
                      [
                        ['all', `Tất cả (${detailAll.length})`],
                        ['correct', `✓ Đúng (${correctCount})`],
                        ['wrong', `✗ Sai (${wrongCount})`],
                      ] as [Filter, string][]
                    ).map(([f, label]) => (
                      <Pressable
                        key={f}
                        style={[styles.tab, { borderColor: colors.border }, filter === f && { backgroundColor: colors.accent }, themedChip(colors), filter === f && { backgroundColor: colors.accent, borderColor: colors.accent }]}
                        onPress={() => setFilter(f)}
                      >
                        <Text style={{ color: filter === f ? colors.onAccent : colors.text, fontSize: scaled(14), fontWeight: '700' }}>{label}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </View>
          }
          ListFooterComponent={
            <View style={styles.footerWrap}>
              {/* Chuẩn web Result.tsx:194-204 — nút ôn lại câu sai cuối khối chi tiết. */}
              {wrongCount > 0 ? (
                <Pressable
                  style={[styles.button, { backgroundColor: colors.accent }, themedButton(colors)]}
                  onPress={goWrongNow}
                >
                  <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>Ôn câu sai ngay ({wrongCount})</Text>
                </Pressable>
              ) : null}
              <Pressable
                style={[styles.button, { backgroundColor: colors.surfaceMuted }]}
                onPress={() => router.push('/wrong')}
              >
                <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Tất cả câu sai</Text>
              </Pressable>
              {bottomButtons}
            </View>
          }
          contentContainerStyle={[styles.listContainer, { paddingHorizontal: pad }]}
          {...LIST_DEFAULTS}
        />
      </SafeAreaView>
    );
  }

  // Không có chi tiết từng câu (chỉ có danh sách id câu sai, hoặc không
  // có câu sai): ScrollView thường với cùng header + nút cuối trang.
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.listContainer, { paddingHorizontal: pad }]}>
        {headerContent}
        {data.wrongQuestionIds?.length ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
            <Text style={[styles.sectionTitle, { color: colors.text, fontSize: scaled(17) }]}>Câu làm sai ({data.wrongQuestionIds.length})</Text>
            <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>{data.wrongQuestionIds.join(', ')}</Text>
            <Pressable
              style={[styles.button, { backgroundColor: colors.accent }, themedButton(colors)]}
              onPress={goWrongNow}
            >
              <Text style={[styles.buttonText, { color: colors.onAccent, fontSize: scaled(14) }]}>Ôn câu sai ngay ({data.wrongQuestionIds.length})</Text>
            </Pressable>
            <Pressable
              style={[styles.button, { backgroundColor: colors.surfaceMuted }]}
              onPress={() => router.push('/wrong')}
            >
              <Text style={[styles.buttonText, { color: colors.text, fontSize: scaled(14) }]}>Tất cả câu sai</Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, themedCard(colors, 'hero')]}>
            <Text style={[styles.line, { color: colors.text, fontSize: scaled(15) }]}>🎉 Không có câu sai!</Text>
          </View>
        )}
        {bottomButtons}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  // Vùng cuộn duy nhất của màn: header + từng câu + footer, căn giữa
  // tối đa 720dp như các màn khác.
  listContainer: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  headerWrap: { gap: SPACING.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  footerWrap: { gap: SPACING.sm },
  title: { fontWeight: '700', flexWrap: 'wrap' },
  // Sống động (chỉ render khi lively): mascot nhỏ cạnh lời động viên.
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  mascotText: { fontWeight: '700', flexWrap: 'wrap', flexShrink: 1 },
  card: { borderWidth: 1, borderRadius: RADIUS.card, padding: CARD_PADDING, gap: SPACING.xs, width: '100%' },
  centerCard: { alignItems: 'center' },
  big: { fontWeight: '700', textAlign: 'center', flexWrap: 'wrap' },
  line: { flexWrap: 'wrap' },
  sectionTitle: { fontWeight: '700', flexWrap: 'wrap' },
  scoreRow: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  scoreBox: { flex: 1, borderRadius: RADIUS.card, padding: CARD_PADDING, gap: SPACING.xs, alignItems: 'center' },
  byPartRow: { gap: 4 },
  byPartHead: { flexDirection: 'row', justifyContent: 'space-between' },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden', width: '100%' },
  barFill: { height: '100%', borderRadius: 4 },
  tabs: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  tab: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, minHeight: 44, justifyContent: 'center' },
  rowCard: { borderWidth: 1, borderRadius: RADIUS.card, padding: CARD_PADDING, gap: SPACING.xs, width: '100%' },
  gate: { gap: SPACING.sm },
  detailBlock: { gap: SPACING.xs },
  // "Xem trên đề": tiêu đề Part/Section + khối đoạn văn + hàng 2 câu
  // (cùng mẫu màn luyện).
  partHead: { fontWeight: '700', flexWrap: 'wrap' },
  cluster: { gap: SPACING.md },
  passage: { borderWidth: 1, borderRadius: RADIUS.card, padding: CARD_PADDING },
  duoRow: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  duoCell: { flex: 1, minWidth: 0 },
  btnRow: { flexDirection: 'row', gap: SPACING.md, width: '100%', paddingBottom: SPACING.sm },
  button: { borderRadius: RADIUS.button, paddingVertical: SPACING.sm, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  flexButton: { flex: 1 },
  buttonText: { fontWeight: '700', textAlign: 'center' },
});
