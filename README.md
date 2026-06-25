# FitRank

FitRank is a cross-platform fitness ranking MVP built with React Native, Expo, and TypeScript.

## Goal

Users enter profile data and training performance to receive a simple strength-based rank such as `Advanced` or `Master`.

## Current MVP status

- Expo + React Native + TypeScript app is scaffolded
- Training entries can be created, edited, deleted, and restored
- Rank calculation is based on exercise, body weight, reps, age, and gender
- Muscle group summaries and rank visualization are implemented
- History views for latest, best, and grouped entries are available
- Local persistence is handled with AsyncStorage

## Current app structure

- `App.tsx` currently shows a minimal Expo test screen
- `src/screens/HomeScreen.tsx` contains the main FitRank MVP screen logic
- `src/data/rankRules.ts` contains ranking and exercise rules
- `src/data/trainingStorage.ts` contains local storage and history helpers

## MVP scope

- Enter age, height, body weight, and gender
- Enter exercise, lifted weight, and repetitions
- Calculate a strength score and rank
- Show muscle-group-based rank summaries
- Save and manage training history locally

## Planned next steps

- Connect `App.tsx` to `HomeScreen`
- Add rest timer / pause tracking
- Add progress trends per exercise
- Improve onboarding and exercise selection UX

## Requirements

- Node.js 20 LTS or newer
- npm bundled with Node.js
- Expo Go on Android or iPhone for device testing

## Local setup

1. Install dependencies with `npm install`.
2. Run the type check with `npm run typecheck`.
3. Start the Expo development server with `npm run start`.
4. Open the project on Android or iPhone with Expo Go.

## Available scripts

- `npm run start` — starts Expo
- `npm run android` — starts Expo for Android
- `npm run ios` — starts Expo for iPhone simulator/macOS environments
- `npm run web` — starts Expo Web
- `npm run typecheck` — runs TypeScript without emitting files

## VS Code tasks

- `Typecheck FitRank`
- `Start FitRank`

## Notes

- On this machine, PowerShell can block `npm.ps1` because of execution policy.
- Use the existing VS Code tasks or `cmd /c npm ...` if needed.
