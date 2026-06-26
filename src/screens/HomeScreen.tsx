import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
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
import { calculateMuscleGroupSummaries, calculateRankResult, demoLoggedEntries, exerciseOptions, GenderProfile, getExerciseById, muscleGroupDetails, rankVisuals, type ExerciseCategory } from '../data/rankRules';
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
  };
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
  const exercisePreview = exerciseOptions.slice(0, 8).map((item) => item.label).join(' • ');
  const filteredExerciseOptions = useMemo(() => {
    const normalizedQuery = exerciseSearch.trim().toLowerCase();

    if (!normalizedQuery) {
      return exerciseOptions;
    }

    return exerciseOptions.filter((item) => {
      const exercise = getExerciseById(item.value);
      const haystack = [item.label, item.category, exercise?.type].filter(Boolean).join(' ').toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [exerciseSearch]);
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
  const selectedDetail = muscleGroupDetails[selectedCategory];
  const selectedPalette = getRankPalette(selectedSummary?.rank ?? 'Unrated');

  const handleExerciseScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const maxScroll = Math.max(contentSize.width - layoutMeasurement.width, 1);
    const progress = Math.min(Math.max(contentOffset.x / maxScroll, 0), 1);

    setExerciseScrollProgress(progress);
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

  const handleSaveEntry = async () => {
    const restStartedAt = restTimerStartedAt ? new Date(restTimerStartedAt).toISOString() : undefined;
    const restCompletedAt = restTimerActive ? new Date().toISOString() : undefined;
    const effectiveRestSeconds = restTimerActive ? elapsedRestSeconds : plannedRestSeconds;

    const nextEntry = await addTrainingEntry({
      exerciseId,
      liftedWeight: Number(liftedWeight),
      reps: Number(reps),
      restSeconds: effectiveRestSeconds,
      restStartedAt,
      restCompletedAt,
    });

    setTrainingEntries((current) => [nextEntry, ...current]);
    setRestTimerStartedAt(Date.now());
    setElapsedRestSeconds(0);
  };

  const handleStartRestTimer = () => {
    setRestTimerStartedAt(Date.now());
    setElapsedRestSeconds(0);
  };

  const handleStopRestTimer = () => {
    setRestTimerStartedAt(null);
    setElapsedRestSeconds(0);
  };

  const startEditingEntry = (entryId: string, weight: number, entryReps: number) => {
    setEditingEntryId(entryId);
    setEditWeight(String(weight));
    setEditReps(String(entryReps));
  };

  const handleSaveEdit = async (entryId: string, exerciseEntryId: string) => {
    const nextEntries = await updateTrainingEntry(entryId, {
      exerciseId: exerciseEntryId,
      liftedWeight: Number(editWeight),
      reps: Number(editReps),
    });

    setTrainingEntries(nextEntries);
    setEditingEntryId(null);
    setEditWeight('');
    setEditReps('');
  };

  const handleDeleteEntry = (entryId: string) => {
    Alert.alert('Eintrag löschen', 'Willst du diesen Eintrag wirklich löschen?', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: async () => {
          const { nextEntries, deletedEntry } = await deleteTrainingEntry(entryId);
          setTrainingEntries(nextEntries);

          if (deletedEntry) {
            Alert.alert('Eintrag gelöscht', 'Der Eintrag wurde entfernt.', [
              {
                text: 'Rückgängig',
                onPress: async () => {
                  const restoredEntries = await restoreTrainingEntry(deletedEntry);
                  setTrainingEntries(restoredEntries);
                },
              },
              { text: 'OK' },
            ]);
          }
        },
      },
    ]);
  };

  const renderHistoryEntry = (entry: (typeof historyEntries)[number]) => {
    const isEditing = editingEntryId === entry.id;

    return (
      <View key={entry.id} style={styles.historyCard}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyExercise}>{entry.exerciseName}</Text>
          <View style={styles.historyBadge}>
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
            <Text style={styles.historyText}>Gewicht: {formatDecimal(entry.liftedWeight)} kg</Text>
            <Text style={styles.historyText}>Wdh.: {entry.reps}</Text>
            <Text style={styles.historyText}>Score: {formatDecimal(entry.score)}</Text>
            <Text style={styles.historyText}>Pause: {formatDuration(entry.restSeconds ?? 0)}</Text>
          </View>
        )}

        <View style={styles.historyActions}>
          {isEditing ? (
            <>
              <Pressable style={styles.historyActionButton} onPress={() => handleSaveEdit(entry.id, entry.exerciseId)}>
                <Text style={styles.historyActionPrimary}>Speichern</Text>
              </Pressable>
              <Pressable style={styles.historyActionButton} onPress={() => setEditingEntryId(null)}>
                <Text style={styles.historyActionText}>Abbrechen</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable style={styles.historyActionButton} onPress={() => startEditingEntry(entry.id, entry.liftedWeight, entry.reps)}>
                <Text style={styles.historyActionText}>Bearbeiten</Text>
              </Pressable>
              <Pressable style={styles.historyActionButton} onPress={() => handleDeleteEntry(entry.id)}>
                <Text style={styles.historyActionDanger}>Löschen</Text>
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
        <View style={styles.rankBadge}>
          <Text style={styles.rankBadgeLabel}>Aktueller Rang</Text>
          <Text style={styles.rankBadgeValue}>{result.rank}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Persönliche Daten</Text>
        <View style={styles.formGrid}>
          <InputField label="Alter" value={age} onChangeText={setAge} placeholder="z. B. 18" keyboardType="number-pad" />
          <InputField label="Größe (cm)" value={height} onChangeText={setHeight} placeholder="z. B. 180" keyboardType="number-pad" />
          <InputField label="Körpergewicht (kg)" value={bodyWeight} onChangeText={setBodyWeight} placeholder="z. B. 80" keyboardType="decimal-pad" />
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
          <InputField
            label="Übung"
            value={exerciseSearch}
            onChangeText={setExerciseSearch}
            placeholder="Nach Übung suchen"
            helper={`Suche nach Name, Muskelgruppe oder Typ. Beispiele: ${exercisePreview}`}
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
              {filteredExerciseOptions.length} Treffer · {selectedExercise?.name ?? 'Keine Übung gewählt'}
            </Text>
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
                  onPress={() => {
                    setExerciseId(item.value);
                    setExerciseSearch(item.label);
                  }}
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
          <InputField label="Gewicht (kg)" value={liftedWeight} onChangeText={setLiftedWeight} placeholder="z. B. 100" keyboardType="decimal-pad" />
          <InputField label="Wiederholungen" value={reps} onChangeText={setReps} placeholder="z. B. 5" keyboardType="number-pad" />
          <InputField
            label="Geplante Satzpause (Sek.)"
            value={restSecondsInput}
            onChangeText={setRestSecondsInput}
            placeholder="z. B. 90"
            keyboardType="number-pad"
            helper="Kann manuell gespeichert oder automatisch durch den laufenden Timer erfasst werden."
          />
        </View>

        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Ranking berechnen</Text>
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
            <Pressable style={styles.restTimerButton} onPress={handleStartRestTimer}>
              <Text style={styles.restTimerButtonText}>{restTimerActive ? 'Neu starten' : 'Timer starten'}</Text>
            </Pressable>
            <Pressable style={[styles.restTimerButton, styles.restTimerButtonSecondary]} onPress={handleStopRestTimer}>
              <Text style={styles.restTimerButtonSecondaryText}>Timer stoppen</Text>
            </Pressable>
          </View>
        </View>
        <Pressable style={styles.secondaryButton} onPress={handleSaveEntry}>
          <Text style={styles.secondaryButtonText}>Eintrag speichern</Text>
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Strength Score" value={formatDecimal(result.score)} helper="Mit Alters- und Übungsfaktor" />
        <StatCard label="Estimated 1RM" value={`${formatDecimal(result.oneRepMax)} kg`} helper="One-Rep-Max-Schätzung" />
        <StatCard
          label="Level"
          value={activeSnapshot?.mixedRank ?? result.rank}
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
        <Text style={styles.resultTitle}>Wie die Bewertung gedacht ist</Text>
        <Text style={styles.resultText}>
          Die Bewertung kombiniert geschätztes One-Rep-Max, Wiederholungsqualität, Körpergewicht, Übungstyp sowie Alters- und Geschlechtsprofil. So ist das System deutlich genauer als ein einfacher Standardwert.
        </Text>
        <Text style={styles.resultMeta}>
          Aktuelle Übung: {selectedExercise?.name ?? 'Nicht gewählt'} · Kategorie: {selectedExercise?.category ?? '-'} · Typ: {selectedExercise?.type ?? '-'}
        </Text>
        <View style={styles.rankList}>
          {['Novice', 'Warrior', 'Champion', 'Master', 'Titan'].map((item) => (
            <View key={item} style={[styles.rankListItem, item === result.rank ? styles.rankListItemActive : null]}>
              <Text style={styles.rankListText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.resultCard}>
        <Text style={styles.resultTitle}>Muskelgruppen-Ränge</Text>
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
          <Text style={styles.emptyStateText}>Noch keine gespeicherten Einträge. Speichere oben deinen ersten Trainingssatz.</Text>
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
            <View style={[styles.badgeHero, { backgroundColor: selectedPalette.background }]}> 
              <View style={[styles.badgeOuter, { borderColor: selectedPalette.accent }]}> 
                <View style={[styles.badgeInner, { backgroundColor: selectedPalette.accent }]}> 
                  <Text style={styles.badgeRankText}>{selectedSummary?.rank}</Text>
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
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
  },
  rankBadgeLabel: {
    color: '#DDD6FE',
    fontSize: 12,
  },
  rankBadgeValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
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
  inputLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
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
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#052E16',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  restTimerCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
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
    fontSize: 28,
    fontWeight: '900',
  },
  restTimerMeta: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  restTimerActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  restTimerButton: {
    backgroundColor: colors.secondary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  restTimerButtonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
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
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  historyExercise: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  historyBadge: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  historyBadgeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  historyStatsRow: {
    gap: 6,
  },
  historyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  historyActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  historyActionButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyActionText: {
    color: colors.text,
    fontWeight: '700',
  },
  historyActionPrimary: {
    color: colors.secondary,
    fontWeight: '800',
  },
  historyActionDanger: {
    color: colors.danger,
    fontWeight: '800',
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
  badgeOuter: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 3,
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rankListItemActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  rankListText: {
    color: colors.text,
    fontWeight: '700',
  },
});
