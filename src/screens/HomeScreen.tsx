import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  TextInput,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { InputField } from '../components/InputField';
import { MuscleBodyMap } from '../components/MuscleBodyMap';
import { StatCard } from '../components/StatCard';
import { calculateMuscleGroupSummaries, calculateRankResult, demoLoggedEntries, exerciseOptions, GenderProfile, getExerciseById, muscleGroupDetails, rankVisuals, toRomanTier, type ExerciseCategory } from '../data/rankRules';
import {
  addTrainingEntry,
  deleteTrainingEntry,
  getBestEntries,
  getExerciseRankSnapshots,
  getLatestEntries,
  groupEntriesByMuscle,
  loadTrainingEntries,
  mapTrainingEntriesForView,
  restoreTrainingEntry,
  updateTrainingEntry,
  type HistoryFilter,
  type TrainingEntry,
} from '../data/trainingStorage';
import { colors } from '../theme/colors';
import { formatDecimal, formatDuration } from '../utils/format';

const fallbackRankColor = '#334155';

function getRankPalette(rank: string) {
  if (rank === 'Unrated') {
    return {
      background: '#1E293B',
      accent: '#94A3B8',
      title: 'Unrated',
      subtitle: 'Noch zu wenig Daten',
      description: 'Trage mindestens zwei Übungen für diese Muskelgruppe ein, damit ein Rang berechnet werden kann.',
    };
  }

  const visual = rankVisuals[rank as keyof typeof rankVisuals];

  return {
    background: visual?.colors[0] ?? fallbackRankColor,
    accent: visual?.accent ?? '#E2E8F0',
    title: visual?.title ?? rank,
    subtitle: visual?.subtitle ?? '',
    description: visual?.description ?? '',
    emblem: visual?.emblem ?? '✦',
    frameStyle: visual?.frameStyle ?? 'iron',
  };
}

function getRankAura(rank: string) {
  switch (rank) {
    case 'Titan':
      return { glow: 'rgba(239, 68, 68, 0.35)', edge: '#FCA5A5', rune: '✦' };
    case 'Master':
      return { glow: 'rgba(245, 158, 11, 0.32)', edge: '#FCD34D', rune: '✧' };
    case 'Champion':
      return { glow: 'rgba(168, 85, 247, 0.3)', edge: '#D8B4FE', rune: '❖' };
    case 'Warrior':
      return { glow: 'rgba(20, 184, 166, 0.28)', edge: '#99F6E4', rune: '✪' };
    default:
      return { glow: 'rgba(148, 163, 184, 0.22)', edge: '#CBD5E1', rune: '✦' };
  }
}

