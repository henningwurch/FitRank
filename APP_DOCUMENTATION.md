# FitRank – App-Dokumentation

## Überblick

FitRank ist eine React-Native- und Expo-App für ein Fitness-Ranking-MVP. Nutzer geben Profildaten und Trainingsdaten ein und erhalten daraus einen Kraft-Score sowie einen Rang. Zusätzlich zeigt die App Muskelgruppen-Ränge, gespeicherte Trainingshistorie und gemischte Übungsrankings aus neuestem und bestem Eintrag.

## Ziel der App

Die App soll Trainingsleistung einfach erfassbar machen und in eine spielerische, verständliche Bewertung übersetzen. Der Fokus liegt auf:

- Eingabe von Körper- und Trainingsdaten
- Berechnung eines Rangs pro Übung
- Zusammenfassung nach Muskelgruppen
- Speicherung lokaler Trainingshistorie
- Übersicht über beste und neueste Leistungen
- Satzpausen manuell eingeben und automatisch per Timer erfassen

## Einstiegspunkt

### `App.tsx`

`App.tsx` ist der Einstiegspunkt der Anwendung. Aktuell rendert die Datei direkt `HomeScreen`.

```tsx
export default function App() {
  return <HomeScreen />;
}
```

## Hauptscreen

### `src/screens/HomeScreen.tsx`

`HomeScreen` ist die zentrale UI der App. Dort laufen Eingabe, Berechnung, Visualisierung und Historie zusammen.

### Zustände im Screen

Der Screen verwaltet unter anderem:

- Alter
- Größe
- Körpergewicht
- Geschlecht
- gewählte Übung
- Trainingsgewicht
- Wiederholungen
- geplante Satzpause in Sekunden (`restSecondsInput`)
- ausgewählte Muskelgruppe
- Sichtbarkeit des Detail-Modals
- gespeicherte Trainingseinträge
- aktiven Historienfilter
- Bearbeitungszustand einzelner Einträge
- Startzeitpunkt des aktiven Rest-Timers (`restTimerStartedAt`)
- vergangene Rest-Sekunden (`elapsedRestSeconds`)

### Kernfunktionen im Screen

#### 1. Rangberechnung
Mit `calculateRankResult(...)` wird aus den aktuellen Eingabedaten ein Ergebnis erzeugt:

- `score`
- `rank`
- `oneRepMax`
- `normalizedLoad`
- `ageGroup`

#### 2. Muskelgruppen-Zusammenfassung
Mit `calculateMuscleGroupSummaries(...)` werden alle gespeicherten oder Demo-Einträge nach Muskelgruppen ausgewertet.

#### 3. Historienansichten
Die App unterstützt drei Verlaufsansichten:

- `latest` → neueste Einträge
- `best` → beste Einträge nach Score
- `muscle-groups` → gruppiert nach Muskelgruppe

#### 4. CRUD für Trainingseinträge
Einträge können:

- gespeichert
- bearbeitet
- gelöscht
- wiederhergestellt

werden.

#### 5. Satzpausen-System
Nach dem Speichern eines Satzes startet automatisch ein Rest-Timer. Der Timer zählt die verstrichene Pausenzeit in Echtzeit und zeigt einen Countdown auf Basis der geplanten Pause. Beim nächsten Speichern wird die tatsächliche Pausendauer mit dem Eintrag abgelegt.

Der Nutzer kann den Timer auch manuell starten, neu starten oder stoppen. Alternativ wird die manuell eingegebene Sekundenzahl als Pausenwert gespeichert.

#### 6. Übungsrang-Snapshots
Für jede Übung kann ein gemischter Rang berechnet werden:

- 50 % bester Eintrag
- 50 % neuester Eintrag

Das Ergebnis wird als `mixedScore` und `mixedRank` angezeigt.

## UI-Bereiche auf dem HomeScreen

### Hero-Bereich
Oben wird die App als Fitness-Ranking-MVP vorgestellt. Dort wird direkt der aktuelle Rang angezeigt.

### Persönliche Daten
Eingabefelder für:

- Alter
- Größe
- Körpergewicht
- Geschlecht

### Trainingsdaten
Eingabebereich für:

- Übung
- Gewicht
- Wiederholungen
- Geplante Satzpause (in Sekunden)

Zusätzlich gibt es Übungs-Chips zur schnellen Auswahl.

### Statistik-Karten
Drei `StatCard`-Komponenten zeigen:

- Strength Score
- Estimated 1RM
- Level

### Gespeicherter Übungsrang
Wenn Historie zur aktuellen Übung vorhanden ist, wird ein Snapshot angezeigt mit:

- Mixed Score
- Bester Score
- Neuester Score

### Bewertungslogik-Erklärung
Ein Abschnitt erklärt, wie die Bewertung aus Trainingsdaten entsteht.

