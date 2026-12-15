import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from './theme';

const shapes = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  down: 'M6 9l6 6 6-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  heart: 'M12 21S2 15 2 8.7A5.5 5.5 0 0 1 12 5.4a5.5 5.5 0 0 1 10 3.3C22 15 12 21 12 21Z',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.5 7.5 14 14l-6.5 2.5L10 10Z',
  ticket: 'M4 5h16a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6V7a2 2 0 0 1 2-2ZM15 5v2m0 4v2m0 4v2',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V3H5a2 2 0 0 0-2 2v10h2',
  check: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M3 11h18',
  star: 'M12 2c1.4 7 3 8.6 10 10-7 1.4-8.6 3-10 10-1.4-7-3-8.6-10-10C9 10.6 10.6 9 12 2Z',
};

export function Icon({ name, size = 22, color = colors.text, filled = false }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={shapes[name]} fill={filled ? color : 'none'} stroke={color}
        strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconButton({ name, label, onPress, highlighted, overlay, disabled }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}
      onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.target, overlay && styles.overlay, pressed && styles.pressed]}>
      <Icon name={name} color={highlighted ? colors.accent : colors.text} filled={highlighted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  overlay: { backgroundColor: '#101112C9' },
  pressed: { backgroundColor: colors.border },
});
