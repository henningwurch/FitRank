import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { rankVisuals, toRomanTier, type ExerciseCategory, type MuscleGroupSummary } from '../data/rankRules';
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
const CARD_W = 64;
const CARD_H = 58;

// Body canvas dimensions
const BODY_W = 240;
const BODY_H = 520;

// Front: anchor positions (center of muscle group on the figure)
const frontLayout: { category: ExerciseCategory; label: string; cx: number; cy: number }[] = [
  { category: 'shoulders', label: 'Schultern', cx: 120, cy: 92 },
  { category: 'chest',     label: 'Brust',     cx: 120, cy: 152 },
  { category: 'abs',       label: 'Bauch',     cx: 120, cy: 236 },
  { category: 'biceps',    label: 'Bizeps',    cx: 34, cy: 184 },
  { category: 'triceps',   label: 'Trizeps',   cx: 206, cy: 184 },
  { category: 'legs',      label: 'Beine',     cx: 120, cy: 404 },
];

// Back: anchor positions
const backLayout: { category: ExerciseCategory; label: string; cx: number; cy: number }[] = [
  { category: 'shoulders', label: 'Schultern', cx: 120, cy: 92 },
  { category: 'back',      label: 'Rücken',    cx: 120, cy: 178 },
  { category: 'biceps',    label: 'Bizeps',    cx: 34, cy: 184 },
  { category: 'triceps',   label: 'Trizeps',   cx: 206, cy: 184 },
  { category: 'legs',      label: 'Beine',     cx: 120, cy: 404 },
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

function getFrameTone(rank?: string) {
  switch (rank) {
    case 'Titan':
      return { ink: '#7F1D1D', line: 'rgba(127, 29, 29, 0.34)', paper: 'rgba(127, 29, 29, 0.06)' };
    case 'Master':
      return { ink: '#92400E', line: 'rgba(146, 64, 14, 0.34)', paper: 'rgba(146, 64, 14, 0.06)' };
    case 'Champion':
      return { ink: '#6B21A8', line: 'rgba(107, 33, 168, 0.34)', paper: 'rgba(107, 33, 168, 0.06)' };
    case 'Warrior':
      return { ink: '#115E59', line: 'rgba(17, 94, 89, 0.34)', paper: 'rgba(17, 94, 89, 0.06)' };
    default:
      return { ink: '#475569', line: 'rgba(71, 85, 105, 0.3)', paper: 'rgba(71, 85, 105, 0.05)' };
  }
}

function getRankCardTheme(rank?: string) {
  switch (rank) {
    case 'Titan':
      return {
        crest: '✦',
        leftSigil: '✦',
        rightSigil: '✦',
        footer: '◆',
        ribbon: 'LEGENDARY',
        shell: styles.zoneTitan,
        frame: styles.zoneFrameTitan,
        title: styles.zoneTitleTitan,
        rank: styles.zoneRankTitan,
        ornament: styles.zoneOrnamentTitan,
      };
    case 'Master':
      return {
        crest: '◈',
        leftSigil: '✦',
        rightSigil: '✦',
        footer: '◆',
        ribbon: 'MASTERWORK',
        shell: styles.zoneMaster,
        frame: styles.zoneFrameMaster,
        title: styles.zoneTitleMaster,
        rank: styles.zoneRankMaster,
        ornament: styles.zoneOrnamentMaster,
      };
    case 'Champion':
      return {
        crest: '❖',
        leftSigil: '◈',
        rightSigil: '◈',
        footer: '◆',
        ribbon: 'CHAMPION',
        shell: styles.zoneChampion,
        frame: styles.zoneFrameChampion,
        title: styles.zoneTitleChampion,
        rank: styles.zoneRankChampion,
        ornament: styles.zoneOrnamentChampion,
      };
    case 'Warrior':
      return {
        crest: '✪',
        leftSigil: '⚔',
        rightSigil: '⚔',
        footer: '➤',
        ribbon: 'WARRIOR',
        shell: styles.zoneWarrior,
        frame: styles.zoneFrameWarrior,
        title: styles.zoneTitleWarrior,
        rank: styles.zoneRankWarrior,
        ornament: styles.zoneOrnamentWarrior,
      };
    default:
      return {
        crest: '◇',
        leftSigil: '•',
        rightSigil: '•',
        footer: '•',
        ribbon: 'NOVICE',
        shell: styles.zoneNovice,
        frame: styles.zoneFrameNovice,
        title: styles.zoneTitleNovice,
        rank: styles.zoneRankNovice,
        ornament: styles.zoneOrnamentNovice,
      };
  }
}

function getHighlightStyle(category: ExerciseCategory, side: 'front' | 'back') {
  switch (category) {
    case 'shoulders':
      return [];
    case 'chest':
      return side === 'front' ? [styles.highlightChest] : [];
    case 'abs':
      return side === 'front' ? [styles.highlightAbs] : [];
    case 'back':
      return side === 'back' ? [styles.highlightBack] : [];
    case 'biceps':
      return [styles.highlightArm, styles.highlightArmLeft];
    case 'triceps':
      return [styles.highlightArm, styles.highlightArmRight];
    case 'legs':
      return [styles.highlightLegs];
    default:
      return [];
  }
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
        <View style={styles.illustrationFrame} />
        <View style={styles.centerGuide} />
        <View style={styles.bodyEtchingTop} />
        <View style={styles.bodyEtchingBottom} />
        <View style={styles.head} />
        <View style={styles.neck} />
        <View style={styles.clavicle} />
        <View style={[styles.shoulderCap, styles.shoulderCapLeft]} />
        <View style={[styles.shoulderCap, styles.shoulderCapRight]} />
        <View style={styles.torso} />
        {isBack ? (
          <>
            <View style={styles.backSpine} />
            <View style={[styles.scapula, styles.scapulaLeft]} />
            <View style={[styles.scapula, styles.scapulaRight]} />
            <View style={[styles.lat, styles.latLeft]} />
            <View style={[styles.lat, styles.latRight]} />
            <View style={[styles.lowerBack, styles.lowerBackLeft]} />
            <View style={[styles.lowerBack, styles.lowerBackRight]} />
            <View style={[styles.trap, styles.trapLeft]} />
            <View style={[styles.trap, styles.trapRight]} />
            <View style={[styles.hamstring, styles.hamstringLeft]} />
            <View style={[styles.hamstring, styles.hamstringRight]} />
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
            <View style={[styles.quadSweep, styles.quadSweepLeft]} />
            <View style={[styles.quadSweep, styles.quadSweepRight]} />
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

        {layout.flatMap((item) => {
          const active = activeCategory === item.category;
          const highlightStyles = getHighlightStyle(item.category, side);

          if (item.category === 'shoulders') {
            return [
              <View
                key={`highlight-${side}-${item.category}-left`}
                pointerEvents="none"
                style={[
                  styles.highlightOverlay,
                  styles.highlightShoulder,
                  side === 'front' ? styles.highlightShoulderFront : styles.highlightShoulderBack,
                  styles.highlightShoulderLeft,
                  {
                    backgroundColor: getCategoryColor(item.category),
                    opacity: active ? 0.42 : 0.2,
                  },
                ]}
              />,
              <View
                key={`highlight-${side}-${item.category}-right`}
                pointerEvents="none"
                style={[
                  styles.highlightOverlay,
                  styles.highlightShoulder,
                  side === 'front' ? styles.highlightShoulderFront : styles.highlightShoulderBack,
                  styles.highlightShoulderRight,
                  {
                    backgroundColor: getCategoryColor(item.category),
                    opacity: active ? 0.42 : 0.2,
                  },
                ]}
              />,
            ];
          }

          if (highlightStyles.length === 0) {
            return [];
          }

          return (
            <View
              key={`highlight-${side}-${item.category}`}
              pointerEvents="none"
              style={[
                styles.highlightOverlay,
                ...highlightStyles,
                {
                  backgroundColor: getCategoryColor(item.category),
                  opacity: active ? 0.42 : 0.2,
                },
              ]}
            />
          );
        })}

        {layout.map((item) => {
          const summary = summaries.find((entry) => entry.category === item.category);
          const active = activeCategory === item.category;
          const rankCard = getRankCardStyle(summary?.rank);
          const rankVisual = summary?.rank && summary.rank !== 'Unrated' ? rankVisuals[summary.rank] : null;
          const frameTone = getFrameTone(summary?.rank);
          const theme = getRankCardTheme(summary?.rank);
          const cardLeft = item.cx - CARD_W / 2;
          const cardTop = item.cy - CARD_H / 2;

          return (
            <Pressable
              key={`${side}-${item.category}`}
              style={[
                styles.zone,
                theme.shell,
                {
                  left: cardLeft,
                  top: cardTop,
                  width: CARD_W,
                  height: CARD_H,
                  backgroundColor: getCategoryColor(item.category),
                  borderColor: active ? '#FFFFFF' : frameTone.line,
                  shadowColor: rankCard.edge,
                },
                active ? styles.zoneActive : null,
              ]}
              onPress={() => onSelect(item.category)}
            >
              <View style={[styles.zonePaperTint, { backgroundColor: frameTone.paper }]} />
              <View style={[styles.zoneFrame, theme.frame, { borderColor: frameTone.line }]} />
              <Text style={[styles.zoneCrest, theme.ornament, { color: frameTone.line }]}>{theme.crest}</Text>
              <View style={[styles.zoneCorner, styles.zoneCornerTopLeft, theme.ornament, { borderColor: frameTone.line }]} />
              <View style={[styles.zoneCorner, styles.zoneCornerTopRight, theme.ornament, { borderColor: frameTone.line }]} />
              <View style={[styles.zoneCorner, styles.zoneCornerBottomLeft, theme.ornament, { borderColor: frameTone.line }]} />
              <View style={[styles.zoneCorner, styles.zoneCornerBottomRight, theme.ornament, { borderColor: frameTone.line }]} />
              <View style={[styles.zoneRibbon, theme.ornament, { borderColor: frameTone.line, backgroundColor: frameTone.paper }]}>
                <Text style={[styles.zoneRibbonText, { color: frameTone.ink }]}>{theme.ribbon}</Text>
              </View>
              <View style={styles.zoneTopTrim}>
                <Text style={[styles.zoneTrimIcon, theme.ornament, { color: frameTone.ink }]}>{theme.leftSigil}</Text>
                <View style={[styles.zoneTrimLine, { backgroundColor: frameTone.line }]} />
                <Text style={[styles.zoneTrimIcon, theme.ornament, { color: frameTone.ink }]}>{theme.rightSigil}</Text>
              </View>
              <View style={[styles.zoneRankCard, theme.rank, { backgroundColor: rankCard.glow, borderColor: frameTone.line }]}>
                <Text style={[styles.zoneRune, { color: frameTone.ink }]}>{rankVisual?.emblem ?? rankCard.rune}</Text>
                <Text style={styles.zoneRankText}>
                  {summary?.rank && summary.rank !== 'Unrated'
                    ? `${summary.rank} ${toRomanTier(summary.rankTier ?? 1)}`
                    : 'Unrated'}
                </Text>
              </View>
              <Text style={[styles.zoneMuscleGroup, { color: frameTone.ink }]}>{item.label}</Text>
              <View style={styles.zoneFooterRow}>
                <View style={[styles.zoneFooterLine, { backgroundColor: frameTone.line }]} />
                <Text style={[styles.zoneFooterIcon, theme.ornament, { color: frameTone.ink }]}>{theme.footer}</Text>
                <View style={[styles.zoneFooterLine, { backgroundColor: frameTone.line }]} />
              </View>
              <Text style={[styles.zoneLabel, theme.title, { color: frameTone.ink }]}>{summary?.rank ?? 'Unrated'}</Text>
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
  illustrationFrame: {
    position: 'absolute',
    top: 30,
    left: 30,
    right: 30,
    bottom: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(122, 62, 31, 0.12)',
  },
  centerGuide: {
    position: 'absolute',
    top: 74,
    left: (BODY_W - 1) / 2,
    width: 1,
    height: 412,
    backgroundColor: 'rgba(122, 62, 31, 0.08)',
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
  bodyEtchingTop: {
    position: 'absolute',
    top: 56,
    left: 44,
    right: 44,
    height: 1,
    backgroundColor: 'rgba(122, 62, 31, 0.08)',
  },
  bodyEtchingBottom: {
    position: 'absolute',
    bottom: 44,
    left: 44,
    right: 44,
    height: 1,
    backgroundColor: 'rgba(122, 62, 31, 0.08)',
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
  clavicle: {
    position: 'absolute',
    top: 86,
    left: (BODY_W - 78) / 2,
    width: 78,
    height: 2,
    backgroundColor: 'rgba(122, 62, 31, 0.26)',
  },
  shoulderCap: {
    position: 'absolute',
    top: 86,
    width: 42,
    height: 28,
    borderRadius: 18,
    backgroundColor: '#C98E67',
  },
  shoulderCapLeft: {
    left: 40,
  },
  shoulderCapRight: {
    right: 40,
  },
  torso: {
    position: 'absolute',
    top: 82,
    left: (BODY_W - 104) / 2,
    width: 104,
    height: 218,
    borderRadius: 42,
    backgroundColor: '#C47D56',
    borderWidth: 1,
    borderColor: '#9C5E3B',
  },
  pectoral: {
    position: 'absolute',
    top: 114,
    width: 38,
    height: 28,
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
    top: 98,
    width: 32,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#B86C45',
  },
  trapLeft: {
    left: 74,
    transform: [{ rotate: '-18deg' }],
  },
  trapRight: {
    right: 74,
    transform: [{ rotate: '18deg' }],
  },
  scapula: {
    position: 'absolute',
    top: 126,
    width: 24,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#AA613D',
  },
  scapulaLeft: {
    left: 82,
    transform: [{ rotate: '-16deg' }],
  },
  scapulaRight: {
    right: 82,
    transform: [{ rotate: '16deg' }],
  },
  lat: {
    position: 'absolute',
    top: 142,
    width: 26,
    height: 98,
    borderRadius: 18,
    backgroundColor: '#B66D48',
  },
  latLeft: {
    left: 62,
    transform: [{ rotate: '10deg' }],
  },
  latRight: {
    right: 62,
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
    left: 74,
    transform: [{ rotate: '-8deg' }],
  },
  pectoralRight: {
    right: 74,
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
    top: 286,
    left: (BODY_W - 104) / 2,
    width: 104,
    height: 34,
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
    top: 112,
    width: 24,
    height: 170,
    borderRadius: 18,
    backgroundColor: '#C47D56',
  },
  armLeft: {
    left: 52,
    transform: [{ rotate: '8deg' }],
  },
  armRight: {
    right: 52,
    transform: [{ rotate: '-8deg' }],
  },
  forearm: {
    position: 'absolute',
    top: 248,
    width: 18,
    height: 94,
    borderRadius: 14,
    backgroundColor: '#BC7A54',
  },
  forearmLeft: {
    left: 54,
    transform: [{ rotate: '10deg' }],
  },
  forearmRight: {
    right: 54,
    transform: [{ rotate: '-10deg' }],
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
    top: 148,
    width: 12,
    height: 92,
    borderRadius: 11,
    backgroundColor: '#A85E3A',
  },
  armDetailLeft: {
    left: 58,
    transform: [{ rotate: '8deg' }],
  },
  armDetailRight: {
    right: 58,
    transform: [{ rotate: '-8deg' }],
  },
  handLeft: {
    left: 53,
  },
  handRight: {
    right: 53,
  },
  leg: {
    position: 'absolute',
    top: 306,
    width: 32,
    height: 180,
    borderRadius: 22,
    backgroundColor: '#C47D56',
  },
  legLeft: {
    left: 86,
  },
  legRight: {
    right: 86,
  },
  quadSweep: {
    position: 'absolute',
    top: 332,
    width: 18,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#B56843',
  },
  quadSweepLeft: {
    left: 88,
    transform: [{ rotate: '8deg' }],
  },
  quadSweepRight: {
    right: 88,
    transform: [{ rotate: '-8deg' }],
  },
  knee: {
    position: 'absolute',
    top: 388,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: '#B46E4A',
  },
  kneeLeft: {
    left: 94,
  },
  kneeRight: {
    right: 94,
  },
  calf: {
    position: 'absolute',
    top: 398,
    width: 24,
    height: 88,
    borderRadius: 18,
    backgroundColor: '#B66D48',
  },
  calfLeft: {
    left: 92,
  },
  calfRight: {
    right: 92,
  },
  hamstring: {
    position: 'absolute',
    top: 334,
    width: 16,
    height: 82,
    borderRadius: 10,
    backgroundColor: '#AA613D',
  },
  hamstringLeft: {
    left: 90,
    transform: [{ rotate: '6deg' }],
  },
  hamstringRight: {
    right: 90,
    transform: [{ rotate: '-6deg' }],
  },
  foot: {
    position: 'absolute',
    top: 478,
    width: 36,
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
    left: 101,
  },
  thighLineRight: {
    right: 101,
  },
  footLeft: {
    left: 82,
  },
  footRight: {
    right: 82,
  },
  highlightOverlay: {
    position: 'absolute',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  highlightShoulder: {
    top: 86,
    width: 44,
    height: 30,
  },
  highlightShoulderFront: {
    top: 86,
  },
  highlightShoulderBack: {
    top: 86,
  },
  highlightShoulderLeft: {
    left: 38,
  },
  highlightShoulderRight: {
    right: 38,
  },
  highlightChest: {
    top: 112,
    left: 72,
    width: 96,
    height: 44,
    borderRadius: 22,
  },
  highlightAbs: {
    top: 162,
    left: 78,
    width: 84,
    height: 92,
    borderRadius: 22,
  },
  highlightBack: {
    top: 108,
    left: 66,
    width: 108,
    height: 150,
    borderRadius: 28,
  },
  highlightArm: {
    top: 116,
    width: 28,
    height: 136,
    borderRadius: 18,
  },
  highlightArmLeft: {
    left: 50,
  },
  highlightArmRight: {
    right: 50,
  },
  highlightLegs: {
    top: 320,
    left: 82,
    width: 76,
    height: 168,
    borderRadius: 24,
  },
  zone: {
    position: 'absolute',
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingTop: 8,
    paddingBottom: 5,
    gap: 2,
    overflow: 'hidden',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  zoneNovice: {
    borderStyle: 'solid',
  },
  zoneWarrior: {
    borderRadius: 12,
  },
  zoneChampion: {
    borderRadius: 16,
  },
  zoneMaster: {
    borderRadius: 18,
  },
  zoneTitan: {
    borderRadius: 20,
  },
  zonePaperTint: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.96,
  },
  zoneFrame: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderWidth: 1,
  },
  zoneFrameNovice: {
    borderRadius: 10,
  },
  zoneFrameWarrior: {
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  zoneFrameChampion: {
    borderRadius: 14,
  },
  zoneFrameMaster: {
    borderRadius: 16,
  },
  zoneFrameTitan: {
    borderRadius: 18,
    borderWidth: 1.2,
  },
  zoneCrest: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.5,
  },
  zoneOrnamentNovice: {
    opacity: 0.7,
  },
  zoneOrnamentWarrior: {
    opacity: 0.85,
  },
  zoneOrnamentChampion: {
    opacity: 0.95,
  },
  zoneOrnamentMaster: {
    opacity: 1,
  },
  zoneOrnamentTitan: {
    opacity: 1,
    textShadowColor: 'rgba(255,255,255,0.18)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  zoneCorner: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderColor: 'rgba(122, 62, 31, 0.2)',
  },
  zoneCornerTopLeft: {
    top: 6,
    left: 6,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  zoneCornerTopRight: {
    top: 6,
    right: 6,
    borderTopWidth: 1,
    borderRightWidth: 1,
  },
  zoneCornerBottomLeft: {
    bottom: 6,
    left: 6,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  },
  zoneCornerBottomRight: {
    bottom: 6,
    right: 6,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  zoneRibbon: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    minWidth: 34,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  zoneRibbonText: {
    fontSize: 5.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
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
    gap: 3,
    marginBottom: 0,
    marginTop: 6,
  },
  zoneTrimIcon: {
    fontSize: 7,
    fontWeight: '700',
    minWidth: 8,
    textAlign: 'center',
  },
  zoneTrimLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  zoneRankCard: {
    width: '100%',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 3,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  zoneRankNovice: {
    borderRadius: 6,
  },
  zoneRankWarrior: {
    borderRadius: 8,
  },
  zoneRankChampion: {
    borderRadius: 10,
  },
  zoneRankMaster: {
    borderRadius: 12,
    borderWidth: 1.2,
  },
  zoneRankTitan: {
    borderRadius: 12,
    borderWidth: 1.3,
  },
  zoneFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 4,
  },
  zoneFooterLine: {
    flex: 1,
    height: 1,
  },
  zoneFooterIcon: {
    fontSize: 6,
    fontWeight: '800',
  },
  zoneRune: {
    fontSize: 8,
    fontWeight: '900',
  },
  zoneRankText: {
    color: '#F8FAFC',
    fontSize: 7,
    fontWeight: '800',
  },
  zoneMuscleGroup: {
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.35,
    textTransform: 'uppercase',
    textAlign: 'center',
    opacity: 0.95,
  },
  zoneLabel: {
    fontSize: 8,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.35,
    textShadowColor: 'rgba(248, 250, 252, 0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  zoneTitleNovice: {
    fontSize: 8,
  },
  zoneTitleWarrior: {
    letterSpacing: 0.3,
  },
  zoneTitleChampion: {
    letterSpacing: 0.45,
  },
  zoneTitleMaster: {
    fontSize: 8.5,
    letterSpacing: 0.55,
  },
  zoneTitleTitan: {
    fontSize: 8.5,
    letterSpacing: 0.65,
  },
});