### Muskelgruppen-Ränge
Zwei Körperansichten zeigen Muskelgruppen farblich markiert:

- Vorderseite
- Rückseite

Ein Tap auf eine Zone öffnet ein Detail-Modal.

### Satzpausen-Karte
Zwischen den Buttons „Ranking berechnen" und „Eintrag speichern" befindet sich eine dedizierte Pausenkarte mit:

- Großer Timer-Anzeige (Countdown oder geplante Pause)
- Statustext (z. B. „Läuft seit 0:45 · Ziel erreicht")
- Schaltflächen: „Timer starten / Neu starten" und „Timer stoppen"

Nach dem Speichern eines Satzes startet der Timer automatisch.

### Trainingsverlauf
Zeigt gespeicherte Einträge in verschiedenen Ansichten. Jeder Eintrag zeigt zusätzlich die gespeicherte Satzpause an (z. B. `Pause: 1:30`). Einträge können direkt bearbeitet oder gelöscht werden.

### Detail-Modal
Das Modal zeigt für eine Muskelgruppe:

- Rang
- Titel
- Beschreibung
- Anzahl erfasster Übungen
- benötigte Mindestanzahl

## Komponenten

### `src/components/InputField.tsx`

Wiederverwendbares Eingabefeld mit:

- Label
- TextInput
- optionalem Hilfetext
- konfigurierbarem Keyboard-Typ

### `src/components/StatCard.tsx`

Kleine Infokarte für Kennzahlen mit:

- Label
- Wert
- optionalem Hilfetext

### `src/components/MuscleBodyMap.tsx`

Visualisiert Muskelgruppen auf einer stilisierten Körperansicht.

Eigenschaften:

- Front- oder Back-Ansicht
- klickbare Muskelzonen
- farbige Darstellung pro Rang
- Anzeige des aktuellen Rangs in jeder Zone

## Datenlogik

### `src/data/rankRules.ts`

Diese Datei enthält die komplette Ranking-Logik.

### Enthaltene Typen

- `RankLevel`
- `GenderProfile`
- `ExerciseCategory`
- `ExerciseType`
- `AgeGroup`
- `ExerciseDefinition`
- `ExerciseInput`
- `RankResult`
- `MuscleGroupSummary`
- `RankVisual`
- `MuscleGroupDetail`
- `LoggedExerciseEntry`

### Enthaltene Daten

#### Altersgruppen
Die App nutzt definierte Altersgruppen mit Multiplikatoren. Dadurch wird Leistung altersabhängig normalisiert.

#### Schwellenwerte
Je nach Übungstyp und Geschlecht gelten unterschiedliche Schwellenwerte für:

- Novice
- Warrior
- Champion
- Master
- Titan

#### Rang-Visuals
Für jeden Rang sind visuelle Daten definiert:

- Titel
- Untertitel
- Farben
- Akzentfarbe
- Beschreibung

#### Muskelgruppen-Details
Jede Muskelgruppe hat:

- Titel
- Beschreibung
- Zuordnung zu Vorder- und Rückseite

#### Übungsdatenbank
Die App enthält eine feste Liste von Übungen mit:

- `id`
- `name`
- `category`
- `type`
- `difficulty`

Beispiele:

- Barbell Bench Press
- Deadlift
- Back Squat
- Pull-Up
- Overhead Press
- Ab Wheel Rollout

### Wichtige Funktionen

#### `getExerciseById(exerciseId)`
Liefert die Übungsdefinition zu einer ID.

#### `getAgeGroup(age)`
Ordnet ein Alter einer Altersgruppe zu.

#### `calculateRankResult(input)`
Herzstück der App. Diese Funktion:

1. lädt die Übung
2. berechnet geschätztes One-Rep-Max
3. berechnet normalisierte Last
4. wendet Altersfaktor an
5. ermittelt den Rang über Schwellenwerte

#### Berechnungsmodell
Die Berechnung nutzt:

- Trainingsgewicht
- Wiederholungen
- Körpergewicht
- Übungstyp
- Übungsschwierigkeit
- Altersfaktor
- Geschlechtsprofil

#### Muskelgruppen-Auswertung
Weitere Funktionen fassen mehrere Übungseinträge pro Muskelgruppe zusammen und vergeben daraus einen Muskelgruppen-Rang.

## Speicherung

### `src/data/trainingStorage.ts`

Diese Datei verwaltet die lokale Speicherung mit AsyncStorage.

### Storage-Key

```ts
const STORAGE_KEY = 'fitrank.trainingEntries.v1';
```

### Gespeicherte Struktur
Ein Eintrag enthält:

- `id`
- `exerciseId`
- `liftedWeight`
- `reps`
- `createdAt`
- `updatedAt`
- `restSeconds` – tatsächlich gespeicherte Pausendauer in Sekunden (optional)
- `restStartedAt` – ISO-Zeitstempel, wann der Timer gestartet wurde (optional)
- `restCompletedAt` – ISO-Zeitstempel, wann der Satz gespeichert wurde (optional)

### Wichtige Funktionen

#### `loadTrainingEntries()`
Lädt alle gespeicherten Einträge.

#### `addTrainingEntry(entry)`
Speichert einen neuen Eintrag. Akzeptiert optional `restSeconds`, `restStartedAt` und `restCompletedAt`.

#### `updateTrainingEntry(entryId, patch)`
Aktualisiert einen bestehenden Eintrag.

#### `deleteTrainingEntry(entryId)`
Entfernt einen Eintrag und gibt den gelöschten Datensatz zurück.

#### `restoreTrainingEntry(entry)`
Stellt einen zuvor gelöschten Eintrag wieder her.

#### `mapTrainingEntriesForView(entries, profile)`
Erweitert gespeicherte Rohdaten um berechnete Anzeigedaten wie:

- Übungsname
- Kategorie
- Score
- Rank
- One-Rep-Max
- `restSeconds` (aus dem gespeicherten Eintrag, Standard: 0)

#### `getLatestEntries(entries)`
Sortiert absteigend nach Erstellungsdatum.

#### `getBestEntries(entries)`
Sortiert nach bestem Score.

#### `groupEntriesByMuscle(entries)`
Gruppiert Einträge nach Muskelgruppe.

#### `getExerciseRankSnapshots(entries, profile)`
Berechnet pro Übung:

- besten Eintrag
- neuesten Eintrag
- gemischten Score
- gemischten Rang

## Theme und Styling

### `src/theme/colors.ts`

Zentrales Farbobjekt der App:

- `background`
- `surface`
- `surfaceAlt`
- `card`
- `primary`
- `secondary`
- `accent`
- `text`
- `textMuted`
- `border`
- `danger`

Das Design ist dunkel, kontrastreich und leicht game-inspiriert.

## Utilities

### `src/utils/format.ts`

Enthält Hilfsfunktionen zur Darstellung von Werten:

#### `formatDecimal(value)`
Formatiert Zahlen mit zwei Nachkommastellen.

#### `formatDuration(totalSeconds)`
Formatiert eine Sekundenanzahl als `M:SS`-String (z. B. `1:30`). Wird für die Satzpausen-Anzeige verwendet.

## Datenfluss der App

```mermaid
flowchart TD
    A[Benutzer gibt Profil- und Trainingsdaten ein] --> B[HomeScreen State aktualisiert sich]
    B --> C[calculateRankResult]
    C --> D[Score, Rank, 1RM, AgeGroup]
    B --> E[Eintrag speichern]
    E --> R[Rest-Timer startet automatisch]
    R --> T[Echtzeit-Countdown in Satzpausen-Karte]
    E --> F[AsyncStorage inkl. restSeconds, restStartedAt, restCompletedAt]
    F --> G[loadTrainingEntries]
    G --> H[mapTrainingEntriesForView]
    H --> I[Historie, Bestwerte, Muskelgruppen, Snapshots]
    I --> J[Anzeige in Cards, Verlauf und Body Map]
```

## Aktuelle Stärken der App

- klare MVP-Struktur
- spielerische Ranglogik
- visuelle Muskelgruppenübersicht
- lokale Persistenz
- editierbare Historie
- Satzpausen-System mit manuellem Input und automatischem Timer
- gute Basis für weitere Features

## Aktuelle Einschränkungen

- keine echte Navigation zwischen mehreren Screens
- keine Cloud-Synchronisierung
- keine Benutzerkonten
- keine Diagramme für Langzeitfortschritt
- Übungsauswahl noch simpel
- keine serverseitige Auswertung

## Sinnvolle nächste Schritte

1. bessere Übungsauswahl mit Suchfeld oder Dropdown
2. Fortschrittsdiagramme pro Übung
3. Onboarding für neue Nutzer
4. Export / Backup der Trainingsdaten
5. Benachrichtigung / Vibration wenn Satzpause abgelaufen ist
6. optional später KI-Coach oder Empfehlungen

## Relevante Dateien im Projekt

- `App.tsx`
- `src/screens/HomeScreen.tsx`
- `src/components/InputField.tsx`
- `src/components/StatCard.tsx`
- `src/components/MuscleBodyMap.tsx`
- `src/data/rankRules.ts`
- `src/data/trainingStorage.ts`
- `src/theme/colors.ts`
- `src/utils/format.ts`

## Kurzfazit

FitRank ist aktuell ein funktionsfähiges Fitness-Ranking-MVP mit lokaler Datenspeicherung, Rangberechnung und visuellem Muskelgruppen-Feedback. Die Codebasis ist sauber genug, um darauf direkt weitere MVP-Features aufzubauen.
