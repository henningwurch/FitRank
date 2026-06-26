import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { rankVisuals, type ExerciseCategory, type MuscleGroupSummary } from '../data/rankRules';
import { colors } from '../theme/colors';

type MuscleBodyMapProps = {
  title: string;
  side: 'front' | 'back';
  summaries: MuscleGroupSummary[];
  activeCategory?: ExerciseCategory;
  onSelect: (category: ExerciseCategory) => void;
  getCategoryColor: (category: ExerciseCategory) => string;
};

// Card size is fixed for all zones
const CARD_W = 82;
const CARD_H = 74;

// Body canvas dimensions
const BODY_W = 240;
const BODY_H = 520;

// Front: anchor positions (center of muscle group on the figure)
const frontLayout: { category: ExerciseCategory; label: string; cx: number; cy: number }[] = [
  { category: 'shoulders', label: 'Schultern', cx: 120, cy: 98 },
  { category: 'chest',     label: 'Brust',     cx: 120, cy: 158 },
  { category: 'abs',       label: 'Bauch',     cx: 120, cy: 232 },
  { category: 'biceps',    label: 'Bizeps',    cx: 42, cy: 186 },
  { category: 'triceps',   label: 'Trizeps',   cx: 198, cy: 186 },
  { category: 'legs',      label: 'Beine',     cx: 120, cy: 392 },
];

// Back: anchor positions
const backLayout: { category: ExerciseCategory; label: string; cx: number; cy: number }[] = [
  { category: 'shoulders', label: 'Schultern', cx: 120, cy: 98 },
  { category: 'back',      label: 'Rücken',    cx: 120, cy: 182 },
  { category: 'biceps',    label: 'Bizeps',    cx: 42, cy: 186 },
  { category: 'triceps',   label: 'Trizeps',   cx: 198, cy: 186 },
  { category: 'legs',      label: 'Beine',     cx: 120, cy: 392 },
];

function getRankCardStyle(rank?: string) {
  switch (rank) {
    case 'Titan':
      return { glow: 'rgba(239, 68, 68, 0.32)', edge: '#FCA5A5', rune: '✦' };
    case 'Master':
      return { glow: 'rgba(245, 158, 11, 0.3)', edge: '#FCD34D', rune: '✧' };
    case 'Champion':
      return { glow: 'rgba(168, 85, 247, 0.28)', edge: '#D8B4FE', rune: '❖' };
    case 'Warrior':
      return { glow: 'rgba(20, 184, 166, 0.26)', edge: '#99F6E4', rune: '✪' };
    default:
      return { glow: 'rgba(100, 116, 139, 0.22)', edge: '#CBD5E1', rune: '✦' };
  }
}

function getRankCopy(rank?: string) {
  if (!rank || rank === 'Unrated') {
    return {
      title: 'Noch verborgen',
      subtitle: 'Zu wenig Daten',
    };
  }

  const visual = rankVisuals[rank as keyof typeof rankVisuals];

  return {
    title: visual?.title ?? rank,
    subtitle: visual?.subtitle ?? '',
  };
}

