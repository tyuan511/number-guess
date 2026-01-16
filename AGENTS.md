# Repository Guidelines

## Project Structure & Module Organization
- `src/main.jsx` boots the React app and renders `App`.
- `src/App.jsx` contains the main UI and game state for the number-guess flow.
- `src/workers/solver.worker.js` runs the solver logic in a Web Worker.
- `src/utils/gameLogic.js` holds pure helper functions for feedback and candidate generation.
- `src/index.css` imports Tailwind; `src/assets/` stores app images.
- `public/` is for static assets; `dist/` is the Vite build output.

## Game Logic Overview
- The user thinks of a 4-digit number using digits 0-9 (leading zeros allowed).
- The UI proposes a guess and the user returns a feedback count for exact matches (correct digit and position).
- The solver filters remaining candidates by matching the exact feedback count, then generates the next guess.
- The loop continues until the feedback count is 4, which ends the game.

## Build, Test, and Development Commands
- `npm install` installs dependencies.
- `npm run dev` starts the Vite dev server with HMR.
- `npm run build` creates a production build in `dist/`.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint against `*.js` and `*.jsx`.

## Coding Style & Naming Conventions
- Use ES modules and JSX in `src/`.
- Follow existing formatting (2-space indentation, no tabs).
- Components use PascalCase (e.g., `App`), hooks and utilities use camelCase.
- Worker entry points end with `.worker.js` and live under `src/workers/`.
- Keep UI strings consistent with the existing Chinese copy.

## Testing Guidelines
- No test framework is configured yet.
- If adding tests, prefer Vitest and name files `*.test.jsx` or `*.test.js`, colocated near the code or in `src/__tests__/`.

## Commit & Pull Request Guidelines
- No Git history is present in this workspace; use concise, imperative commit subjects (e.g., "Add solver fallback").
- PRs should include a clear summary, testing notes (`npm run lint`, `npm run build`), and screenshots/GIFs for UI changes.

## Configuration & Architecture Notes
- Vite config lives in `vite.config.js` and ESLint in `eslint.config.js`.
- The solver runs off the main thread; keep heavy computation in the worker and UI updates in React state.
