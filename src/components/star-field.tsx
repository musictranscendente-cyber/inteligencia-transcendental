import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';
import { makeStars, type Star } from './starfield-data';

/**
 * Fundo de céu estrelado: três camadas de estrelas que cintilam fora de fase.
 * Feito com react-native-svg; o cintilar anima só a opacidade de cada camada, na thread de UI.
 */
export function StarField() {
  const { width, height } = useWindowDimensions();
  const { colors, name } = useTheme();
  const reduceMotion = useReducedMotion();
  const stars = useMemo(() => makeStars(width, height), [width, height]);
  const layers = useMemo(() => [0, 1, 2].map((l) => stars.filter((s) => s.layer === l)), [stars]);

  const phase = useSharedValue(0.5);
  useEffect(() => {
    if (reduceMotion) return;
    phase.set(withRepeat(withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [phase, reduceMotion]);

  const base = name === 'dark' ? 0.9 : 0.35;
  const s0 = useAnimatedStyle(() => ({ opacity: base * (0.35 + 0.65 * phase.get()) }));
  const s1 = useAnimatedStyle(() => ({ opacity: base * (1 - 0.6 * phase.get()) }));
  const s2 = useAnimatedStyle(() => ({ opacity: base * (0.55 + 0.45 * Math.sin(phase.get() * Math.PI)) }));
  const layerStyles = [s0, s1, s2];

  const glow = name === 'dark' ? ['#B48CFF', 0.16] : ['#D9B56A', 0.18];
  const glow2 = name === 'dark' ? ['#D9B56A', 0.1] : ['#7FB3FF', 0.1];

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="glow1" gradientUnits="userSpaceOnUse" cx={width * 0.85} cy={height * 0.12} r={width * 0.9}>
            <Stop offset="0" stopColor={glow[0] as string} stopOpacity={glow[1] as number} />
            <Stop offset="1" stopColor={glow[0] as string} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="glow2" gradientUnits="userSpaceOnUse" cx={width * 0.1} cy={height * 0.85} r={width * 0.8}>
            <Stop offset="0" stopColor={glow2[0] as string} stopOpacity={glow2[1] as number} />
            <Stop offset="1" stopColor={glow2[0] as string} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#glow1)" />
        <Rect x={0} y={0} width={width} height={height} fill="url(#glow2)" />
      </Svg>
      {layers.map((layer, i) => (
        <Animated.View key={i} style={[StyleSheet.absoluteFill, layerStyles[i]]}>
          <StarLayer stars={layer} width={width} height={height} color={colors.star} />
        </Animated.View>
      ))}
    </View>
  );
}

function StarLayer({ stars, width, height, color }: { stars: Star[]; width: number; height: number; color: string }) {
  return (
    <Svg width={width} height={height}>
      {stars.map((s, j) => (
        <Circle key={j} cx={s.x} cy={s.y} r={s.r} fill={color} />
      ))}
    </Svg>
  );
}
