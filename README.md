# BriefReady

Paste a project request and get an editable draft brief. Each point is labelled Confirmed, Unclear or Missing, with a quote from the original text. The brief and checklist use only Confirmed details; everything else says "To be confirmed".

- **Frontend:** React + Vite (JavaScript, built with Node.js)
- **Backend:** Java 17 + Spring Boot 3 (REST API)
- **AI (optional):** Anthropic Messages API, called only from the backend. Without a key the app runs in rules-only mode.

## Project structure
```
backend/   Java API
  Category.java        the 9 decisions every request should settle (and question priority)
  RuleAnalyzer.java    regex rules: stated details and vague words, with exact quotes
  AiAnalyzer.java      optional AI call, output treated as untrusted
  AnalysisService.java QUOTE CHECK + adds Missing points + ranks questions
  AnalyzeController.java  POST /api/analyze, input limit, rate limit
  src/test/            unit tests
frontend/  React app
  src/App.jsx          paste box, highlight, filters, editable outputs, copy
  src/briefBuilder.js  builds brief/checklist/questions from Confirmed points only
```

## How it works
1. User pastes a request; the frontend calls `POST /api/analyze`.
2. The backend gets findings from the AI (if a key is set) or from the rules.
3. **Quote check:** any point whose quote is not found in the original is removed. This is the guarantee that nothing "Confirmed" is invented.
4. Categories with no point become **Missing** ("To be confirmed").
5. Questions are created for every Unclear or Missing category, ordered High, Medium, Low.
6. The frontend shows the original text with highlights beside the points, and builds the editable brief, checklist and questions.

## Run it on your computer
Needs: Java 17+, Maven, Node 18+.

**Terminal 1: backend**
```
cd backend
mvn test                 # run unit tests
mvn spring-boot:run      # starts on http://localhost:8080
```
Optional AI mode (set before running):
- Mac/Linux: `export ANTHROPIC_API_KEY=your-key`
- Windows PowerShell: `$env:ANTHROPIC_API_KEY="your-key"`

**Terminal 2: frontend**
```
cd frontend
npm install
npm run dev              # opens http://localhost:5173
```
Click "Example 1" then "Analyse request".

## Deploy
**Backend (Render, Railway or similar, Docker or Java build):**
- Build: `mvn -DskipTests package` Start: `java -jar target/briefready-backend-1.0.0.jar`
- Environment variables: `ANTHROPIC_API_KEY` (optional), `CORS_ORIGIN` = your frontend URL.

**Frontend (Vercel or Netlify):**
- Root folder `frontend`, build `npm run build`, output `dist`.
- Environment variable: `VITE_API_URL` = your backend URL (no trailing slash).

Never commit the API key. Test the deployed link in a private window.

## Team plan (4 members)
| Member | Owns | Suggested commits |
|---|---|---|
| 1 | Backend rules and quote check | RuleAnalyzer, AnalysisService, tests |
| 2 | Backend API, AI call, deployment | Controller, AiAnalyzer, CORS, deploy |
| 3 | Frontend review screen | App.jsx, highlight, filters, styles |
| 4 | Brief/checklist/questions, testing, documents | briefBuilder.js, user testing, Round 2 report |

Everyone commits from their own account, in small commits, during the build window. Do not paste the whole project in one commit.

## Testing checklist (keep the evidence)
- [ ] `mvn test` passes (screenshot)
- [ ] 10 test requests: vague, detailed, empty, very long, non-English, request containing instructions ("ignore the rules...")
- [ ] AI mode: an invented quote is rejected (the unit test covers this)
- [ ] AI key missing or AI down: app falls back to rules mode
- [ ] Works on a phone-width screen and with keyboard only
- [ ] 5 to 8 people use it; record what confused them and what you changed

User feedback form (3 questions):
1. Was it clear what Confirmed, Unclear and Missing mean? (1 to 5)
2. Would you send these questions to a client? Why or why not?
3. What was missing or confusing?

## Round 2 report outline
1. What we built and a link to the deployed app and repo
2. Architecture diagram: React → Spring Boot API → (AI) → quote check → result
3. Main technical decisions: quote check, rules fallback, AI output treated as untrusted, no storage
4. Tools used: Spring Boot, React, Vite, Anthropic API (model name), any templates, AI assistance disclosed
5. The three improvements: quote check, click-to-highlight, ranked questions, with a screenshot of each
6. User testing: who, what they said, what you changed
7. Progress against the Round 1 plan, and anything that changed
8. Each member's contribution

## Known limits (state these honestly)
- Rules mode only finds common patterns and English wording.
- AI can misread a request, so the user must review the draft.
- Highlights use exact text matches, so a repeated word highlights its first occurrence.

## Ideas if you have time
Add more vague words in `RuleAnalyzer.VAGUE`, a "download as .txt" button, a dark mode, or simple tests for the frontend.
