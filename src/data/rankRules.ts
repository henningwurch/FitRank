export type RankLevel = 'Novice' | 'Warrior' | 'Champion' | 'Master' | 'Titan';

export type GenderProfile = 'male' | 'female';

export type ExerciseCategory =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'abs'
  | 'legs'
  | 'biceps'
  | 'triceps';

export type ExerciseType = 'free-weight' | 'machine' | 'bodyweight';

export type AgeGroup = {
  key: string;
  label: string;
  min: number;
  max: number;
  multiplier: number;
};

export type ExerciseDefinition = {
  id: string;
  name: string;
  category: ExerciseCategory;
  type: ExerciseType;
  difficulty: number;
};

export type ExerciseInput = {
  exerciseId: string;
  liftedWeight: number;
  reps: number;
  bodyWeight: number;
  age: number;
  gender: GenderProfile;
};

export type RankResult = {
  score: number;
  rank: RankLevel;
  rankTier: 1 | 2 | 3;
  oneRepMax: number;
  normalizedLoad: number;
  ageGroup: AgeGroup;
  exercise?: ExerciseDefinition;
};

export type MuscleGroupSummary = {
  category: ExerciseCategory;
  label: string;
  rank: RankLevel | 'Unrated';
  rankTier: 1 | 2 | 3 | null;
  averageScore: number;
  completedExercises: number;
  minimumRequired: number;
};

export type RankVisual = {
  rank: RankLevel;
  title: string;
  subtitle: string;
  colors: [string, string];
  accent: string;
  description: string;
  emblem: string;
  frameStyle: 'iron' | 'emerald' | 'violet' | 'gold' | 'crimson';
};

export type MuscleGroupDetail = {
  title: string;
  description: string;
  front: boolean;
  back: boolean;
};

export type LoggedExerciseEntry = {
  exerciseId: string;
  liftedWeight: number;
  reps: number;
};

export function getRankFromScore(score: number, thresholds: RankThresholdProfile) {
  return rankOrder.find((level) => score >= thresholds[level]) ?? 'Novice';
}

export function toRomanTier(tier: 1 | 2 | 3) {
  return tier === 1 ? 'I' : tier === 2 ? 'II' : 'III';
}

export function getRankTier(score: number, thresholds: RankThresholdProfile, rank: RankLevel): 1 | 2 | 3 {
  const currentFloor = thresholds[rank];
  const higherRank = rankOrder[rankOrder.indexOf(rank) - 1];
  const currentCeiling = higherRank ? thresholds[higherRank] : currentFloor + Math.max(0.18, currentFloor * 0.22);
  const band = Math.max(0.0001, currentCeiling - currentFloor);
  const progress = Math.min(0.999, Math.max(0, (score - currentFloor) / band));

  if (progress >= 2 / 3) {
    return 3;
  }

  if (progress >= 1 / 3) {
    return 2;
  }

  return 1;
}

type RankThresholdProfile = Record<RankLevel, number>;

const rankOrder: RankLevel[] = ['Titan', 'Master', 'Champion', 'Warrior', 'Novice'];

const categoryLabels: Record<ExerciseCategory, string> = {
  chest: 'Brust',
  back: 'Rücken',
  shoulders: 'Schultern',
  abs: 'Bauch',
  legs: 'Beine',
  biceps: 'Bizeps',
  triceps: 'Trizeps',
};

const minimumExercisesPerCategory = 2;

const categoryBaseWeight: Record<ExerciseCategory, number> = {
  chest: 1,
  back: 1.03,
  shoulders: 0.96,
  abs: 0.92,
  legs: 1.06,
  biceps: 0.91,
  triceps: 0.93,
};

