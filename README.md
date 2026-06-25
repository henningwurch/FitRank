# FitRank

FitRank is a cross-platform fitness app MVP built with React Native and Expo.

## Current status
- Expo + React Native + TypeScript project scaffolded
- Fitness ranking home screen implemented
- Training entries can be saved, edited, deleted, and restored
- Muscle group overview with rank visualization is included

## Goal
Users enter body data and exercise performance to receive a rank such as `Advanced` or `Master`.

## MVP Scope
- Enter age, height, body weight
- Enter exercise name, lifted weight, repetitions
- Calculate a rank based on simple strength score thresholds
- Show a premium, game-inspired results screen

## Planned Next Steps
- Rest timer / pause tracking
- Progress history per exercise
- AI coach chat for motivation and tips

## Requirements
- Node.js 20 LTS or newer
- npm bundled with Node.js
- Expo Go on Android or iPhone for device testing

## Local setup
1. Install Node.js if it is not available yet.
2. Install dependencies with `npm install`.
3. Run the type check with `npm run typecheck`.
4. Start the Expo development server with `npm run start`.
5. Open the project on Android or iPhone with Expo Go.

## VS Code task
A build task named `Typecheck FitRank` is available in `.vscode/tasks.json`.

## Notes
On the current machine, `npm` is not installed or not available in `PATH` yet. Because of that, dependency installation, compile checks, and app launch cannot run until Node.js is installed correctly.
