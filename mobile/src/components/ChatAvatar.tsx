// Avatar tròn cho chat: ảnh nếu có, không thì chữ cái đầu trên nền accent
// (giống web ChatAvatar trong frontend/src/pages/Chat.tsx).
import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { useTheme } from '../theme';

export function ChatAvatar({
  name,
  avatarUrl,
  size = 40,
}: {
  name: string;
  avatarUrl?: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  if (avatarUrl) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
      />
    );
  }
  const initial = (name || '').trim() ? (name || '').trim()[0].toUpperCase() : '?';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: colors.onAccent, fontWeight: '700', fontSize: Math.round(size * 0.42) }}>
        {initial}
      </Text>
    </View>
  );
}