export const ageGroups: AgeGroup[] = [
  { key: '13-15', label: '13–15', min: 13, max: 15, multiplier: 0.82 },
  { key: '16-17', label: '16–17', min: 16, max: 17, multiplier: 0.9 },
  { key: '18-19', label: '18–19', min: 18, max: 19, multiplier: 0.96 },
  { key: '20-24', label: '20–24', min: 20, max: 24, multiplier: 1 },
  { key: '25-29', label: '25–29', min: 25, max: 29, multiplier: 1 },
  { key: '30-34', label: '30–34', min: 30, max: 34, multiplier: 0.99 },
  { key: '35-39', label: '35–39', min: 35, max: 39, multiplier: 0.97 },
  { key: '40-44', label: '40–44', min: 40, max: 44, multiplier: 0.94 },
  { key: '45-49', label: '45–49', min: 45, max: 49, multiplier: 0.91 },
  { key: '50-54', label: '50–54', min: 50, max: 54, multiplier: 0.88 },
  { key: '55-59', label: '55–59', min: 55, max: 59, multiplier: 0.84 },
  { key: '60-64', label: '60–64', min: 60, max: 64, multiplier: 0.8 },
  { key: '65-69', label: '65–69', min: 65, max: 69, multiplier: 0.75 },
  { key: '70+', label: '70+', min: 70, max: 120, multiplier: 0.7 },
];

const thresholdsByType: Record<ExerciseType, Record<GenderProfile, RankThresholdProfile>> = {
  'free-weight': {
    male: {
      Novice: 0,
      Warrior: 0.98,
      Champion: 1.28,
      Master: 1.62,
      Titan: 2.02,
    },
    female: {
      Novice: 0,
      Warrior: 0.76,
      Champion: 1.02,
      Master: 1.3,
      Titan: 1.62,
    },
  },
  machine: {
    male: {
      Novice: 0,
      Warrior: 1.08,
      Champion: 1.36,
      Master: 1.72,
      Titan: 2.12,
    },
    female: {
      Novice: 0,
      Warrior: 0.86,
      Champion: 1.12,
      Master: 1.42,
      Titan: 1.74,
    },
  },
  bodyweight: {
    male: {
      Novice: 0,
      Warrior: 0.82,
      Champion: 1.08,
      Master: 1.36,
      Titan: 1.66,
    },
    female: {
      Novice: 0,
      Warrior: 0.64,
      Champion: 0.88,
      Master: 1.12,
      Titan: 1.36,
    },
  },
};

export const rankVisuals: Record<RankLevel, RankVisual> = {
  Novice: {
    rank: 'Novice',
    title: 'Noch ein langer Weg',
    subtitle: 'Das Abenteuer hat gerade erst begonnen',
    colors: ['#334155', '#64748B'],
    accent: '#CBD5E1',
    description: 'Dein Fundament entsteht erst. Mit Geduld, Technik und Routine wird aus dem Anfang bald echte Stärke.',
    emblem: '◈',
    frameStyle: 'iron',
  },
  Warrior: {
    rank: 'Warrior',
    title: 'Gefährliches Monster',
    subtitle: 'Mehr als nur ein einfacher Gegner',
    colors: ['#0F766E', '#14B8A6'],
    accent: '#99F6E4',
    description: 'Hier beginnt echte Gefahr. Deine Kraft ist spürbar und reicht bereits weit über den gewöhnlichen Einstieg hinaus.',
    emblem: '✦',
    frameStyle: 'emerald',
  },
  Champion: {
    rank: 'Champion',
    title: 'Boss der Arena',
    subtitle: 'Nur wenige können hier mithalten',
    colors: ['#7C3AED', '#A855F7'],
    accent: '#E9D5FF',
    description: 'Diese Muskelgruppe ist kein Zufall mehr. Du dominierst und hebst dich klar von der Masse ab.',
    emblem: '❖',
    frameStyle: 'violet',
  },
  Master: {
    rank: 'Master',
    title: 'Raid-Endgegner',
    subtitle: 'Massiv, selten und kaum zu stoppen',
    colors: ['#CA8A04', '#F59E0B'],
    accent: '#FEF3C7',
    description: 'Technik, Kraft und Erfahrung greifen perfekt ineinander. Dieser Rang wirkt wie ein echter Endgame-Gegner.',
    emblem: '✹',
    frameStyle: 'gold',
  },
  Titan: {
    rank: 'Titan',
    title: 'Legende des Endgames',
    subtitle: 'Ein Rang wie aus einer anderen Welt',
    colors: ['#991B1B', '#EF4444'],
    accent: '#FECACA',
    description: 'Fast unerreichbar. Diese Muskelgruppe hat die Stufe überschritten, an der normale Gegner überhaupt noch relevant sind.',
    emblem: '✪',
    frameStyle: 'crimson',
  },
};

