// Nút 💬 vào màn Tin nhắn trên header Trang chủ (giống nút topbar bên
// web), kèm badge tổng tin chưa đọc — poll GET /api/chat/unread mỗi 30s
// khi đang ở Trang chủ (màn unmount lúc chuyển tab thì dừng poll).
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { useTheme } from '../theme';

export function ChatNavButton() {
  const { colors } = useTheme();
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      setUnread(await api.chatUnread());
    } catch {
      /* poll lỗi thì lần sau thử lại, không phá header */
    }
  }, []);

  // useFocusEffect (như màn danh sách chat): tải badge khi vào Trang chủ
  // + poll 30s; rời màn thì dừng.
  useFocusEffect(
    useCallback(() => {
      void load();
      const t = setInterval(() => {
        void load();
      }, 30_000);
      return () => clearInterval(t);
    }, [load]),
  );

  return (
    <Pressable
      onPress={() => router.push('/chat')}
      accessibilityLabel={unread > 0 ? `Tin nhắn (${unread} chưa đọc)` : 'Tin nhắn'}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={styles.emoji}>💬</Text>
      {unread > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.accent }]}>
          <Text style={[styles.badgeText, { color: colors.onAccent }]}>
            {unread > 99 ? '99+' : unread}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 20, lineHeight: 24 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '800' },
});
