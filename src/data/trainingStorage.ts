import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateRankResult, getExerciseById, type ExerciseInput, type ExerciseCategory, type LoggedExerciseEntry, type RankLevel } from './rankRules';

const STORAGE_KEY = 'fitrank.trainingEntries.v1';

export type TrainingEntry = LoggedExerciseEntry & {
  id: string;
  createdAt: string;
  updatedAt: string;
  restSeconds?: number;
  restStartedAt?: string;
  restCompletedAt?: string;
};

export type TrainingEntryView = TrainingEntry & {
  exerciseName: string;
  category: ExerciseCategory;
  score: number;
  rank: RankLevel;
  oneRepMax: number;
  restSeconds: number;
};

export type HistoryFilter = 'latest' | 'best' | 'muscle-groups';

export type ExerciseRankSnapshot = {
  exerciseId: string;
  latestEntryId: string;
  bestEntryId: string;
  latestScore: number;
  bestScore: number;
  mixedScore: number;
  mixedRank: RankLevel;
  exerciseName: string;
};

function createEntryId() {
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function loadTrainingEntries() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return [] as TrainingEntry[];
  }

  try {
    const parsed = JSON.parse(raw) as TrainingEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as TrainingEntry[];
  }
}

async function saveTrainingEntries(entries: TrainingEntry[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export async function addTrainingEntry(
  entry: LoggedExerciseEntry & {
    restSeconds?: number;
    restStartedAt?: string;
    restCompletedAt?: string;
  },
) {
  const entries = await loadTrainingEntries();
  const timestamp = new Date().toISOString();
  const nextEntry: TrainingEntry = {
    ...entry,
    id: createEntryId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const nextEntries = [nextEntry, ...entries];
  await saveTrainingEntries(nextEntries);
  return nextEntry;
}

export async function updateTrainingEntry(entryId: string, patch: LoggedExerciseEntry) {
  const entries = await loadTrainingEntries();
  const nextEntries = entries.map((entry) =>
    entry.id === entryId
      ? {
          ...entry,
          ...patch,
          updatedAt: new Date().toISOString(),
        }
      : entry,
  );

  await saveTrainingEntries(nextEntries);
  return nextEntries;
}

export async function deleteTrainingEntry(entryId: string) {
  const entries = await loadTrainingEntries();
  const deletedEntry = entries.find((entry) => entry.id === entryId) ?? null;
  const nextEntries = entries.filter((entry) => entry.id !== entryId);

  await saveTrainingEntries(nextEntries);
  return { nextEntries, deletedEntry };
}

export async function restoreTrainingEntry(entry: TrainingEntry) {
  const entries = await loadTrainingEntries();
  const nextEntries = [entry, ...entries];
  await saveTrainingEntries(nextEntries);
  return nextEntries;
}

function getEntryResult(entry: LoggedExerciseEntry, profile: Pick<ExerciseInput, 'bodyWeight' | 'age' | 'gender'>) {
  return calculateRankResult({
    ...profile,
    exerciseId: entry.exerciseId,
    liftedWeight: entry.liftedWeight,
    reps: entry.reps,
  });
}

export function mapTrainingEntriesForView(
  entries: TrainingEntry[],
  profile: Pick<ExerciseInput, 'bodyWeight' | 'age' | 'gender'>,
) {
  return entries
    .map((entry) => {
      const exercise = getExerciseById(entry.exerciseId);
      const result = getEntryResult(entry, profile);

      if (!exercise) {
        return null;
      }

      return {
        ...entry,
        exerciseName: exercise.name,
        category: exercise.category,
        score: result.score,
        rank: result.rank,
        oneRepMax: result.oneRepMax,
        restSeconds: entry.restSeconds ?? 0,
      } satisfies TrainingEntryView;
    })
    .filter((entry): entry is TrainingEntryView => Boolean(entry));
}

export function getLatestEntries(entries: TrainingEntryView[]) {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getBestEntries(entries: TrainingEntryView[]) {
  return [...entries].sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));
}

export function groupEntriesByMuscle(entries: TrainingEntryView[]) {
  return entries.reduce<Record<ExerciseCategory, TrainingEntryView[]>>((groups, entry) => {
    const current = groups[entry.category] ?? [];
    groups[entry.category] = [...current, entry];
    return groups;
  }, {} as Record<ExerciseCategory, TrainingEntryView[]>);
}

export function getExerciseRankSnapshots(
  entries: TrainingEntry[],
  profile: Pick<ExerciseInput, 'bodyWeight' | 'age' | 'gender'>,
) {
  const grouped = entries.reduce<Record<string, TrainingEntry[]>>((acc, entry) => {
    const current = acc[entry.exerciseId] ?? [];
    acc[entry.exerciseId] = [...current, entry];
    return acc;
  }, {});

  return Object.values(grouped)
    .map((exerciseEntries) => {
      const latestEntry = [...exerciseEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      const bestEntry = [...exerciseEntries].sort((a, b) => {
        const scoreDiff = getEntryResult(b, profile).score - getEntryResult(a, profile).score;
        return scoreDiff || b.createdAt.localeCompare(a.createdAt);
      })[0];

      if (!latestEntry || !bestEntry) {
        return null;
      }

      const latestResult = getEntryResult(latestEntry, profile);
      const bestResult = getEntryResult(bestEntry, profile);
      const mixedScore = latestResult.score * 0.5 + bestResult.score * 0.5;
      const mixedRank = calculateRankResult({
        ...profile,
        exerciseId: latestEntry.exerciseId,
        liftedWeight: (latestEntry.liftedWeight + bestEntry.liftedWeight) / 2,
        reps: (latestEntry.reps + bestEntry.reps) / 2,
      }).rank;
      const exercise = getExerciseById(latestEntry.exerciseId);

      if (!exercise) {
        return null;
      }

      return {
        exerciseId: latestEntry.exerciseId,
        latestEntryId: latestEntry.id,
        bestEntryId: bestEntry.id,
        latestScore: latestResult.score,
        bestScore: bestResult.score,
        mixedScore,
        mixedRank,
        exerciseName: exercise.name,
      } satisfies ExerciseRankSnapshot;
    })
    .filter((entry): entry is ExerciseRankSnapshot => Boolean(entry));
}