export const muscleGroupDetails: Record<ExerciseCategory, MuscleGroupDetail> = {
  chest: {
    title: 'Brustkern',
    description: 'Steht für Druckkraft, Stabilität und Präsenz im Oberkörper.',
    front: true,
    back: false,
  },
  back: {
    title: 'Rückenpanzer',
    description: 'Zeigt Zugkraft, Haltung und die Basis für viele starke Grundübungen.',
    front: false,
    back: true,
  },
  shoulders: {
    title: 'Schulterkrone',
    description: 'Wichtig für Druckbewegungen, Stabilität und eine athletische Silhouette.',
    front: true,
    back: true,
  },
  abs: {
    title: 'Bauchmitte',
    description: 'Steht für Rumpfspannung, Kontrolle und Stabilität in fast jeder Bewegung.',
    front: true,
    back: false,
  },
  legs: {
    title: 'Titanenbeine',
    description: 'Die Grundlage für Kraft, Explosivität und Gesamtleistung im Training.',
    front: true,
    back: true,
  },
  biceps: {
    title: 'Bizeps-Fokus',
    description: 'Steht für Zugkraft, Beugeleistung und sichtbare Armspannung.',
    front: true,
    back: false,
  },
  triceps: {
    title: 'Trizeps-Fokus',
    description: 'Zeigt Druckkraft, Armstreckung und Stabilität bei Push-Bewegungen.',
    front: true,
    back: true,
  },
};

