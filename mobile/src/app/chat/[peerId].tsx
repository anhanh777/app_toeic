// Tin nhắn 1-1 — màn chat với 1 người (port từ
// frontend/src/pages/Chat.tsx, phần màn chat). Route động /chat/[peerId];
// peer lấy từ GET /api/chat/:peerId (trả kèm peer). Polling 5s, gộp tin
// mới theo id, tự cuộn xuống đáy khi đang dí đáy, nút "Tải thêm tin cũ".
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError, api, type ChatMessage, type ChatUser } from '../../api';
import {
  horizontalPadding,
  LIST_DEFAULTS,
  MAX_CONTENT_WIDTH,
  RADIUS,
  SPACING,
} from '../../layout';
import { dayKey, dayLabel, fmtClock } from '../../lib';
import { themedButton, useTextSize, useTheme, type Palette } from '../../theme';
import { BackButton } from '../../components/BackButton';
import { ChatAvatar } from '../../components/ChatAvatar';
import { LoadingLine } from '../../components/LoadingLine';

/** Bo bong bóng theo kiểu (như web .chat-bubble): pastel 18, lively 20,
 * sunset 18, forest 14, sakura 20; góc đuôi 6px như web. */
function bubbleRadius(style: Palette['style']): number {
  switch (style) {
    case 'forest':
      return 14;
    case 'sakura':
    case 'lively':
      return 20;
    default:
      return 18;
  }
}