export function MuscleBodyMap({ title, side, summaries, activeCategory, onSelect, getCategoryColor }: MuscleBodyMapProps) {
  const layout = side === 'front' ? frontLayout : backLayout;
  const isBack = side === 'back';

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.bodyCard}>
        <View style={styles.paperTexture} />
        <View style={styles.bodyGlow} />
        <View style={styles.bodyFrame} />
        <View style={styles.head} />
        <View style={styles.neck} />
        <View style={[styles.shoulderCap, styles.shoulderCapLeft]} />
        <View style={[styles.shoulderCap, styles.shoulderCapRight]} />
        <View style={styles.torso} />
        {isBack ? (
          <>
            <View style={styles.backSpine} />
            <View style={[styles.lat, styles.latLeft]} />
            <View style={[styles.lat, styles.latRight]} />
            <View style={[styles.lowerBack, styles.lowerBackLeft]} />
            <View style={[styles.lowerBack, styles.lowerBackRight]} />
            <View style={[styles.trap, styles.trapLeft]} />
            <View style={[styles.trap, styles.trapRight]} />
          </>
        ) : (
          <>
            <View style={[styles.pectoral, styles.pectoralLeft]} />
            <View style={[styles.pectoral, styles.pectoralRight]} />
            <View style={styles.chestLine} />
            <View style={styles.abLine} />
            <View style={[styles.abBlock, styles.abBlockLeftTop]} />
            <View style={[styles.abBlock, styles.abBlockRightTop]} />
            <View style={[styles.abBlock, styles.abBlockLeftMiddle]} />
            <View style={[styles.abBlock, styles.abBlockRightMiddle]} />
            <View style={[styles.abBlock, styles.abBlockLeftBottom]} />
            <View style={[styles.abBlock, styles.abBlockRightBottom]} />
            <View style={[styles.oblique, styles.obliqueLeft]} />
            <View style={[styles.oblique, styles.obliqueRight]} />
            <View style={[styles.serratus, styles.serratusLeftTop]} />
            <View style={[styles.serratus, styles.serratusLeftBottom]} />
            <View style={[styles.serratus, styles.serratusRightTop]} />
            <View style={[styles.serratus, styles.serratusRightBottom]} />
          </>
        )}
        <View style={styles.waist} />
        <View style={styles.hip} />
        <View style={styles.pelvisLine} />
        <View style={[styles.forearm, styles.forearmLeft]} />
        <View style={[styles.forearm, styles.forearmRight]} />
        <View style={[styles.hand, styles.handLeft]} />
        <View style={[styles.hand, styles.handRight]} />
        <View style={[styles.arm, styles.armLeft]} />
        <View style={[styles.arm, styles.armRight]} />
        <View style={[styles.armDetail, styles.armDetailLeft]} />
        <View style={[styles.armDetail, styles.armDetailRight]} />
        <View style={[styles.calf, styles.calfLeft]} />
        <View style={[styles.calf, styles.calfRight]} />
        <View style={[styles.foot, styles.footLeft]} />
        <View style={[styles.foot, styles.footRight]} />
        <View style={[styles.leg, styles.legLeft]} />
        <View style={[styles.leg, styles.legRight]} />
        <View style={[styles.knee, styles.kneeLeft]} />
        <View style={[styles.knee, styles.kneeRight]} />
        <View style={[styles.thighLine, styles.thighLineLeft]} />
        <View style={[styles.thighLine, styles.thighLineRight]} />

        {layout.map((item) => {
          const summary = summaries.find((entry) => entry.category === item.category);
          const active = activeCategory === item.category;
          const rankCard = getRankCardStyle(summary?.rank);
          const cardLeft = item.cx - CARD_W / 2;
          const cardTop = item.cy - CARD_H / 2;

          return (
            <Pressable
              key={`${side}-${item.category}`}
              style={[
                styles.zone,
                {
                  left: cardLeft,
                  top: cardTop,
                  width: CARD_W,
                  height: CARD_H,
                  backgroundColor: getCategoryColor(item.category),
                  borderColor: active ? '#FFFFFF' : rankCard.edge,
                  shadowColor: rankCard.edge,
                },
                active ? styles.zoneActive : null,
              ]}
              onPress={() => onSelect(item.category)}
            >
              <View style={styles.zoneTopTrim}>
                <View style={[styles.zoneTrimDot, { backgroundColor: rankCard.edge }]} />
                <View style={styles.zoneTrimLine} />
                <View style={[styles.zoneTrimDot, { backgroundColor: rankCard.edge }]} />
              </View>
              <View style={[styles.zoneRankCard, { backgroundColor: rankCard.glow, borderColor: rankCard.edge }]}>
                <Text style={[styles.zoneRune, { color: rankCard.edge }]}>{rankCard.rune}</Text>
                <Text style={styles.zoneRankText}>{summary?.rank ?? '—'}</Text>
              </View>
              <Text style={styles.zoneLabel}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    minWidth: 240,
    gap: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  bodyCard: {
    position: 'relative',
    width: BODY_W,
    height: BODY_H,
    borderRadius: 34,
    backgroundColor: '#EDE3D1',
    borderWidth: 1,
    borderColor: '#BFAE91',
    overflow: 'hidden',
    alignSelf: 'center',
  },
  paperTexture: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 235, 0.55)',
  },
  bodyFrame: {
    position: 'absolute',
    top: 18,
    left: 18,
    right: 18,
    bottom: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(140, 102, 72, 0.18)',
  },
  bodyGlow: {
    position: 'absolute',
    top: 48,
    left: (BODY_W - 190) / 2,
    width: 190,
    height: 390,
    borderRadius: 999,
    backgroundColor: 'rgba(120, 76, 42, 0.07)',
  },
  head: {
    position: 'absolute',
    top: 14,
    left: (BODY_W - 56) / 2,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#D9B08C',
    borderWidth: 1,
    borderColor: '#A87B59',
  },
  neck: {
    position: 'absolute',
    top: 64,
    left: (BODY_W - 24) / 2,
    width: 24,
    height: 22,
    borderRadius: 10,
    backgroundColor: '#D2A27F',
  },
  shoulderCap: {
    position: 'absolute',
    top: 82,
    width: 44,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#C98E67',
  },
  shoulderCapLeft: {
    left: 30,
  },
  shoulderCapRight: {
    right: 30,
  },
  torso: {
    position: 'absolute',
    top: 78,
    left: (BODY_W - 112) / 2,
    width: 112,
    height: 212,
    borderRadius: 40,
    backgroundColor: '#C47D56',
    borderWidth: 1,
    borderColor: '#9C5E3B',
  },
  pectoral: {
    position: 'absolute',
    top: 112,
    width: 42,
    height: 30,
    borderRadius: 16,
    backgroundColor: '#B86C45',
  },
  backSpine: {
    position: 'absolute',
    top: 118,
    left: (BODY_W - 4) / 2,
    width: 4,
    height: 132,
    borderRadius: 999,
    backgroundColor: 'rgba(122, 62, 31, 0.32)',
  },
  trap: {
    position: 'absolute',
    top: 96,
    width: 36,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#B86C45',
  },
  trapLeft: {
    left: 66,
    transform: [{ rotate: '-18deg' }],
  },
  trapRight: {
    right: 66,
    transform: [{ rotate: '18deg' }],
  },
  lat: {
    position: 'absolute',
    top: 138,
    width: 30,
    height: 96,
    borderRadius: 18,
    backgroundColor: '#B66D48',
  },
  latLeft: {
    left: 52,
    transform: [{ rotate: '10deg' }],
  },
  latRight: {
    right: 52,
    transform: [{ rotate: '-10deg' }],
  },
  lowerBack: {
    position: 'absolute',
    top: 232,
    width: 22,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#A85E3A',
  },
  lowerBackLeft: {
    left: 78,
    transform: [{ rotate: '8deg' }],
  },
  lowerBackRight: {
    right: 78,
    transform: [{ rotate: '-8deg' }],
  },
  pectoralLeft: {
    left: 68,
    transform: [{ rotate: '-8deg' }],
  },
  pectoralRight: {
    right: 68,
    transform: [{ rotate: '8deg' }],
  },
  chestLine: {
    position: 'absolute',
    top: 146,
    left: (BODY_W - 72) / 2,
    width: 72,
    height: 3,
    backgroundColor: 'rgba(122, 62, 31, 0.35)',
  },
  abLine: {
    position: 'absolute',
    top: 152,
    left: (BODY_W - 2) / 2,
    width: 2,
    height: 94,
    backgroundColor: 'rgba(122, 62, 31, 0.28)',
  },
  abBlock: {
    position: 'absolute',
    width: 18,
    height: 24,
    borderRadius: 7,
    backgroundColor: '#AD623E',
  },
  abBlockLeftTop: {
    top: 164,
    left: 88,
  },
  abBlockRightTop: {
    top: 164,
    right: 88,
  },
  abBlockLeftMiddle: {
    top: 192,
    left: 88,
  },
  abBlockRightMiddle: {
    top: 192,
    right: 88,
  },
  abBlockLeftBottom: {
    top: 220,
    left: 88,
  },
  abBlockRightBottom: {
    top: 220,
    right: 88,
  },
  oblique: {
    position: 'absolute',
    top: 172,
    width: 22,
    height: 72,
    borderRadius: 14,
    backgroundColor: '#B96E47',
  },
  obliqueLeft: {
    left: 58,
    transform: [{ rotate: '16deg' }],
  },
  obliqueRight: {
    right: 58,
    transform: [{ rotate: '-16deg' }],
  },
  serratus: {
    position: 'absolute',
    width: 16,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#A85E3A',
  },
  serratusLeftTop: {
    top: 176,
    left: 80,
    transform: [{ rotate: '-18deg' }],
  },
  serratusLeftBottom: {
    top: 192,
    left: 78,
    transform: [{ rotate: '-18deg' }],
  },
  serratusRightTop: {
    top: 176,
    right: 80,
    transform: [{ rotate: '18deg' }],
  },
  serratusRightBottom: {
    top: 192,
    right: 78,
    transform: [{ rotate: '18deg' }],
  },
  waist: {
    position: 'absolute',
    top: 238,
    left: (BODY_W - 84) / 2,
    width: 84,
    height: 54,
    borderRadius: 28,
    backgroundColor: '#B56B45',
  },
  hip: {
    position: 'absolute',
    top: 282,
    left: (BODY_W - 116) / 2,
    width: 116,
    height: 38,
    borderRadius: 22,
    backgroundColor: '#B46E4A',
  },
  pelvisLine: {
    position: 'absolute',
    top: 304,
    left: (BODY_W - 46) / 2,
    width: 46,
    height: 2,
    backgroundColor: 'rgba(122, 62, 31, 0.3)',
  },
  arm: {
    position: 'absolute',
    top: 110,
    width: 30,
    height: 168,
    borderRadius: 18,
    backgroundColor: '#C47D56',
  },
  armLeft: {
    left: 24,
  },
  armRight: {
    right: 24,
  },
  forearm: {
    position: 'absolute',
    top: 246,
    width: 24,
    height: 92,
    borderRadius: 14,
    backgroundColor: '#BC7A54',
  },
  forearmLeft: {
    left: 22,
  },
  forearmRight: {
    right: 22,
  },
  hand: {
    position: 'absolute',
    top: 330,
    width: 20,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#D2A27F',
  },
  armDetail: {
    position: 'absolute',
    top: 146,
    width: 15,
    height: 88,
    borderRadius: 11,
    backgroundColor: '#A85E3A',
  },
  armDetailLeft: {
    left: 32,
  },
  armDetailRight: {
    right: 32,
  },
  handLeft: {
    left: 24,
  },
  handRight: {
    right: 24,
  },
  leg: {
    position: 'absolute',
    top: 304,
    width: 38,
    height: 178,
    borderRadius: 22,
    backgroundColor: '#C47D56',
  },
  legLeft: {
    left: 74,
  },
  legRight: {
    right: 74,
  },
  knee: {
    position: 'absolute',
    top: 384,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#B46E4A',
  },
  kneeLeft: {
    left: 84,
  },
  kneeRight: {
    right: 84,
  },
  calf: {
    position: 'absolute',
    top: 392,
    width: 30,
    height: 92,
    borderRadius: 18,
    backgroundColor: '#B66D48',
  },
  calfLeft: {
    left: 78,
  },
  calfRight: {
    right: 78,
  },
  foot: {
    position: 'absolute',
    top: 476,
    width: 42,
    height: 14,
    borderRadius: 10,
    backgroundColor: '#A56A47',
  },
  thighLine: {
    position: 'absolute',
    top: 336,
    width: 2,
    height: 102,
    backgroundColor: 'rgba(122, 62, 31, 0.28)',
  },
  thighLineLeft: {
    left: 92,
  },
  thighLineRight: {
    right: 92,
  },
  footLeft: {
    left: 58,
  },
  footRight: {
    right: 58,
  },
  zone: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1.5,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 3,
    overflow: 'hidden',
    shadowOpacity: 0.14,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
  },
  zoneActive: {
    borderColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  zoneTopTrim: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 5,
    marginBottom: 1,
  },
  zoneTrimLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  zoneTrimDot: {
    width: 5,
    height: 5,
    borderRadius: 999,
  },
  zoneRankCard: {
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  zoneRune: {
    fontSize: 10,
    fontWeight: '900',
  },
  zoneRankText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '800',
  },
  zoneLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(15, 23, 42, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