export const exercises: ExerciseDefinition[] = [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press', category: 'chest', type: 'free-weight', difficulty: 1.08 },
  { id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', category: 'chest', type: 'free-weight', difficulty: 1.04 },
  { id: 'chest-fly-machine', name: 'Chest Fly Machine', category: 'chest', type: 'machine', difficulty: 0.96 },
  { id: 'cable-crossover', name: 'Cable Crossover', category: 'chest', type: 'machine', difficulty: 0.94 },
  { id: 'weighted-dips', name: 'Weighted Dips', category: 'chest', type: 'bodyweight', difficulty: 1.12 },
  { id: 'lat-pulldown', name: 'Lat Pulldown', category: 'back', type: 'machine', difficulty: 0.98 },
  { id: 'barbell-row', name: 'Barbell Row', category: 'back', type: 'free-weight', difficulty: 1.06 },
  { id: 'seated-cable-row', name: 'Seated Cable Row', category: 'back', type: 'machine', difficulty: 0.95 },
  { id: 'pull-up', name: 'Pull-Up', category: 'back', type: 'bodyweight', difficulty: 1.15 },
  { id: 'deadlift', name: 'Deadlift', category: 'back', type: 'free-weight', difficulty: 1.18 },
  { id: 'overhead-press', name: 'Overhead Press', category: 'shoulders', type: 'free-weight', difficulty: 1.07 },
  { id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', category: 'shoulders', type: 'free-weight', difficulty: 1.02 },
  { id: 'lateral-raise-machine', name: 'Lateral Raise Machine', category: 'shoulders', type: 'machine', difficulty: 0.9 },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly', category: 'shoulders', type: 'machine', difficulty: 0.91 },
  { id: 'upright-row', name: 'Upright Row', category: 'shoulders', type: 'free-weight', difficulty: 0.97 },
  { id: 'cable-crunch', name: 'Cable Crunch', category: 'abs', type: 'machine', difficulty: 0.9 },
  { id: 'weighted-sit-up', name: 'Weighted Sit-Up', category: 'abs', type: 'bodyweight', difficulty: 0.96 },
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', category: 'abs', type: 'bodyweight', difficulty: 1.02 },
  { id: 'ab-wheel-rollout', name: 'Ab Wheel Rollout', category: 'abs', type: 'bodyweight', difficulty: 1.05 },
  { id: 'back-squat', name: 'Back Squat', category: 'legs', type: 'free-weight', difficulty: 1.15 },
  { id: 'front-squat', name: 'Front Squat', category: 'legs', type: 'free-weight', difficulty: 1.12 },
  { id: 'leg-press', name: 'Leg Press', category: 'legs', type: 'machine', difficulty: 0.93 },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', category: 'legs', type: 'free-weight', difficulty: 1.08 },
  { id: 'leg-extension', name: 'Leg Extension', category: 'legs', type: 'machine', difficulty: 0.88 },
  { id: 'leg-curl', name: 'Leg Curl', category: 'legs', type: 'machine', difficulty: 0.9 },
  { id: 'walking-lunge', name: 'Walking Lunge', category: 'legs', type: 'free-weight', difficulty: 1.03 },
  { id: 'barbell-curl', name: 'Barbell Curl', category: 'biceps', type: 'free-weight', difficulty: 0.95 },
  { id: 'dumbbell-curl', name: 'Dumbbell Curl', category: 'biceps', type: 'free-weight', difficulty: 0.93 },
  { id: 'preacher-curl-machine', name: 'Preacher Curl Machine', category: 'biceps', type: 'machine', difficulty: 0.9 },
  { id: 'triceps-pushdown', name: 'Triceps Pushdown', category: 'triceps', type: 'machine', difficulty: 0.92 },
  { id: 'skull-crusher', name: 'Skull Crusher', category: 'triceps', type: 'free-weight', difficulty: 0.98 },
  { id: 'cable-overhead-extension', name: 'Cable Overhead Extension', category: 'triceps', type: 'machine', difficulty: 0.9 },
];

export const exerciseOptions = exercises.map((exercise) => ({
  label: exercise.name,
  value: exercise.id,
  category: exercise.category,
}));

export function getExerciseById(exerciseId: string) {
  return exercises.find((exercise) => exercise.id === exerciseId);
}

export function getAgeGroup(age: number): AgeGroup {
  return ageGroups.find((group) => age >= group.min && age <= group.max) ?? ageGroups[3];
}

function calculateEstimatedOneRepMax(liftedWeight: number, reps: number) {
  if (liftedWeight <= 0 || reps <= 0) {
    return 0;
  }

  const repFactor = 1 + Math.max(reps - 1, 0) * 0.0333;
  return liftedWeight * repFactor;
}

function calculateNormalizedLoad(exercise: ExerciseDefinition, oneRepMax: number, bodyWeight: number, reps: number) {
  if (bodyWeight <= 0) {
    return 0;
  }

  const repQualityFactor = 1 + Math.min(reps, 15) * 0.008;
  const bodyweightFactor = exercise.type === 'bodyweight' ? 1 : oneRepMax / bodyWeight;
  const machineAdjustment = exercise.type === 'machine' ? 0.92 : 1;
  const bodyweightAdjustment = exercise.type === 'bodyweight' ? (oneRepMax + bodyWeight * 0.82) / bodyWeight : 1;

  return bodyweightFactor * repQualityFactor * machineAdjustment * bodyweightAdjustment * exercise.difficulty;
}

export function calculateRankResult(input: ExerciseInput): RankResult {
  const exercise = getExerciseById(input.exerciseId);
  const ageGroup = getAgeGroup(input.age);

  if (!exercise) {
    return {
      score: 0,
      rank: 'Novice',
      rankTier: 1,
      oneRepMax: 0,
      normalizedLoad: 0,
      ageGroup,
    };
  }

  const oneRepMax = calculateEstimatedOneRepMax(input.liftedWeight, input.reps);
  const normalizedLoad = calculateNormalizedLoad(exercise, oneRepMax, input.bodyWeight, input.reps);
  const score = normalizedLoad / ageGroup.multiplier;
  const thresholds = thresholdsByType[exercise.type][input.gender];
  const rank = rankOrder.find((level) => score >= thresholds[level]) ?? 'Novice';
  const rankTier = getRankTier(score, thresholds, rank);

  return {
    score,
    rank,
    rankTier,
    oneRepMax,
    normalizedLoad,
    ageGroup,
    exercise,
  };
}

function getExerciseImportance(exercise: ExerciseDefinition) {
  const byCategory: Record<ExerciseCategory, Record<string, number>> = {
    chest: {
      'barbell-bench-press': 1.18,
      'incline-dumbbell-press': 1.08,
      'weighted-dips': 1.12,
    },
    back: {
      deadlift: 1.22,
      'barbell-row': 1.1,
      'pull-up': 1.12,
    },
    shoulders: {
      'overhead-press': 1.16,
      'dumbbell-shoulder-press': 1.06,
    },
    legs: {
      'back-squat': 1.2,
      'front-squat': 1.12,
      'romanian-deadlift': 1.08,
      'leg-press': 1.02,
    },
    biceps: {
      'barbell-curl': 1.04,
      'dumbbell-curl': 1.02,
      'preacher-curl-machine': 1.01,
    },
    triceps: {
      'skull-crusher': 1.04,
      'triceps-pushdown': 1.03,
      'cable-overhead-extension': 1.01,
    },
    abs: {
      crunch: 1.02,
      'hanging-leg-raise': 1.08,
      plank: 1.04,
    },
  };

  return byCategory[exercise.category][exercise.id] ?? 1;
}

function getRankFromThresholds(score: number, thresholds: RankThresholdProfile) {
  return getRankFromScore(score, thresholds);
}

export function getThresholdsForExerciseType(type: ExerciseType, gender: GenderProfile) {
  return thresholdsByType[type][gender];
}

export function calculateMuscleGroupSummaries(
  entries: LoggedExerciseEntry[],
  profile: Pick<ExerciseInput, 'bodyWeight' | 'age' | 'gender'>,
) {
  const grouped = new Map<ExerciseCategory, number[]>();

  entries.forEach((entry) => {
    const result = calculateRankResult({
      ...profile,
      exerciseId: entry.exerciseId,
      liftedWeight: entry.liftedWeight,
      reps: entry.reps,
    });

    if (!result.exercise) {
      return;
    }

    const importance = getExerciseImportance(result.exercise);
    const weightedScore = result.score * importance * categoryBaseWeight[result.exercise.category];
    const current = grouped.get(result.exercise.category) ?? [];
    grouped.set(result.exercise.category, [...current, weightedScore]);
  });

  return (Object.keys(categoryLabels) as ExerciseCategory[]).map((category) => {
    const scores = grouped.get(category) ?? [];
    const completedExercises = scores.length;

    if (completedExercises < minimumExercisesPerCategory) {
      return {
        category,
        label: categoryLabels[category],
        rank: 'Unrated' as const,
        rankTier: null,
        averageScore: 0,
        completedExercises,
        minimumRequired: minimumExercisesPerCategory,
      };
    }

    const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const thresholds = thresholdsByType['free-weight'][profile.gender];

    const rank = getRankFromThresholds(averageScore, thresholds);

    return {
      category,
      label: categoryLabels[category],
      rank,
      rankTier: getRankTier(averageScore, thresholds, rank),
      averageScore,
      completedExercises,
      minimumRequired: minimumExercisesPerCategory,
    };
  });
}

export const demoLoggedEntries: LoggedExerciseEntry[] = [
  { exerciseId: 'barbell-bench-press', liftedWeight: 82.5, reps: 8 },
  { exerciseId: 'incline-dumbbell-press', liftedWeight: 34, reps: 10 },
  { exerciseId: 'barbell-row', liftedWeight: 85, reps: 8 },
  { exerciseId: 'lat-pulldown', liftedWeight: 75, reps: 10 },
  { exerciseId: 'overhead-press', liftedWeight: 50, reps: 6 },
  { exerciseId: 'rear-delt-fly', liftedWeight: 55, reps: 12 },
  { exerciseId: 'back-squat', liftedWeight: 120, reps: 5 },
  { exerciseId: 'leg-press', liftedWeight: 220, reps: 10 },
  { exerciseId: 'barbell-curl', liftedWeight: 40, reps: 10 },
  { exerciseId: 'triceps-pushdown', liftedWeight: 45, reps: 12 },
];
