# QuickChat — Frontend

React/Vite application with real-time chat, authentication, group/social pages, tasks, saved items, notifications, settings and profile routes. Zustand manages application state.

## Project structure

- `index.html` — Page entry point
- `public/` — Static assets
- `src/` — Application source

## Run locally

Install Node.js and npm. Use the repository's existing lockfiles and configure any required services before starting.


```bash
git clone https://github.com/sumitkshatrya/Chat-App-frontend.git
cd Chat-App-frontend
```
### Application


```bash
npm install
npm run dev
```
Available checks: `npm run build`, `npm run lint`, `npm run preview`.

Configure the API base URL in the existing client API service before testing against a locally running backend. Do not include secrets in browser code.

## Technology

`react` · `react-router-dom` · `vite` · `zustand` · `tailwindcss`

## Verification

Pair with [Chat-App-backend](https://github.com/sumitkshatrya/Chat-App-backend); log in with a test account, send a message and verify protected route and loading behavior.

The commands above are defined by the repository. Build and runtime results should be checked in the target environment before deployment.

## Maintenance

Keep changes focused, document configuration requirements, and follow the [commit and review conventions](https://github.com/sumitkshatrya/sumitkshatrya/blob/main/CONTRIBUTING.md). Report reproducible bugs through the repository's issue tracker without including credentials or personal data.
