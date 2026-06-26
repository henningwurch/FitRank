import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ExerciseCategory, MuscleGroupSummary } from '../data/rankRules';
import { colors } from '../theme/colors';

type MuscleBodyMapProps = {
  title: string;
  side: 'front' | 'back';
  summaries: MuscleGroupSummary[];
  activeCategory?: ExerciseCategory;
  onSelect: (category: ExerciseCategory) => void;
  getCategoryColor: (category: ExerciseCategory) => string;
};

const frontLayout: { category: ExerciseCategory; label: string; style: object }[] = [
  { category: 'shoulders', label: 'Schultern', style: { top: 26, left: 12, width: 72, height: 34 } },
  { category: 'chest', label: 'Brust', style: { top: 64, left: 22, width: 92, height: 48 } },
  { category: 'biceps', label: 'Bizeps', style: { top: 74, right: 8, width: 52, height: 44 } },
  { category: 'triceps', label: 'Trizeps', style: { top: 122, right: 8, width: 52, height: 44 } },
  { category: 'legs', label: 'Beine', style: { top: 202, left: 28, width: 82, height: 128 } },
];

const backLayout: { category: ExerciseCategory; label: string; style: object }[] = [
  { category: 'shoulders', label: 'Schultern', style: { top: 28, left: 12, width: 72, height: 34 } },
  { category: 'back', label: 'Rücken', style: { top: 66, left: 20, width: 96, height: 92 } },
  { category: 'biceps', label: 'Bizeps', style: { top: 78, right: 8, width: 52, height: 40 } },
  { category: 'triceps', label: 'Trizeps', style: { top: 122, right: 8, width: 52, height: 44 } },
  { category: 'legs', label: 'Beine', style: { top: 212, left: 28, width: 82, height: 124 } },
];

export function MuscleBodyMap({ title, side, summaries, activeCategory, onSelect, getCategoryColor }: MuscleBodyMapProps) {
  const layout = side === 'front' ? frontLayout : backLayout;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.bodyCard}>
        <View style={styles.head} />
        <View style={styles.torso} />
        <View style={[styles.arm, styles.armLeft]} />
        <View style={[styles.arm, styles.armRight]} />
        <View style={[styles.leg, styles.legLeft]} />
        <View style={[styles.leg, styles.legRight]} />

        {layout.map((item) => {
          const summary = summaries.find((entry) => entry.category === item.category);
          const active = activeCategory === item.category;

          return (
            <Pressable
              key={`${side}-${item.category}`}
              style={[
                styles.zone,
                item.style,
                { backgroundColor: getCategoryColor(item.category) },
                active ? styles.zoneActive : null,
              ]}
              onPress={() => onSelect(item.category)}
            >
              <Text style={styles.zoneLabel}>{item.label}</Text>
              <Text style={styles.zoneRank}>{summary?.rank ?? 'Unrated'}</Text>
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
    minWidth: 160,
    gap: 10,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  bodyCard: {
    position: 'relative',
    height: 360,
    borderRadius: 28,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 12,
  },
  head: {
    position: 'absolute',
    top: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E293B',
  },
  torso: {
    position: 'absolute',
    top: 56,
    width: 92,
    height: 150,
    borderRadius: 34,
    backgroundColor: '#16233D',
  },
  arm: {
    position: 'absolute',
    top: 82,
    width: 24,
    height: 132,
    borderRadius: 16,
    backgroundColor: '#16233D',
  },
  armLeft: {
    left: 24,
  },
  armRight: {
    right: 24,
  },
  leg: {
    position: 'absolute',
    top: 208,
    width: 30,
    height: 138,
    borderRadius: 18,
    backgroundColor: '#16233D',
  },
  legLeft: {
    left: 56,
  },
  legRight: {
    right: 56,
  },
  zone: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  zoneActive: {
    borderColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  zoneLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  zoneRank: {
    color: '#E2E8F0',
    fontSize: 10,
    marginTop: 2,
  },
});
