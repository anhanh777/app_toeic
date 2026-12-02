// Tin nhắn 1-1 — màn danh sách hội thoại (port từ
// frontend/src/pages/Chat.tsx, phần danh sách). Màn con (không có
// BottomNav): BackButton về Trang chủ; mở hội thoại sang /chat/[peerId].
// Danh sách tự làm mới mỗi 30s khi đang mở màn này.
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError, api, type ChatConversation, type ChatUser } from '../api';
import {
  CARD_PADDING,
  horizontalPadding,
  LIST_DEFAULTS,
  MAX_CONTENT_WIDTH,
  RADIUS,
  SPACING,
} from '../layout';
import { fold, fmtRelative } from '../lib';
import { themedButton, themedCard, useTextSize, useTheme } from '../theme';
import { BackButton } from '../components/BackButton';
import { ChatAvatar } from '../components/ChatAvatar';
import { LoadingLine } from '../components/LoadingLine';

export default function ChatListScreen() {
  const { colors } = useTheme();
  const { scaled } = useTextSize();
  const { width } = useWindowDimensions();
  const pad = horizontalPadding(width);

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userFilter, setUserFilter] = useState('');

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await api.chatConversations());
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Không tải được tin nhắn.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Vào màn thì tải lại + poll 30s (như web); rời màn thì dừng.
  useFocusEffect(
    useCallback(() => {
      void loadConversations();
      const t = setInterval(() => {
        void loadConversations();
      }, 30_000);
      return () => clearInterval(t);
    }, [loadConversations]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadConversations();
    setRefreshing(false);
  }, [loadConversations]);

  const openPicker = async () => {
    setPickerOpen((o) => !o);
    if (users.length) return;
    setUsersLoading(true);
    try {
      setUsers(await api.chatUsers());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Không tải được danh sách bạn học.');
    } finally {
      setUsersLoading(false);
    }
  };

  const openThread = (peerId: number) => {
    setPickerOpen(false);
    router.push(`/chat/${peerId}`);
  };

  const filteredUsers = userFilter.trim()
    ? users.filter((u) => fold(u.name).includes(fold(userFilter.trim())))
    : users;

  const renderRow = ({ item: c }: { item: ChatConversation }) => (
    <Pressable
      onPress={() => openThread(c.peerId)}
      accessibilityLabel={`Nhắn tin với ${c.peerName}`}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: colors.borderSoft, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <ChatAvatar name={c.peerName} avatarUrl={c.peerAvatarUrl} size={48} />
      <View style={styles.rowMain}>
        <View style={styles.rowTop}>
          <Text
            style={[styles.rowName, { color: colors.text, fontSize: scaled(15) }]}
            numberOfLines={1}
          >
            {c.peerName}
          </Text>
          <Text style={[styles.rowTime, { color: c.unread > 0 ? colors.accentDark : colors.muted, fontSize: scaled(12) }]}>
            {fmtRelative(c.lastAt)}
          </Text>
        </View>
        <Text
          style={[
            styles.rowLast,
            { color: colors.muted, fontSize: scaled(14) },
            c.unread > 0 && { color: colors.text, fontWeight: '700' },
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {c.lastFromMe ? 'Bạn: ' : ''}
          {c.lastBody}
        </Text>
      </View>
      {c.unread > 0 && (
        <View style={[styles.unreadBadge, { backgroundColor: colors.accent }]}>
          <Text style={[styles.unreadBadgeText, { color: colors.onAccent, fontSize: scaled(12) }]}>
            {c.unread > 99 ? '99+' : c.unread}
          </Text>
        </View>
      )}
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { paddingHorizontal: pad }]}>
        <View style={styles.header}>
          <BackButton />
          <Text style={[styles.title, { color: colors.text, fontSize: scaled(20) }]}>💬 Tin nhắn</Text>
          <Pressable
            onPress={() => {
              void openPicker();
            }}
            style={({ pressed }) => [
              styles.newBtn,
              { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 },
              themedButton(colors),
            ]}
            accessibilityLabel="Nhắn tin mới"
            accessibilityRole="button"
          >
            <Text style={[styles.newBtnText, { color: colors.onAccent, fontSize: scaled(14) }]}>
              ＋ Nhắn tin mới
            </Text>
          </Pressable>
        </View>

        {pickerOpen && (
          <View
            style={[
              styles.picker,
              { backgroundColor: colors.surface, borderColor: colors.border },
              themedCard(colors, 'card'),
            ]}
          >
            <TextInput
              style={[
                styles.search,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  color: colors.text,
                  fontSize: scaled(15),
                },
              ]}
              placeholder="Tìm tên bạn học…"
              placeholderTextColor={colors.muted}
              value={userFilter}
              onChangeText={setUserFilter}
              autoFocus
              returnKeyType="search"
            />
            {usersLoading ? (
              <LoadingLine location="table" text="Đang tải danh sách…" />
            ) : filteredUsers.length === 0 ? (
              <Text style={[styles.muted, { color: colors.muted, fontSize: scaled(14) }]}>
                {users.length === 0 ? 'Chưa có bạn học nào để nhắn.' : 'Không tìm thấy ai tên này.'}
              </Text>
            ) : (
              <FlatList
                data={filteredUsers}
                keyExtractor={(u) => String(u.id)}
                style={styles.pickerList}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item: u }) => (
                  <Pressable
                    onPress={() => openThread(u.id)}
                    style={({ pressed }) => [
                      styles.pickerRow,
                      { borderBottomColor: colors.borderSoft, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <ChatAvatar name={u.name} avatarUrl={u.avatarUrl} size={40} />
                    <Text
                      style={[styles.pickerName, { color: colors.text, fontSize: scaled(15) }]}
                      numberOfLines={1}
                    >
                      {u.name}
                    </Text>
                    <Text style={[styles.pickerGo, { color: colors.muted }]}>›</Text>
                  </Pressable>
                )}
              />
            )}
          </View>
        )}

        {error ? (
          <Text style={[styles.error, { color: colors.danger, fontSize: scaled(14) }]}>{error}</Text>
        ) : null}

        {loading ? (
          <LoadingLine location="table" text="Đang tải tin nhắn…" />
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(c) => String(c.peerId)}
            renderItem={renderRow}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  void onRefresh();
                }}
                colors={[colors.accent]}
                tintColor={colors.accent}
              />
            }
            contentContainerStyle={conversations.length === 0 ? styles.emptyWrap : undefined}
            ListEmptyComponent={
              <View
                style={[
                  styles.empty,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  themedCard(colors, 'card'),
                ]}
              >
                <Text style={[styles.emptyIco, { fontSize: scaled(40) }]}>💬</Text>
                <Text style={[styles.emptyTitle, { color: colors.text, fontSize: scaled(16) }]}>
                  Chưa có tin nhắn nào
                </Text>
                <Text style={[styles.emptyText, { color: colors.muted, fontSize: scaled(14) }]}>
                  Nhắn cho bạn học đầu tiên nhé — hỏi bài, rủ nhau luyện đề, hay chỉ nói “hi” cũng
                  được!
                </Text>
                <Pressable
                  onPress={() => {
                    void openPicker();
                  }}
                  style={({ pressed }) => [
                    styles.newBtn,
                    { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 },
                    themedButton(colors),
                  ]}
                >
                  <Text style={[styles.newBtnText, { color: colors.onAccent, fontSize: scaled(14) }]}>
                    ＋ Nhắn tin mới
                  </Text>
                </Pressable>
              </View>
            }
            {...LIST_DEFAULTS}
          />
        )}
      </View>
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
    gap: SPACING.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  title: { fontWeight: '800', flex: 1 },
  newBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  newBtnText: { fontWeight: '700' },
  picker: { borderWidth: 1, padding: CARD_PADDING, gap: SPACING.sm },
  search: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 44,
  },
  pickerList: { maxHeight: 320 },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  pickerName: { flex: 1, fontWeight: '600' },
  pickerGo: { fontSize: 20, fontWeight: '700' },
  muted: { textAlign: 'center', paddingVertical: SPACING.sm },
  error: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  rowMain: { flex: 1, gap: 2, minWidth: 0 },
  rowTop: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.sm },
  rowName: { fontWeight: '700', flex: 1 },
  rowTime: { fontWeight: '600' },
  rowLast: {},
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: { fontWeight: '800' },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: {
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  emptyIco: { textAlign: 'center' },
  emptyTitle: { fontWeight: '800', textAlign: 'center' },
  emptyText: { textAlign: 'center' },
});
