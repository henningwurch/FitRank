import { getExerciseById, getRankPalette, type ExerciseCategory, type GenderProfile, type MuscleGroupSummary, type RankLevel } from './rankRules';
import type { TrainingEntryView } from './trainingStorage';

export type CoachMessage = {
  id: string;
  role: 'coach' | 'user';
  text: string;
  quickReplies?: string[];
};

export type CoachContext = {
  rank: RankLevel;
  rankTier: 1 | 2 | 3;
  age: number;
  gender: GenderProfile;
  selectedCategory: ExerciseCategory;
  selectedExerciseName: string;
  muscleGroupSummaries: MuscleGroupSummary[];
  historyEntries: TrainingEntryView[];
};

const quickReplyCatalog = {
  progress: 'Wie verbessere ich meinen Rang?',
  weakPoint: 'Welche Muskelgruppe ist aktuell am schwächsten?',
  nextWorkout: 'Was soll ich als Nächstes trainieren?',
  explain: 'Erkläre mir meinen aktuellen Rang.',
} as const;

function createCoachMessage(text: string, quickReplies?: string[]): CoachMessage {
  return {
    id: `coach-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: 'coach',
    text,
    quickReplies,
  };
}

export function createUserMessage(text: string): CoachMessage {
  return {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: 'user',
    text,
  };
}

export function getInitialCoachMessages(context: CoachContext): CoachMessage[] {
  const palette = getRankPalette(context.rank);

  return [
    createCoachMessage(
      `Coach online. Dein aktueller Gesamtstatus ist ${context.rank} ${toTierLabel(context.rankTier)}. ${palette.title} – ${palette.subtitle}.`,
      [quickReplyCatalog.explain, quickReplyCatalog.progress, quickReplyCatalog.nextWorkout],
    ),
    createCoachMessage(
      `Aktuell ausgewählt: ${context.selectedExerciseName} in ${getCategoryTitle(context.selectedCategory)}. Ich kann dir jetzt direkt Trainingsfokus, Schwachstellen und nächste Schritte nennen.`,
      [quickReplyCatalog.weakPoint, quickReplyCatalog.nextWorkout],
    ),
  ];
}

export function getCoachReply(input: string, context: CoachContext): CoachMessage {
  const normalized = input.trim().toLowerCase();

  if (normalized.includes('schwäch') || normalized.includes('weak') || normalized.includes('muskelgruppe')) {
    const weakest = [...context.muscleGroupSummaries].sort((a, b) => a.averageScore - b.averageScore)[0];

    if (!weakest) {
      return createCoachMessage('Noch zu wenig Daten. Speichere ein paar Sätze, dann kann ich klare Schwachstellen nennen.', [quickReplyCatalog.nextWorkout]);
    }

    return createCoachMessage(
      `${weakest.label} ist aktuell dein größter Engpass. Status: ${weakest.rank}. Plane dort 2 saubere Übungen mit kontrollierter Progression und halte die Technik stabil.`,
      [quickReplyCatalog.progress, quickReplyCatalog.nextWorkout],
    );
  }

  if (normalized.includes('nächst') || normalized.includes('workout') || normalized.includes('trainieren')) {
    const latestEntry = context.historyEntries[0];
    const selectedCategorySummary = context.muscleGroupSummaries.find((item) => item.category === context.selectedCategory);
    const focus = selectedCategorySummary?.label ?? getCategoryTitle(context.selectedCategory);
    const lastExercise = latestEntry ? getExerciseById(latestEntry.exerciseId)?.name ?? latestEntry.exerciseName : context.selectedExerciseName;

    return createCoachMessage(
      `Nächste Session: starte mit ${lastExercise}, danach 1 Hauptübung und 1 Ergänzungsübung für ${focus}. Ziel: eine kleine Steigerung bei Gewicht oder Wiederholungen ohne Formverlust.`,
      [quickReplyCatalog.progress, quickReplyCatalog.explain],
    );
  }

  if (normalized.includes('erklär') || normalized.includes('rang') || normalized.includes('score')) {
    const selectedSummary = context.muscleGroupSummaries.find((item) => item.category === context.selectedCategory);
    const summaryText = selectedSummary
      ? `${selectedSummary.label} steht aktuell bei ${selectedSummary.rank}${selectedSummary.rankTier ? ` ${toTierLabel(selectedSummary.rankTier)}` : ''}.`
      : 'Für die gewählte Muskelgruppe fehlen noch Daten.';

    return createCoachMessage(
      `Dein Rang ${context.rank} ${toTierLabel(context.rankTier)} entsteht aus Last, Wiederholungen, Körpergewicht, Alter, Geschlecht und Übungstyp. ${summaryText}`,
      [quickReplyCatalog.progress, quickReplyCatalog.weakPoint],
    );
  }

  if (normalized.includes('verbesser') || normalized.includes('progress')) {
    return createCoachMessage(
      'Für einen schnelleren Aufstieg: 1) Hauptübung konstant tracken, 2) kleine Progression pro Woche, 3) Satzpause sauber nutzen, 4) schwächste Muskelgruppe gezielt nachziehen.',
      [quickReplyCatalog.nextWorkout, quickReplyCatalog.weakPoint],
    );
  }

  return createCoachMessage(
    'Ich kann dir aktuell bei Rang-Erklärung, nächstem Workout, Progression und Schwachstellen helfen. Wähle eine Frage oder schreibe kurz dein Ziel.',
    [quickReplyCatalog.explain, quickReplyCatalog.progress, quickReplyCatalog.nextWorkout],
  );
}

function getCategoryTitle(category: ExerciseCategory) {
  const titles: Record<ExerciseCategory, string> = {
    chest: 'Brust',
    back: 'Rücken',
    shoulders: 'Schultern',
    abs: 'Bauch',
    legs: 'Beine',
    biceps: 'Bizeps',
    triceps: 'Trizeps',
  };

  return titles[category];
}

function toTierLabel(tier: 1 | 2 | 3) {
  return tier === 1 ? 'I' : tier === 2 ? 'II' : 'III';
}