export function HomeScreen() {
  const [age, setAge] = useState('18');
  const [height, setHeight] = useState('180');
  const [bodyWeight, setBodyWeight] = useState('80');
  const [gender, setGender] = useState<GenderProfile>('male');
  const [exerciseId, setExerciseId] = useState('barbell-bench-press');
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exerciseScrollProgress, setExerciseScrollProgress] = useState(0);
  const [liftedWeight, setLiftedWeight] = useState('80');
  const [reps, setReps] = useState('8');
  const [restSecondsInput, setRestSecondsInput] = useState('90');
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory>('chest');
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [trainingEntries, setTrainingEntries] = useState<TrainingEntry[]>([]);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('latest');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState('');
  const [editReps, setEditReps] = useState('');
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isStartingTimer, setIsStartingTimer] = useState(false);
  const [pendingDeleteEntryId, setPendingDeleteEntryId] = useState<string | null>(null);
  const [pendingSaveEditId, setPendingSaveEditId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'info'>('success');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'age' | 'height' | 'bodyWeight' | 'exerciseId' | 'liftedWeight' | 'reps' | 'restSecondsInput', string>>>({});
  const [restTimerStartedAt, setRestTimerStartedAt] = useState<number | null>(null);
  const [elapsedRestSeconds, setElapsedRestSeconds] = useState(0);

  React.useEffect(() => {
    loadTrainingEntries().then(setTrainingEntries).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!restTimerStartedAt) {
      setElapsedRestSeconds(0);
      return;
    }

    const updateElapsed = () => {
      setElapsedRestSeconds(Math.max(0, Math.floor((Date.now() - restTimerStartedAt) / 1000)));
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);
  }, [restTimerStartedAt]);

  const result = useMemo(() => {
    const numericAge = Number(age);
    const numericBodyWeight = Number(bodyWeight);
    const numericLiftedWeight = Number(liftedWeight);
    const numericReps = Number(reps);

    return calculateRankResult({
      exerciseId,
      bodyWeight: numericBodyWeight,
      liftedWeight: numericLiftedWeight,
      reps: numericReps,
      age: numericAge,
      gender,
    });
  }, [age, bodyWeight, exerciseId, gender, liftedWeight, reps]);

  const selectedExercise = getExerciseById(exerciseId);
  const categoryOptions = useMemo(
    () => [
      { label: 'Brust', value: 'chest' as ExerciseCategory },
      { label: 'Rücken', value: 'back' as ExerciseCategory },
      { label: 'Schultern', value: 'shoulders' as ExerciseCategory },
      { label: 'Bauch', value: 'abs' as ExerciseCategory },
      { label: 'Beine', value: 'legs' as ExerciseCategory },
      { label: 'Bizeps', value: 'biceps' as ExerciseCategory },
      { label: 'Trizeps', value: 'triceps' as ExerciseCategory },
    ],
    [],
  );
  const categoryExerciseOptions = useMemo(
    () => exerciseOptions.filter((item) => item.category === selectedCategory),
    [selectedCategory],
  );
  const exercisePreview = categoryExerciseOptions.slice(0, 6).map((item) => item.label).join(' • ');
  const filteredExerciseOptions = useMemo(() => {
    const normalizedQuery = exerciseSearch.trim().toLowerCase();

    if (!normalizedQuery) {
      return categoryExerciseOptions;
    }

    return categoryExerciseOptions.filter((item) => {
      const exercise = getExerciseById(item.value);
      const haystack = [item.label, item.category, exercise?.type].filter(Boolean).join(' ').toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [categoryExerciseOptions, exerciseSearch]);
  const muscleGroupSummaries = useMemo(
    () =>
      calculateMuscleGroupSummaries(trainingEntries.length > 0 ? trainingEntries : demoLoggedEntries, {
        age: Number(age),
        bodyWeight: Number(bodyWeight),
        gender,
      }),
    [age, bodyWeight, gender, trainingEntries],
  );
  const historyProfile = useMemo(
    () => ({
      age: Number(age),
      bodyWeight: Number(bodyWeight),
      gender,
    }),
    [age, bodyWeight, gender],
  );
  const historyEntries = useMemo(() => mapTrainingEntriesForView(trainingEntries, historyProfile), [historyProfile, trainingEntries]);
  const latestEntries = useMemo(() => getLatestEntries(historyEntries), [historyEntries]);
  const bestEntries = useMemo(() => getBestEntries(historyEntries), [historyEntries]);
  const groupedEntries = useMemo(() => groupEntriesByMuscle(historyEntries), [historyEntries]);
  const rankSnapshots = useMemo(() => getExerciseRankSnapshots(trainingEntries, historyProfile), [historyProfile, trainingEntries]);
  const activeSnapshot = rankSnapshots.find((entry) => entry.exerciseId === exerciseId);
  const selectedSummary = muscleGroupSummaries.find((summary) => summary.category === selectedCategory) ?? muscleGroupSummaries[0];
  const selectedDetail = muscleGroupDetails[selectedCategory] ?? muscleGroupDetails[selectedSummary?.category ?? 'chest'];
  const selectedPalette = getRankPalette(selectedSummary?.rank ?? 'Unrated');
  const currentRankAura = getRankAura(result.rank);
  const selectedRankAura = getRankAura(selectedSummary?.rank ?? 'Unrated');
  const selectedExerciseIndex = Math.max(
    filteredExerciseOptions.findIndex((item) => item.value === exerciseId),
    0,
  );

  useEffect(() => {
    const nextExercise = categoryExerciseOptions[0];

    if (!nextExercise) {
      setExerciseId('');
      setExerciseSearch('');
      setExerciseScrollProgress(0);
      return;
    }

    const exerciseStillExists = categoryExerciseOptions.some((item) => item.value === exerciseId);

    if (!exerciseStillExists) {
      setExerciseId(nextExercise.value);
      setExerciseSearch(nextExercise.label);
      setExerciseScrollProgress(0);
    }
  }, [categoryExerciseOptions, exerciseId]);

  useEffect(() => {
    if (filteredExerciseOptions.length <= 1) {
      setExerciseScrollProgress(0);
      return;
    }

    const currentIndex = filteredExerciseOptions.findIndex((item) => item.value === exerciseId);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    setExerciseScrollProgress(safeIndex / (filteredExerciseOptions.length - 1));
  }, [exerciseId, filteredExerciseOptions]);

  const handleExerciseScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const maxScroll = Math.max(contentSize.width - layoutMeasurement.width, 1);
    const progress = Math.min(Math.max(contentOffset.x / maxScroll, 0), 1);

    setExerciseScrollProgress(progress);
  };

  const handleExerciseStep = (direction: 'previous' | 'next') => {
    if (filteredExerciseOptions.length === 0) {
      return;
    }

    const nextIndex = direction === 'next'
      ? Math.min(selectedExerciseIndex + 1, filteredExerciseOptions.length - 1)
      : Math.max(selectedExerciseIndex - 1, 0);

    const nextExercise = filteredExerciseOptions[nextIndex];

    if (!nextExercise) {
      return;
    }

    if (nextExercise.value === exerciseId) {
      return;
    }

    setExerciseId(nextExercise.value);
    setExerciseSearch('');
  };

  const handleSelectCategory = (category: ExerciseCategory) => {
    setSelectedCategory(category);
    setExerciseSearch('');
    clearFieldError('exerciseId');
  };

  const handleSelectExercise = (nextExerciseId: string) => {
    setExerciseId(nextExerciseId);
    setExerciseSearch('');
    clearFieldError('exerciseId');
  };

  const openCategoryDetail = (category: ExerciseCategory) => {
    setSelectedCategory(category);
    setIsDetailVisible(true);
  };

  const getCategoryColor = (category: ExerciseCategory) => {
    const summary = muscleGroupSummaries.find((entry) => entry.category === category);
    return getRankPalette(summary?.rank ?? 'Unrated').background;
  };

  const plannedRestSeconds = Number(restSecondsInput) || 0;
  const restTimerActive = restTimerStartedAt !== null;
  const remainingRestSeconds = Math.max(plannedRestSeconds - elapsedRestSeconds, 0);

  const showFeedback = (message: string, tone: 'success' | 'info' = 'success') => {
    setFeedbackTone(tone);
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  const clearFieldError = (field: 'age' | 'height' | 'bodyWeight' | 'exerciseId' | 'liftedWeight' | 'reps' | 'restSecondsInput') => {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateProfileInputs = () => {
    const nextErrors: Partial<Record<'age' | 'height' | 'bodyWeight' | 'exerciseId' | 'liftedWeight' | 'reps' | 'restSecondsInput', string>> = {};

    if (!Number.isFinite(Number(age)) || Number(age) < 12 || Number(age) > 100) {
      nextErrors.age = 'Bitte ein Alter zwischen 12 und 100 angeben.';
    }

    if (!Number.isFinite(Number(height)) || Number(height) < 120 || Number(height) > 240) {
      nextErrors.height = 'Bitte eine Größe zwischen 120 und 240 cm angeben.';
    }

    if (!Number.isFinite(Number(bodyWeight)) || Number(bodyWeight) < 30 || Number(bodyWeight) > 350) {
      nextErrors.bodyWeight = 'Bitte ein Körpergewicht zwischen 30 und 350 kg angeben.';
    }

    if (!Number.isFinite(Number(restSecondsInput)) || Number(restSecondsInput) < 0 || Number(restSecondsInput) > 3600) {
      nextErrors.restSecondsInput = 'Bitte eine Pause zwischen 0 und 3600 Sekunden angeben.';
    }

    setFieldErrors((current) => ({ ...current, ...nextErrors }));

    return Object.keys(nextErrors).length === 0;
  };

  const validateEntryInput = (weightValue: string, repsValue: string) => {
    const numericWeight = Number(weightValue);
    const numericReps = Number(repsValue);
    const nextErrors: Partial<Record<'age' | 'height' | 'bodyWeight' | 'exerciseId' | 'liftedWeight' | 'reps' | 'restSecondsInput', string>> = {};

    const profileValid = validateProfileInputs();

    if (!exerciseId) {
      nextErrors.exerciseId = 'Bitte zuerst eine Übung auswählen.';
    }

    if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
      nextErrors.liftedWeight = 'Bitte ein Gewicht größer als 0 eingeben.';
    }

    if (!Number.isFinite(numericReps) || numericReps <= 0) {
      nextErrors.reps = 'Bitte Wiederholungen größer als 0 eingeben.';
    }

    if (Object.keys(nextErrors).length > 0 || !profileValid) {
      setFieldErrors((current) => ({ ...current, ...nextErrors }));
      Alert.alert('Eingaben prüfen', 'Bitte korrigiere die markierten Felder.');
      return null;
    }

    return { numericWeight, numericReps };
  };

  const handleCalculateRank = async () => {
    const validated = validateEntryInput(liftedWeight, reps);

    if (!validated || isCalculating) {
      return;
    }

    setIsCalculating(true);
    showFeedback(`Rang berechnet: ${result.rank}`, 'success');
    setTimeout(() => setIsCalculating(false), 220);
  };

  const handleSaveEntry = async () => {
    const validated = validateEntryInput(liftedWeight, reps);

    if (!validated || isSavingEntry) {
      return;
    }

    setIsSavingEntry(true);

    const restStartedAt = restTimerStartedAt ? new Date(restTimerStartedAt).toISOString() : undefined;
    const restCompletedAt = restTimerActive ? new Date().toISOString() : undefined;
    const effectiveRestSeconds = restTimerActive ? elapsedRestSeconds : plannedRestSeconds;

    try {
      const nextEntry = await addTrainingEntry({
        exerciseId,
        liftedWeight: validated.numericWeight,
        reps: validated.numericReps,
        restSeconds: effectiveRestSeconds,
        restStartedAt,
        restCompletedAt,
      });

      setTrainingEntries((current) => [nextEntry, ...current]);
      setRestTimerStartedAt(Date.now());
      setElapsedRestSeconds(0);
      showFeedback('Eintrag gespeichert', 'success');
    } catch {
      Alert.alert('Speichern fehlgeschlagen', 'Der Eintrag konnte nicht gespeichert werden.');
    } finally {
      setIsSavingEntry(false);
    }
  };

  const handleStartRestTimer = () => {
    setIsStartingTimer(true);
    setRestTimerStartedAt(Date.now());
    setElapsedRestSeconds(0);
    showFeedback(restTimerActive ? 'Timer neu gestartet' : 'Timer gestartet', 'info');
    setTimeout(() => setIsStartingTimer(false), 180);
  };

  const handleStopRestTimer = () => {
    setRestTimerStartedAt(null);
    setElapsedRestSeconds(0);
    showFeedback('Timer gestoppt', 'info');
  };

  const startEditingEntry = (entryId: string, weight: number, entryReps: number) => {
    setEditingEntryId(entryId);
    setEditWeight(String(weight));
    setEditReps(String(entryReps));
  };

  const handleSaveEdit = async (entryId: string, exerciseEntryId: string) => {
    const validated = validateEntryInput(editWeight, editReps);

    if (!validated || pendingSaveEditId) {
      return;
    }

    setPendingSaveEditId(entryId);

    try {
      const nextEntries = await updateTrainingEntry(entryId, {
        exerciseId: exerciseEntryId,
        liftedWeight: validated.numericWeight,
        reps: validated.numericReps,
      });

      setTrainingEntries(nextEntries);
      setEditingEntryId(null);
      setEditWeight('');
      setEditReps('');
      showFeedback('Eintrag aktualisiert');
    } catch {
      Alert.alert('Bearbeiten fehlgeschlagen', 'Der Eintrag konnte nicht aktualisiert werden.');
    } finally {
      setPendingSaveEditId(null);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (pendingDeleteEntryId) {
      return;
    }

    setPendingDeleteEntryId(entryId);

    try {
      const { nextEntries, deletedEntry } = await deleteTrainingEntry(entryId);

      if (!deletedEntry) {
        Alert.alert('Eintrag nicht gefunden', 'Der Eintrag konnte nicht gelöscht werden.');
        return;
      }

      setTrainingEntries(nextEntries);
      showFeedback('Eintrag gelöscht · Rückgängig verfügbar');

      Alert.alert('Eintrag gelöscht', 'Der Eintrag wurde entfernt. Möchtest du ihn wiederherstellen?', [
        {
          text: 'Rückgängig',
          onPress: async () => {
            const restoredEntries = await restoreTrainingEntry(deletedEntry);
            setTrainingEntries(restoredEntries);
            showFeedback('Eintrag wiederhergestellt');
          },
        },
        { text: 'OK' },
      ]);
    } catch {
      Alert.alert('Löschen fehlgeschlagen', 'Der Eintrag konnte nicht gelöscht werden.');
    } finally {
      setPendingDeleteEntryId(null);
    }
  };

  const renderHistoryEntry = (entry: (typeof historyEntries)[number]) => {
    const isEditing = editingEntryId === entry.id;
    const isDeleting = pendingDeleteEntryId === entry.id;
    const isSavingEdit = pendingSaveEditId === entry.id;
    const entryAura = getRankAura(entry.rank);
    const entryPalette = getRankPalette(entry.rank);

    return (
      <View key={entry.id} style={[styles.historyCard, { borderColor: entryAura.edge, backgroundColor: entryPalette.background }]}>
        <View style={styles.historyHeader}>
          <View style={styles.historyTitleBlock}>
            <Text style={styles.historyExercise}>{entry.exerciseName}</Text>
            <Text style={styles.historyMeta}>{muscleGroupDetails[entry.category].title} · {entry.loggedAtLabel}</Text>
          </View>
          <View style={[styles.historyBadge, { backgroundColor: entryAura.glow, borderColor: entryAura.edge }]}> 
            <Text style={styles.historyBadgeText}>{entry.rank}</Text>
          </View>
        </View>

        {isEditing ? (
          <View style={styles.inlineEditRow}>
            <View style={styles.inlineEditField}>
              <Text style={styles.inlineEditLabel}>Gewicht</Text>
              <TextInput value={editWeight} onChangeText={setEditWeight} keyboardType="decimal-pad" style={styles.inlineInput} />
            </View>
            <View style={styles.inlineEditField}>
              <Text style={styles.inlineEditLabel}>Wdh.</Text>
              <TextInput value={editReps} onChangeText={setEditReps} keyboardType="number-pad" style={styles.inlineInput} />
            </View>
          </View>
        ) : (
          <View style={styles.historyStatsRow}>
            <View style={styles.historyMetricChip}>
              <Text style={styles.historyMetricLabel}>Gewicht</Text>
              <Text style={styles.historyMetricValue}>{formatDecimal(entry.liftedWeight)} kg</Text>
            </View>
            <View style={styles.historyMetricChip}>
              <Text style={styles.historyMetricLabel}>Wdh.</Text>
              <Text style={styles.historyMetricValue}>{entry.reps}</Text>
            </View>
            <View style={styles.historyMetricChip}>
              <Text style={styles.historyMetricLabel}>Score</Text>
              <Text style={styles.historyMetricValue}>{formatDecimal(entry.score)}</Text>
            </View>
            <View style={styles.historyMetricChip}>
              <Text style={styles.historyMetricLabel}>Pause</Text>
              <Text style={styles.historyMetricValue}>{formatDuration(entry.restSeconds ?? 0)}</Text>
            </View>
          </View>
        )}

        <View style={styles.historyActions}>
          {isEditing ? (
            <>
              <Pressable
                style={({ pressed }) => [styles.historyActionButton, styles.historyActionButtonPrimary, pressed ? styles.pressableScale : null]}
                onPress={() => handleSaveEdit(entry.id, entry.exerciseId)}
                disabled={isSavingEdit}
              >
                {isSavingEdit ? <ActivityIndicator color="#052E16" /> : <Text style={styles.historyActionPrimary}>Speichern</Text>}
              </Pressable>
              <Pressable style={({ pressed }) => [styles.historyActionButton, pressed ? styles.pressableScale : null]} onPress={() => setEditingEntryId(null)}>
                <Text style={styles.historyActionText}>Abbrechen</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                style={({ pressed }) => [styles.historyActionButton, pressed ? styles.pressableScale : null]}
                onPress={() => startEditingEntry(entry.id, entry.liftedWeight, entry.reps)}
              >
                <Text style={styles.historyActionText}>Bearbeiten</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.historyActionButton, styles.historyActionButtonDanger, pressed ? styles.pressableScale : null]}
                onPress={() => handleDeleteEntry(entry.id)}
                disabled={isDeleting}
              >
                {isDeleting ? <ActivityIndicator color="#FEE2E2" /> : <Text style={styles.historyActionDanger}>Löschen</Text>}
              </Pressable>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>FITNESS RANKING MVP</Text>
        <Text style={styles.title}>FitRank</Text>
        <Text style={styles.subtitle}>
          Trage deine Körperdaten und Trainingsleistung ein und erhalte direkt eine spielerische Einstufung mit Übungs-, Alters- und Profilbewertung.
        </Text>
        <View style={[styles.rankBadge, { borderColor: currentRankAura.edge }]}>
          <View style={[styles.rankBadgeGlow, { backgroundColor: currentRankAura.glow }]} />
          <Text style={styles.rankBadgeLabel}>Aktueller Rang</Text>
          <View style={styles.rankBadgeTopRow}>
            <View style={[styles.rankBadgeSeal, { borderColor: currentRankAura.edge, backgroundColor: 'rgba(15, 23, 42, 0.82)' }]}>
              <Text style={[styles.rankBadgeRune, { color: currentRankAura.edge }]}>{currentRankAura.rune}</Text>
            </View>
            <View style={styles.rankBadgeTextWrap}>
              <Text style={styles.rankBadgeValue}>{result.rank}</Text>
              <Text style={styles.rankBadgeFlavor}>{`${getRankPalette(result.rank).title} • ${result.rank} ${toRomanTier(result.rankTier)}`}</Text>
            </View>
          </View>
          <View style={styles.rankBadgeDivider} />
          <Text style={styles.rankBadgeLore}>{getRankPalette(result.rank).subtitle}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Persönliche Daten</Text>
        <View style={styles.formGrid}>
          <InputField label="Alter" value={age} onChangeText={(value) => {
            setAge(value);
            clearFieldError('age');
          }} placeholder="z. B. 18" keyboardType="number-pad" error={fieldErrors.age} />
          <InputField label="Größe (cm)" value={height} onChangeText={(value) => {
            setHeight(value);
            clearFieldError('height');
          }} placeholder="z. B. 180" keyboardType="number-pad" error={fieldErrors.height} />
          <InputField label="Körpergewicht (kg)" value={bodyWeight} onChangeText={(value) => {
            setBodyWeight(value);
            clearFieldError('bodyWeight');
          }} placeholder="z. B. 80" keyboardType="decimal-pad" error={fieldErrors.bodyWeight} />
          <View style={styles.genderRow}>
            <Text style={styles.inputLabel}>Geschlecht</Text>
            <View style={styles.segmentedControl}>
              {[
                { label: 'Männlich', value: 'male' },
                { label: 'Weiblich', value: 'female' },
              ].map((option) => {
                const active = gender === option.value;

                return (
                  <Pressable
                    key={option.value}
                    style={[styles.segmentButton, active ? styles.segmentButtonActive : null]}
                    onPress={() => setGender(option.value as GenderProfile)}
                  >
                    <Text style={[styles.segmentButtonText, active ? styles.segmentButtonTextActive : null]}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trainingsdaten</Text>
        <View style={styles.formGrid}>
          <View style={styles.categoryPickerWrap}>
            <View style={styles.fieldHeaderRow}>
              <Text style={styles.inputLabel}>Muskelgruppe</Text>
              <Text style={styles.fieldStatusText}>{muscleGroupDetails[selectedCategory].title} aktiv</Text>
            </View>
            <View style={styles.categoryPickerRow}>
              {categoryOptions.map((option) => {
                const active = selectedCategory === option.value;

                return (
                  <Pressable
                    key={option.value}
                    style={({ pressed }) => [styles.categoryChip, active ? styles.categoryChipActive : null, pressed ? styles.pressableScale : null]}
                    onPress={() => handleSelectCategory(option.value)}
                  >
                    <Text style={[styles.categoryChipText, active ? styles.categoryChipTextActive : null]}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <InputField
            label="Übung suchen"
            value={exerciseSearch}
            onChangeText={setExerciseSearch}
            placeholder="Nach Übung in der Muskelgruppe suchen"
            helper={fieldErrors.exerciseId ?? `Erst Muskelgruppe wählen, dann Übung. Beispiele: ${exercisePreview || 'keine Übungen verfügbar'}`}
            error={fieldErrors.exerciseId}
          />
          <TextInput
            value={exerciseId}
            onChangeText={setExerciseId}
            placeholder="exercise-id"
            placeholderTextColor={colors.textMuted}
            style={styles.hiddenInput}
          />
          <View style={styles.exerciseSliderHeader}>
            <Text style={styles.exerciseSliderLabel}>Übungen wischen</Text>
            <Text style={styles.exerciseSliderMeta}>
              {filteredExerciseOptions.length} Übungen · {selectedExercise?.name ?? 'Keine Übung gewählt'}
            </Text>
          </View>
          {selectedExercise ? (
            <View style={styles.selectionSummaryCard}>
              <Text style={styles.selectionSummaryEyebrow}>Aktive Auswahl</Text>
              <Text style={styles.selectionSummaryTitle}>{selectedExercise.name}</Text>
              <Text style={styles.selectionSummaryText}>
                {muscleGroupDetails[selectedExercise.category].title} · {selectedExercise.type}
              </Text>
            </View>
          ) : null}
          <View style={styles.exerciseMouseControls}>
            <Pressable
              style={({ pressed }) => [styles.exerciseArrowButton, pressed ? styles.pressableScale : null]}
              onPress={() => handleExerciseStep('previous')}
              disabled={selectedExerciseIndex === 0}
            >
              <Text style={styles.exerciseArrowText}>← Zurück</Text>
            </Pressable>
            <Text style={styles.exerciseMouseHint}>
              {Platform.OS === 'web' ? 'Mit Maus klicken oder mit den Pfeilen wechseln' : 'Wische oder nutze die Pfeile'}
            </Text>
            <Pressable
              style={({ pressed }) => [styles.exerciseArrowButton, pressed ? styles.pressableScale : null]}
              onPress={() => handleExerciseStep('next')}
              disabled={selectedExerciseIndex >= filteredExerciseOptions.length - 1}
            >
              <Text style={styles.exerciseArrowText}>Weiter →</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.exerciseChips}
            onScroll={handleExerciseScroll}
            scrollEventThrottle={16}
          >
            {filteredExerciseOptions.map((item) => {
              const active = item.value === exerciseId;

              return (
                <Pressable
                  key={item.value}
                  style={[styles.exerciseChip, active ? styles.exerciseChipActive : null]}
                  onPress={() => handleSelectExercise(item.value)}
                >
                  <Text style={[styles.exerciseChipText, active ? styles.exerciseChipTextActive : null]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.exerciseSliderTrack}>
            <View style={[styles.exerciseSliderThumb, { marginLeft: `${exerciseScrollProgress * 72}%` }]} />
          </View>
          {filteredExerciseOptions.length === 0 ? <Text style={styles.emptySearchText}>Keine Übung gefunden. Probiere z. B. chest, row oder machine.</Text> : null}
          <InputField label="Gewicht (kg)" value={liftedWeight} onChangeText={(value) => {
            setLiftedWeight(value);
            clearFieldError('liftedWeight');
          }} placeholder="z. B. 100" keyboardType="decimal-pad" error={fieldErrors.liftedWeight} />
          <InputField label="Wiederholungen" value={reps} onChangeText={(value) => {
            setReps(value);
            clearFieldError('reps');
          }} placeholder="z. B. 5" keyboardType="number-pad" error={fieldErrors.reps} />
          <InputField
            label="Geplante Satzpause (Sek.)"
            value={restSecondsInput}
            onChangeText={(value) => {
              setRestSecondsInput(value);
              clearFieldError('restSecondsInput');
            }}
            placeholder="z. B. 90"
            keyboardType="number-pad"
            helper="Kann manuell gespeichert oder automatisch durch den laufenden Timer erfasst werden."
            error={fieldErrors.restSecondsInput}
          />
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed || isCalculating ? styles.pressableScale : null, isCalculating ? styles.primaryButtonDisabled : null]}
          onPress={handleCalculateRank}
          disabled={isCalculating}
        >
          {isCalculating ? <ActivityIndicator color="#052E16" /> : <Text style={styles.primaryButtonText}>Ranking berechnen</Text>}
        </Pressable>
        <View style={styles.restTimerCard}>
          <View style={styles.restTimerHeader}>
            <Text style={styles.restTimerTitle}>Satzpause</Text>
            <Text style={styles.restTimerValue}>{formatDuration(restTimerActive ? remainingRestSeconds : plannedRestSeconds)}</Text>
          </View>
          <Text style={styles.restTimerMeta}>
            {restTimerActive
              ? `Läuft seit ${formatDuration(elapsedRestSeconds)}${remainingRestSeconds === 0 ? ' · Ziel erreicht' : ''}`
              : `Geplante Pause: ${formatDuration(plannedRestSeconds)}`}
          </Text>
          <View style={styles.restTimerActions}>
            <Pressable style={({ pressed }) => [styles.restTimerButton, pressed || isStartingTimer ? styles.pressableScale : null]} onPress={handleStartRestTimer}>
              <Text style={styles.restTimerButtonText}>{restTimerActive ? 'Neu starten' : 'Timer starten'}</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.restTimerButton, styles.restTimerButtonSecondary, pressed ? styles.pressableScale : null]}
              onPress={handleStopRestTimer}
            >
              <Text style={styles.restTimerButtonSecondaryText}>Timer stoppen</Text>
            </Pressable>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed || isSavingEntry ? styles.pressableScale : null, isSavingEntry ? styles.secondaryButtonDisabled : null]}
          onPress={handleSaveEntry}
          disabled={isSavingEntry}
        >
          {isSavingEntry ? <ActivityIndicator color={colors.text} /> : <Text style={styles.secondaryButtonText}>Eintrag speichern</Text>}
        </Pressable>
        {feedbackMessage ? (
          <View style={[styles.feedbackBanner, feedbackTone === 'success' ? styles.feedbackBannerSuccess : styles.feedbackBannerInfo]}>
            <Text style={styles.feedbackBannerIcon}>{feedbackTone === 'success' ? '✓' : '⏱'}</Text>
            <Text style={styles.feedbackText}>{feedbackMessage}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Strength Score" value={formatDecimal(result.score)} helper="Mit Alters- und Übungsfaktor" />
        <StatCard label="Estimated 1RM" value={`${formatDecimal(result.oneRepMax)} kg`} helper="One-Rep-Max-Schätzung" />
        <StatCard
          label="Level"
          value={`${activeSnapshot?.mixedRank ?? result.rank} ${toRomanTier(result.rankTier)}`}
          helper={activeSnapshot ? `50% bester + 50% neuester Eintrag` : `${result.ageGroup.label} • ${gender === 'male' ? 'Männlich' : 'Weiblich'}`}
        />
      </View>

      {activeSnapshot ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Gespeicherter Übungsrang</Text>
          <Text style={styles.resultText}>
            Aktive Mischung aus bestem und neuestem Eintrag für {activeSnapshot.exerciseName}.
          </Text>
          <View style={styles.snapshotRow}>
            <StatCard label="Mixed Score" value={formatDecimal(activeSnapshot.mixedScore)} helper="50% bester + 50% neuester" />
            <StatCard label="Bester Score" value={formatDecimal(activeSnapshot.bestScore)} helper="Historisch stärkster Eintrag" />
            <StatCard label="Neuester Score" value={formatDecimal(activeSnapshot.latestScore)} helper="Aktuellster Eintrag" />
          </View>
        </View>
      ) : null}

      <View style={styles.resultCard}>
        <View style={styles.resultHeaderRow}>
          <View style={styles.resultHeaderTextBlock}>
            <Text style={styles.resultEyebrow}>Ranking Engine</Text>
            <Text style={styles.resultTitle}>Wie die Bewertung gedacht ist</Text>
          </View>
          <View style={styles.resultPill}>
            <Text style={styles.resultPillText}>{result.rank} {toRomanTier(result.rankTier)}</Text>
          </View>
        </View>
        <Text style={styles.resultText}>
          Die Bewertung kombiniert geschätztes One-Rep-Max, Wiederholungsqualität, Körpergewicht, Übungstyp sowie Alters- und Geschlechtsprofil.
        </Text>
        <View style={styles.resultInfoGrid}>
          <View style={styles.resultInfoChip}>
            <Text style={styles.resultInfoLabel}>Übung</Text>
            <Text style={styles.resultInfoValue}>{selectedExercise?.name ?? 'Nicht gewählt'}</Text>
          </View>
          <View style={styles.resultInfoChip}>
            <Text style={styles.resultInfoLabel}>Kategorie</Text>
            <Text style={styles.resultInfoValue}>{selectedExercise ? muscleGroupDetails[selectedExercise.category].title : '-'}</Text>
          </View>
          <View style={styles.resultInfoChip}>
            <Text style={styles.resultInfoLabel}>Typ</Text>
            <Text style={styles.resultInfoValue}>{selectedExercise?.type ?? '-'}</Text>
          </View>
          <View style={styles.resultInfoChip}>
            <Text style={styles.resultInfoLabel}>Profil</Text>
            <Text style={styles.resultInfoValue}>{result.ageGroup.label} · {gender === 'male' ? 'Männlich' : 'Weiblich'}</Text>
          </View>
        </View>
        <View style={styles.rankList}>
          {['Novice', 'Warrior', 'Champion', 'Master', 'Titan'].map((item) => {
            const aura = getRankAura(item);
            const active = item === result.rank;

            return (
              <View
                key={item}
                style={[
                  styles.rankListItem,
                  { borderColor: aura.edge, backgroundColor: active ? aura.glow : 'rgba(15, 23, 42, 0.55)' },
                  active ? styles.rankListItemActive : null,
                ]}
              >
                <Text style={[styles.rankListRune, { color: aura.edge }]}>{aura.rune}</Text>
                <Text style={styles.rankListText}>{`${item} I–III`}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.resultCard}>
        <View style={styles.resultHeaderRow}>
          <View style={styles.resultHeaderTextBlock}>
            <Text style={styles.resultEyebrow}>Body Map</Text>
            <Text style={styles.resultTitle}>Muskelgruppen-Ränge</Text>
          </View>
          <View style={styles.resultPill}>
            <Text style={styles.resultPillText}>{muscleGroupDetails[selectedCategory].title}</Text>
          </View>
        </View>
        <Text style={styles.resultText}>
          Tippe auf eine Muskelgruppe in der Vorder- oder Rückansicht. Farbe und Badge zeigen direkt den aktuellen Game-Rang.
        </Text>
        <View style={styles.bodyMapRow}>
          <MuscleBodyMap
            title="Vorderseite"
            side="front"
            summaries={muscleGroupSummaries}
            activeCategory={selectedCategory}
            onSelect={openCategoryDetail}
            getCategoryColor={getCategoryColor}
          />
          <MuscleBodyMap
            title="Rückseite"
            side="back"
            summaries={muscleGroupSummaries}
            activeCategory={selectedCategory}
            onSelect={openCategoryDetail}
            getCategoryColor={getCategoryColor}
          />
        </View>
        <View style={styles.legendRow}>
          {muscleGroupSummaries.map((summary) => (
            <Pressable key={summary.category} style={styles.legendChip} onPress={() => openCategoryDetail(summary.category)}>
              <View style={[styles.legendDot, { backgroundColor: getCategoryColor(summary.category) }]} />
              <Text style={styles.legendText}>{summary.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.resultCard}>
        <Text style={styles.resultTitle}>Trainingsverlauf</Text>
        <Text style={styles.resultText}>Ansichten für neueste, beste und nach Muskelgruppen gruppierte Einträge.</Text>

        <View style={styles.filterRow}>
          {[
            { label: 'Neueste', value: 'latest' },
            { label: 'Beste', value: 'best' },
            { label: 'Muskelgruppen', value: 'muscle-groups' },
          ].map((filter) => {
            const active = historyFilter === filter.value;

            return (
              <Pressable
                key={filter.value}
                style={[styles.filterChip, active ? styles.filterChipActive : null]}
                onPress={() => setHistoryFilter(filter.value as HistoryFilter)}
              >
                <Text style={[styles.filterChipText, active ? styles.filterChipTextActive : null]}>{filter.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {historyEntries.length === 0 ? (
          <View style={styles.emptyStateCard}>
            <Text style={styles.emptyStateIcon}>⟡</Text>
            <Text style={styles.emptyStateTitle}>Noch kein Trainingsverlauf</Text>
            <Text style={styles.emptyStateText}>Speichere oben deinen ersten Trainingssatz, um persönliche Bestwerte und Muskelgruppen-Ränge zu sehen.</Text>
          </View>
        ) : null}

        {historyEntries.length > 0 && historyFilter === 'muscle-groups' && Object.keys(groupedEntries).length === 0 ? (
          <View style={styles.emptyStateCard}>
            <Text style={styles.emptyStateIcon}>⌕</Text>
            <Text style={styles.emptyStateTitle}>Keine Gruppenansicht verfügbar</Text>
            <Text style={styles.emptyStateText}>Für die aktuelle Auswahl sind noch keine gruppierten Einträge vorhanden.</Text>
          </View>
        ) : null}

        {historyFilter === 'latest' ? latestEntries.map(renderHistoryEntry) : null}
        {historyFilter === 'best' ? bestEntries.map(renderHistoryEntry) : null}
        {historyFilter === 'muscle-groups'
          ? Object.entries(groupedEntries).map(([category, entries]) => (
              <View key={category} style={styles.groupSection}>
                <Text style={styles.groupTitle}>{muscleGroupDetails[category as ExerciseCategory].title}</Text>
                {entries.map(renderHistoryEntry)}
              </View>
            ))
          : null}
      </View>

      <Modal visible={isDetailVisible} transparent animationType="fade" onRequestClose={() => setIsDetailVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={[styles.badgeHero, { backgroundColor: selectedRankAura.glow }]}> 
              <View style={styles.badgeStarsRow}>
                <Text style={[styles.badgeRune, { color: selectedRankAura.edge }]}>{selectedRankAura.rune}</Text>
                <Text style={[styles.badgeHeroLabel, { color: selectedRankAura.edge }]}>Rang-Artefakt</Text>
                <Text style={[styles.badgeRune, { color: selectedRankAura.edge }]}>{selectedRankAura.rune}</Text>
              </View>
              <View style={[styles.badgeOuter, { borderColor: selectedRankAura.edge, backgroundColor: selectedPalette.background }]}> 
                <View style={[styles.badgeOuterRing, { borderColor: selectedPalette.accent }]}>
                  <View style={[styles.badgeInner, { backgroundColor: selectedPalette.accent, borderColor: selectedRankAura.edge }]}> 
                  <Text style={styles.badgeRankText}>{selectedSummary?.rank}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.badgeTitle}>{selectedPalette.title}</Text>
              <Text style={styles.badgeSubtitle}>{selectedPalette.subtitle}</Text>
            </View>

            <View style={styles.modalContent}>
              <Text style={styles.modalHeading}>{selectedDetail.title}</Text>
              <Text style={styles.modalText}>{selectedDetail.description}</Text>
              <Text style={styles.modalText}>{selectedPalette.description}</Text>
              <Text style={styles.modalMeta}>
                Rang: {selectedSummary?.rank} · Übungen: {selectedSummary?.completedExercises}/{selectedSummary?.minimumRequired}
              </Text>
            </View>

            <Pressable style={styles.closeButton} onPress={() => setIsDetailVisible(false)}>
              <Text style={styles.closeButtonText}>Schließen</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  rankBadge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    minWidth: 250,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    position: 'relative',
  },
  rankBadgeGlow: {
    ...StyleSheet.absoluteFillObject,
    opacity: 1,
  },
  rankBadgeLabel: {
    color: '#E2E8F0',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    zIndex: 1,
  },
  rankBadgeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 1,
  },
  rankBadgeSeal: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeTextWrap: {
    flex: 1,
  },
  rankBadgeRune: {
    fontSize: 22,
    fontWeight: '900',
  },
  rankBadgeValue: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  rankBadgeFlavor: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
  },
  rankBadgeDivider: {
    height: 1,
    backgroundColor: 'rgba(226, 232, 240, 0.16)',
    zIndex: 1,
  },
  rankBadgeLore: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    zIndex: 1,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  formGrid: {
    gap: 14,
  },
  categoryPickerWrap: {
    gap: 10,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    color: colors.text,
    fontWeight: '700',
  },
  categoryChipTextActive: {
    color: colors.background,
  },
  inputLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  fieldStatusText: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '700',
  },
  genderRow: {
    gap: 8,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: colors.primary,
  },
  segmentButtonText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  segmentButtonTextActive: {
    color: colors.text,
  },
  hiddenInput: {
    display: 'none',
  },
  exerciseSliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  selectionSummaryCard: {
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  selectionSummaryEyebrow: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  selectionSummaryTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  selectionSummaryText: {
    color: colors.textSubtle,
    fontSize: 13,
    fontWeight: '600',
  },
  exerciseMouseControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  exerciseArrowButton: {
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 96,
    alignItems: 'center',
  },
  exerciseArrowText: {
    color: colors.text,
    fontWeight: '700',
  },
  exerciseMouseHint: {
    color: colors.textMuted,
    fontSize: 12,
    flex: 1,
    textAlign: 'center',
  },
  exerciseSliderLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  exerciseSliderMeta: {
    color: colors.textMuted,
    fontSize: 12,
    flexShrink: 1,
    textAlign: 'right',
  },
  exerciseChips: {
    gap: 10,
    paddingRight: 12,
  },
  exerciseChip: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  exerciseChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  exerciseChipText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  exerciseChipTextActive: {
    color: colors.text,
  },
  exerciseSliderTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  exerciseSliderThumb: {
    width: '28%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  emptySearchText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: -4,
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: colors.secondary,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: colors.secondary,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.secondarySoft,
  },
  primaryButtonDisabled: {
    opacity: 0.78,
  },
  primaryButtonText: {
    color: '#052E16',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: colors.cardElevated,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  secondaryButtonDisabled: {
    opacity: 0.72,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  feedbackBanner: {
    marginTop: 2,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
  },
  feedbackBannerSuccess: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderColor: colors.secondarySoft,
  },
  feedbackBannerInfo: {
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    borderColor: 'rgba(96, 165, 250, 0.35)',
  },
  feedbackBannerIcon: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  feedbackText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  restTimerCard: {
    backgroundColor: colors.cardElevated,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  restTimerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  restTimerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  restTimerValue: {
    color: colors.secondary,
    fontSize: 30,
    fontWeight: '900',
  },
  restTimerMeta: {
    color: colors.textSubtle,
    fontSize: 13,
    lineHeight: 20,
  },
  restTimerActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'nowrap',
  },
  restTimerButton: {
    flex: 1,
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.secondarySoft,
  },
  restTimerButtonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  restTimerButtonText: {
    color: '#052E16',
    fontWeight: '800',
  },
  restTimerButtonSecondaryText: {
    color: colors.text,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  resultCard: {
    backgroundColor: colors.card,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  resultHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  resultHeaderTextBlock: {
    flex: 1,
    gap: 4,
  },
  resultEyebrow: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  resultTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  resultText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  resultMeta: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
  },
  resultPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  resultPillText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  resultInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  resultInfoChip: {
    minWidth: '47%',
    flex: 1,
    backgroundColor: colors.cardElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  resultInfoLabel: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultInfoValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  snapshotRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  bodyMapRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: colors.text,
  },
  emptyStateText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  emptyStateCard: {
    marginTop: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.cardElevated,
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8,
  },
  emptyStateIcon: {
    fontSize: 22,
    color: colors.secondary,
  },
  emptyStateTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  groupSection: {
    gap: 12,
  },
  groupTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    shadowColor: '#020617',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  historyTitleBlock: {
    flex: 1,
    gap: 4,
  },
  historyExercise: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  historyMeta: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '600',
  },
  historyBadge: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  historyBadgeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  historyStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  historyMetricChip: {
    minWidth: '47%',
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.24)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  historyMetricLabel: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyMetricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  historyActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  historyActionButton: {
    minWidth: 110,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyActionButtonPrimary: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  historyActionButtonDanger: {
    backgroundColor: '#3F1D24',
    borderColor: '#7F1D1D',
  },
  historyActionText: {
    color: colors.text,
    fontWeight: '700',
  },
  historyActionPrimary: {
    color: '#052E16',
    fontWeight: '800',
  },
  historyActionDanger: {
    color: '#FEE2E2',
    fontWeight: '800',
  },
  pressableScale: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  inlineEditRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inlineEditField: {
    flex: 1,
    gap: 6,
  },
  inlineEditLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  inlineInput: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    color: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.76)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#0F172A',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeHero: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 10,
  },
  badgeStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badgeHeroLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  badgeRune: {
    fontSize: 26,
    fontWeight: '900',
  },
  badgeOuter: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOuterRing: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderWidth: 2,
  },
  badgeRankText: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  badgeTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  badgeSubtitle: {
    color: '#E2E8F0',
    fontSize: 14,
  },
  modalContent: {
    padding: 20,
    gap: 10,
  },
  modalHeading: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  modalText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  modalMeta: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  closeButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  rankList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  rankListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  rankListItemActive: {
    transform: [{ scale: 1.03 }],
  },
  rankListRune: {
    fontSize: 14,
    fontWeight: '900',
  },
  rankListText: {
    color: colors.text,
    fontWeight: '700',
  },
});
