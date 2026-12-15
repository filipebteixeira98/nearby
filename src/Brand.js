import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from './theme';

export function Brand() {
  return (
    <View style={styles.brand}>
      <Svg width={32} height={35} viewBox="0 0 32 35">
        <Path fill={colors.accent}
          d="M16 1C7 1 1 7 1 15c0 8 9 15 13 18a3 3 0 0 0 4 0c4-3 13-10 13-18C31 7 25 1 16 1Z" />
        <Circle cx={16} cy={15} r={10} fill={colors.background} />
        <Path d="M13 18l6-6" stroke={colors.accent} strokeWidth={2} strokeLinecap="round" />
        <Circle cx={13} cy={12} r={1.3} fill={colors.accent} />
        <Circle cx={19} cy={18} r={1.3} fill={colors.accent} />
      </Svg>
      <Text style={styles.wordmark}>nearby</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  wordmark: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -1.4 },
});