function mergeMessages(prev: ChatMessage[], fresh: ChatMessage[]): ChatMessage[] {
  if (!prev.length) return [...fresh].sort((a, b) => a.id - b.id);
  const byId = new Map(prev.map((m) => [m.id, m]));
  for (const m of fresh) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export default function ChatThreadScreen() {
  const { peerId } = useLocalSearchParams<{ peerId: string }>();
  const peerIdNum = Number(peerId);
  const { colors, theme } = useTheme();
  const { scaled } = useTextSize();
  const { width } = useWindowDimensions();
  const pad = horizontalPadding(width);
  const radius = bubbleRadius(colors.style);

  const [peer, setPeer] = useState<ChatUser | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(Number.isInteger(peerIdNum));
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(
    Number.isInteger(peerIdNum) ? '' : 'Không tìm thấy người này.',
  );

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const listRef = useRef<FlatList<ChatMessage>>(null);
  /** true = đang dí sát đáy: có tin mới thì tự cuộn xuống. */
  const stickRef = useRef(true);
  /** id tin đối phương mới nhất đã đánh dấu đọc. */
  const lastReadIdRef = useRef(0);

  const markReadIfNew = useCallback(
    async (msgs: ChatMessage[]) => {
      if (!Number.isInteger(peerIdNum)) return;
      const newestIncoming = msgs
        .filter((m) => !m.fromMe)
        .reduce((max, m) => Math.max(max, m.id), 0);
      if (newestIncoming > lastReadIdRef.current) {
        lastReadIdRef.current = newestIncoming;
        try {
          await api.markChatRead(peerIdNum);
        } catch {
          /* đánh dấu đọc lỗi thì lần poll sau thử lại */
        }
      }
    },
    [peerIdNum],
  );

  // Reset state trong lúc render khi đổi người chat (mẫu React khuyên
  // dùng thay cho setState trong effect — như _layout.tsx: booted).
  // Ref thì reset trong effect fetch bên dưới (không được ghi ref lúc render).
  const [shownPeerId, setShownPeerId] = useState(peerIdNum);
  if (shownPeerId !== peerIdNum) {
    setShownPeerId(peerIdNum);
    setMessages([]);
    setHasMore(false);
    setPeer(null);
    setError(Number.isInteger(peerIdNum) ? '' : 'Không tìm thấy người này.');
    setLoading(Number.isInteger(peerIdNum));
  }

  useEffect(() => {
    if (!Number.isInteger(peerIdNum)) return;
    stickRef.current = true;
    lastReadIdRef.current = 0;
    let alive = true;
    api
      .chatMessages(peerIdNum)
      .then((thread) => {
        if (!alive) return;
        setMessages(thread.messages);
        setHasMore(thread.hasMore);
        setPeer(thread.peer);
        setError('');
        return markReadIfNew(thread.messages);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof ApiError ? e.message : 'Không tải được tin nhắn.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [peerIdNum, markReadIfNew]);

  /** Polling 5s khi đang mở chat: gộp tin mới theo id, đánh dấu đọc
   * nếu có tin đối phương mới. */
  useEffect(() => {
    if (!Number.isInteger(peerIdNum)) return;
    const tick = async () => {
      try {
        const thread = await api.chatMessages(peerIdNum);
        setMessages((prev) => {
          const merged = mergeMessages(prev, thread.messages);
          const hasNewIncoming = merged.some(
            (m) => !m.fromMe && m.id > lastReadIdRef.current,
          );
          if (hasNewIncoming) void markReadIfNew(merged);
          return merged;
        });
      } catch {
        /* poll lỗi thì lần sau thử lại, không phá màn chat */
      }
    };
    const t = setInterval(() => {
      void tick();
    }, 5000);
    return () => clearInterval(t);
  }, [peerIdNum, markReadIfNew]);

  const loadMore = async () => {
    if (!messages.length || loadingMore) return;
    setLoadingMore(true);
    try {
      const thread = await api.chatMessages(peerIdNum, messages[0].id);
      setMessages((prev) => mergeMessages(thread.messages, prev));
      setHasMore(thread.hasMore);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Không tải thêm được tin cũ.');
    } finally {
      setLoadingMore(false);
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!peer || !text || sending) return;
    setSending(true);
    setSendError('');
    stickRef.current = true;
    try {
      const msg = await api.sendChatMessage(peer.id, text);
      setMessages((prev) => mergeMessages(prev, [msg]));
      setDraft('');
    } catch (e) {
      setSendError(e instanceof ApiError ? e.message : 'Không gửi được tin nhắn.');
    } finally {
      setSending(false);
    }
  };

  const onScroll = (e: {
    nativeEvent: { contentOffset: { y: number }; layoutMeasurement: { height: number }; contentSize: { height: number } };
  }) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    stickRef.current =
      contentSize.height - contentOffset.y - layoutMeasurement.height < 140;
  };

  const renderItem = ({ item: m, index }: { item: ChatMessage; index: number }) => {
    const day = dayKey(m.createdAt);
    const showDay = index === 0 || dayKey(messages[index - 1].createdAt) !== day;
    return (
      <View>
        {showDay && (
          <View style={styles.dayWrap}>
            <View style={[styles.dayPill, { backgroundColor: colors.surfaceMuted }]}>
              <Text style={[styles.dayText, { color: colors.muted, fontSize: scaled(12) }]}>
                {dayLabel(m.createdAt)}
              </Text>
            </View>
          </View>
        )}
        <View style={[styles.msgRow, m.fromMe && styles.msgRowMe]}>
          {!m.fromMe && peer && (
            <ChatAvatar name={peer.name} avatarUrl={peer.avatarUrl} size={28} />
          )}
          <View
            style={[
              styles.bubble,
              {
                backgroundColor: m.fromMe
                  ? colors.accent
                  : theme === 'dark'
                    ? colors.surfaceMuted
                    : colors.surface,
                borderColor: m.fromMe ? colors.accent : colors.border,
                borderRadius: radius,
                borderBottomLeftRadius: m.fromMe ? radius : 6,
                borderBottomRightRadius: m.fromMe ? 6 : radius,
              },
            ]}
          >
            <Text
              style={[
                styles.bubbleText,
                { color: m.fromMe ? colors.onAccent : colors.text, fontSize: scaled(15) },
              ]}
            >
              {m.body}
            </Text>
            <Text
              style={[
                styles.bubbleTime,
                {
                  color: m.fromMe ? colors.onAccent : colors.muted,
                  fontSize: scaled(11),
                },
              ]}
            >
              {fmtClock(m.createdAt)}
              {m.fromMe && m.readAt ? ' · ✓' : ''}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.content, { paddingHorizontal: pad }]}>
          <View style={styles.header}>
            <BackButton />
            {peer ? (
              <>
                <ChatAvatar name={peer.name} avatarUrl={peer.avatarUrl} size={36} />
                <Text
                  style={[styles.peerName, { color: colors.text, fontSize: scaled(17) }]}
                  numberOfLines={1}
                >
                  {peer.name}
                </Text>
              </>
            ) : (
              <Text style={[styles.peerName, { color: colors.text, fontSize: scaled(17) }]}>
                💬 Tin nhắn
              </Text>
            )}
          </View>

          {error ? (
            <Text style={[styles.error, { color: colors.danger, fontSize: scaled(14) }]}>
              {error}
            </Text>
          ) : null}

          {loading ? (
            <LoadingLine location="table" text="Đang tải tin nhắn…" />
          ) : (
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(m) => String(m.id)}
              renderItem={renderItem}
              keyboardShouldPersistTaps="handled"
              onScroll={onScroll}
              scrollEventThrottle={100}
              onContentSizeChange={() => {
                if (stickRef.current) listRef.current?.scrollToEnd({ animated: false });
              }}
              maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
              ListHeaderComponent={
                hasMore && messages.length > 0 ? (
                  <View style={styles.loadMoreWrap}>
                    <Pressable
                      onPress={() => {
                        void loadMore();
                      }}
                      disabled={loadingMore}
                      style={({ pressed }) => [
                        styles.loadMore,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          opacity: pressed || loadingMore ? 0.7 : 1,
                        },
                      ]}
                    >
                      <Text style={[styles.loadMoreText, { color: colors.accent, fontSize: scaled(13) }]}>
                        {loadingMore ? 'Đang tải…' : '↑ Tải thêm tin cũ'}
                      </Text>
                    </Pressable>
                  </View>
                ) : undefined
              }
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={[styles.emptyIco, { fontSize: scaled(36) }]}>👋</Text>
                  <Text style={[styles.emptyTitle, { color: colors.text, fontSize: scaled(16) }]}>
                    {peer ? `Chưa có tin nhắn nào với ${peer.name}.` : 'Chưa có tin nhắn nào.'}
                  </Text>
                  <Text style={[styles.emptyText, { color: colors.muted, fontSize: scaled(14) }]}>
                    Gửi lời chào đầu tiên nhé — hỏi bài, rủ nhau luyện đề, hay chỉ nói “hi” cũng
                    được!
                  </Text>
                </View>
              }
              contentContainerStyle={messages.length === 0 ? styles.emptyWrap : styles.listPad}
              {...LIST_DEFAULTS}
            />
          )}

          <View style={styles.composer}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                  fontSize: scaled(15),
                },
              ]}
              placeholder={peer ? `Nhắn cho ${peer.name}…` : 'Nhắn tin…'}
              placeholderTextColor={colors.muted}
              value={draft}
              maxLength={2000}
              onChangeText={setDraft}
              multiline
              returnKeyType="send"
              onSubmitEditing={() => {
                void send();
              }}
              blurOnSubmit={false}
            />
            <Pressable
              onPress={() => {
                void send();
              }}
              disabled={!draft.trim() || sending}
              accessibilityLabel="Gửi tin nhắn"
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.send,
                {
                  backgroundColor: colors.accent,
                  opacity: !draft.trim() || sending ? 0.5 : pressed ? 0.8 : 1,
                },
                themedButton(colors),
              ]}
            >
              <Text style={[styles.sendText, { color: colors.onAccent, fontSize: scaled(16) }]}>
                {sending ? '…' : '➤'}
              </Text>
            </Pressable>
          </View>
          {sendError ? (
            <Text style={[styles.error, { color: colors.danger, fontSize: scaled(13) }]}>
              {sendError}
            </Text>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  peerName: { fontWeight: '800', flex: 1 },
  error: { textAlign: 'center' },
  listPad: { paddingVertical: SPACING.sm, gap: 2 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', gap: SPACING.sm, padding: SPACING.xl },
  emptyIco: { textAlign: 'center' },
  emptyTitle: { fontWeight: '800', textAlign: 'center' },
  emptyText: { textAlign: 'center' },
  loadMoreWrap: { alignItems: 'center', paddingVertical: SPACING.sm },
  loadMore: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  loadMoreText: { fontWeight: '700' },
  dayWrap: { alignItems: 'center', paddingVertical: SPACING.sm },
  dayPill: { borderRadius: RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  dayText: { fontWeight: '700' },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    paddingVertical: 3,
    paddingRight: '18%',
  },
  msgRowMe: { flexDirection: 'row-reverse', paddingRight: 0, paddingLeft: '18%' },
  bubble: {
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    maxWidth: '100%',
    // Bong bóng co lại theo chỗ còn lại sau avatar — không có thì tin
    // dài (nhất là chuỗi không khoảng trắng) đẩy tràn mép phải.
    flexShrink: 1,
    gap: 2,
  },
  bubbleText: {},
  bubbleTime: { textAlign: 'right', opacity: 0.85 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm, paddingBottom: SPACING.sm },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    maxHeight: 110,
    minHeight: 44,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { fontWeight: '800' },
});
