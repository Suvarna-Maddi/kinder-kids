# Kinder Kids Space (`kinderkidsspace.in`) — Complete Workspace & Codebase Analysis

> **Workspace:** `c:\Users\SIDDARTHA\Downloads\kinder_updtaed\kinder-kids`  
> **Package Name:** `tanstack_start_ts`  
> **Domain / Homepage:** `https://kinderkidsspace.in`  
> **Generated:** 2026-12-07

---

## 1. Project Motive & Overview

**Kinder Kids Space** is a dual-audience educational web platform built with **TanStack Start**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **Firebase**, and **Razorpay**:

1. **Early Childhood & Primary Learning (K–5):**
   - Interactive modules for English Alphabets (`A–Z`, `a–z` with stroke-by-stroke SVG/Canvas tracing), Numbers (`0–9` & counting), Telugu (*Achulu* vowels & *Hallulu* consonants with audio pronunciation & tracing), Math, Multiplication Tables, Shapes, Spelling, Solar System, PlayZone memory/matching games, and a gamified Rewards/Badges/Streak system.
2. **3D Virtual Science Labs (Kids & Intermediate Class 11–12):**
   - **VirtualLabs (`src/features/VirtualLabs/`):** A 3D Science Center atrium (`ScienceCenter3D`) with 6 wings (Chemistry, Physics, Biology, Space, Environment, Math) + 2D Nature simulations, featuring interactive Three.js experiments (Volcano, States of Matter, Acids & Bases, Color Mixing, Density Tower, Dissolving, Mixtures, Circuit Builder, etc.) with multilingual support (`en`, `te`, `hi`), XP/Stars, and badges.
   - **IntermediateLabs (`src/features/IntermediateLabs/`):** A full Class 11 & 12 / Intermediate 1st & 2nd Year Practical Lab platform aligned to **CBSE (NCERT)**, **TGBIE (Telangana)**, and **BIEAP (Andhra Pradesh)** curricula, covering **144 Master Experiments** (135 NCERT + 9 state-board unique) across Physics, Chemistry, Biology (Botany & Zoology), complete with 3D apparatus, regression graphs, viva voce, observation tables, and an Admin CMS.

---

## 2. Tech Stack & Architecture

- **Framework & Routing:** `@tanstack/react-start` + `@tanstack/react-router` (file-based routing in `src/routes/`, auto-generated `src/routeTree.gen.ts`) + `@tanstack/react-query`.
- **Build & Deployment:** `vite` + `@lovable.dev/vite-tanstack-config` + `nitro`, deployed via `vercel.json` (`.output/public` + `api/*.js` Vercel Serverless Functions).
- **Styling & Animation:** Tailwind CSS v4 (`src/styles.css`), `shadcn/ui` (46 primitives in `src/components/ui/`), `framer-motion`, `gsap`, `canvas-confetti`, `lucide-react`.
- **3D & Visualization:** `three` (WebGL procedural scenes, custom GLSL shaders, OrbitControls, raycasting), `recharts`, custom SVG engines.
- **Auth & Database:** Firebase Authentication (email/password + email verification) & Cloud Firestore (`users/{uid}`, `payments/{orderId}`, `firestore.rules`) with offline multi-tab persistence.
- **Payments:** Razorpay Checkout (`src/lib/razorpay.ts`) backed by `/api/create-order`, `/api/verify-payment`, `/api/check-subscription`, and `/api/webhook`.
- **Audio & Speech:** Web Speech API (`src/lib/tts.ts`), Web Audio API procedural sound synthesis (`src/lib/sounds.ts`, `VirtualLabs/utils/soundEffects.ts`), and pre-generated Telugu MP3s (`public/sounds/telugu/`).

---

## 3. Root Configuration, Scripts & `api/`

### 3.1 Root Files
| File | Purpose |
|---|---|
| `package.json` | Manifest (`tanstack_start_ts`), scripts (`dev`, `build`, `lint`, `format`, `deploy`), React 19, TanStack Start/Router/Query, Three.js, Firebase, Razorpay, MySQL2. |
| `tsconfig.json` | TypeScript `ES2022`, `react-jsx`, `strict: true`, `@/*` -> `./src/*`. |
| `vite.config.ts` | Uses `@lovable.dev/vite-tanstack-config`, sets `tanstackStart.server.entry = "server"`, proxies `/edge-tts-ws` and `/google-tts`. |
| `vercel.json` | `installCommand: "npm install --legacy-peer-deps"`, `buildCommand: "npm run build"`, `outputDirectory: ".output/public"`, headers for `sitemap.xml` and `robots.txt`. |
| `firestore.rules` | Protects `/users/{userId}` (owner-only read/create/update; blocks client from setting `isPremium`/`premiumUnlocked`), `/leaderboards`, `/achievements`, `/rewards`, `/subscriptions`. |
| `eslint.config.js` | ESLint v9 flat config (TS + React Hooks + React Refresh + Prettier; forbids `"server-only"`). |
| `.prettierrc` / `.prettierignore` | `printWidth: 100`, `semi: true`, `singleQuote: false`, `trailingComma: "all"`. |
| `.gitignore` | Ignores `node_modules`, `.output`, `.env*`, and `public/references/intermediate/**/*.pdf` (Cloudflare 25 MiB limit). |
| `AGENTS.md` | Lovable Git sync rules: never rewrite pushed git history. |
| `bunfig.toml` | 24h `minimumReleaseAge` supply-chain guard (excluding `@lovable.dev/*` packages). |
| `components.json` | `shadcn/ui` config (`new-york`, `slate`, `lucide`, `src/styles.css`). |
| `init-db.js` | Standalone legacy/local MySQL (`localhost:3307`, `kinderkidsspace`) `users` table setup script. |
| `fetch_audio.cjs` | One-off script downloading 10 Telugu consonant/word MP3s from Google Translate TTS. |
| `generateAudio.ts` | Batch-generates Telugu vowel/consonant/word MP3s in `public/sounds/telugu/` from `src/data/teluguData.ts`. |
| `generateImages.cjs` | Scans `src/assets/` and generates `src/lib/images.ts` (`IMG_MAP`). |

### 3.2 `api/` Serverless Endpoints (Vercel)
| Endpoint | Method(s) | Purpose & Env Vars |
|---|---|---|
| `api/check-subscription.js` | `GET`, `POST` | Checks `users/{userId}` `isPremium` & `subscriptionExpiryDate`; auto-revokes expired subscriptions in Firestore. (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) |
| `api/create-order.js` | `POST` | Creates Razorpay order (`amount * 100` paise). (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) |
| `api/verify-payment.js` | `POST` | Verifies HMAC-SHA256 Razorpay signature, atomically writes `payments/{orderId}` and unlocks `isPremium: true` on `users/{userId}` via Firestore transaction. (`FIREBASE_*`, `RAZORPAY_KEY_SECRET`) |
| `api/virtual-labs-progress.js` | `GET`, `POST` | Reads/writes `virtualLabsProgress` (`completedExperiments`, `unlockedBadges`, `totalXp`, `totalStars`) and increments user `stars`. (`FIREBASE_*`) |
| `api/webhook.js` | `POST` | Verifies `x-razorpay-signature` via `RAZORPAY_WEBHOOK_SECRET` and returns `200 { status: "ok" }` (event processing placeholder). |

### 3.3 `public/references/intermediate/`
- `official_source_manifest.json`: Registry of 14 verified TGBIE (10) & BIEAP (4) PDFs + 8 unavailable targets.
- `official_manual_inventory.md`: Audit inventory & 15M/30M practical exam marking schemes.
- `TGBIE_experiment_catalogue.md`: TGBIE Class 11 & 12 experiment catalogue.
- `BIEAP_experiment_catalogue.md`: BIEAP 1st & 2nd Year experiment catalogue.
- `NCERT_TGBIE_BIEAP_mapping.md`: Cross-board mapping of 135 NCERT masters vs 103 TGBIE & 155 BIEAP entries (88 direct reuse, 38 adaptations, 12 new modules).

---

## 4. `src/` Core, Routes, Hooks & Data

### 4.1 `src/` Root
- `src/router.tsx`: `getRouter()` creating TanStack Router with `QueryClient` context, `scrollRestoration: true`, `defaultPreload: "intent"`.
- `src/routeTree.gen.ts`: Auto-generated route tree for all 16 routes under `__root__`.
- `src/server.ts`: Custom SSR `fetch` wrapper catching `h3` swallowed 500s via `error-capture.ts` and rendering `error-page.ts`.
- `src/start.ts`: TanStack Start `errorMiddleware` returning `renderErrorPage()` on unhandled server errors.
- `src/styles.css`: Tailwind v4 + Google Fonts (`Fredoka`, `Nunito`, `Baloo 2`, `Poppins`), kid-friendly HSL tokens, custom animations (`animate-bounce-in`, `animate-wiggle`, `animate-float`, `animate-confetti`, `animate-marquee`), and hidden scrollbars.

### 4.2 `src/routes/` (18 Files)
- `__root.tsx`: HTML shell, SEO/JSON-LD (`Organization`, `WebSite`), GTM/GA4 placeholders, `QueryClientProvider`, `TooltipProvider`, `<Layout>`, `NotFoundComponent`, `ErrorComponent`.
- `index.tsx` (`/`): Landing page (`@/features/Index`).
- `login.tsx` (`/login`): Firebase Auth sign-in, email verification check + 60s resend cooldown, password reset, admin shortcuts (`admin`/`admin` and `kinderkidsspace@gmail.com`).
- `signup.tsx` (`/signup`): Firebase Auth registration + Firestore `users/{uid}` initialization + verification email + immediate `signOut`.
- `dashboard.tsx` (`/dashboard`): Kid-friendly dashboard with responsive sidebar/bottom nav, `useProgress()` stats, 9-card activity grid, Continue Learning, Daily Quests, and earned badges.
- `profile.tsx` (`/profile`): Avatar, username, stars, streak, and sign-out.
- `telugu.tsx` (`/telugu`): Telugu *Achulu* & *Hallulu* cards, MP3 + `te-IN` SpeechSynthesis fallback, and `<FreeDrawPad />` tracing modal.
- Lazy-loaded feature routes: `/alphabets`, `/numbers`, `/math`, `/tables`, `/shapes`, `/spelling`, `/solarsystem`, `/playzone`, `/rewards`, `/virtuallabs`.

### 4.3 `src/hooks/` & `src/data/`
- `src/hooks/use-mobile.tsx`: `useIsMobile()` (`< 768px` via `matchMedia`).
- `src/data/teluguData.ts`: `TeluguLetter` interface, `vowels` (15), `consonants` (36).

---

## 5. `src/lib/` & `src/components/`

### 5.1 `src/lib/` (17 Files)
- `auth-client.ts`: `useAuth()` hook wrapping `onAuthStateChanged`, Firestore user profile, and `/api/check-subscription` check.
- `firebase.ts`: HMR/SSR-safe Firebase App, Auth (`browserLocalPersistence`), and Firestore (`persistentMultipleTabManager`).
- `progress.ts`: `useProgress()` reactive store synced with Firestore `users/{uid}` via `onSnapshot` and `updateDoc`; manages stars, coins, streaks, badges, and premium status.
- `settings.ts`: `useSettings()` persisted in `localStorage` (`lp.settings.v1`), clamping `speechRate` to `[0.55, 0.8]`.
- `tts.ts`: Queued Web Speech API engine (`speak`, `speakAsync`, `speakSequence`, `replayLast`, `praise`, `retryHint`) with girl/boy voice profiles.
- `sounds.ts`: Web Audio API synthesized SFX (`playClick`, `playSuccess`, `playError`, `playPop`).
- `speechEngine.ts`: `speakLanguage()` using Google Translate TTS audio.
- `glyphs.ts`: Stroke paths, start points, and spoken guidance for `A–Z`, `a–z`, `0–9`, plus `LETTER_WORDS` / `LOWERCASE_WORDS`.
- `images.ts`: `IMG_MAP` mapping ~160 vocabulary/planet/Telugu keys to `@/assets/*.png`.
- `numberWords.ts`: `numberToWords()` / `sayNumber()` up to billions.
- `quizEngine.ts`: `shuffle`, `createQuizDeck`, `makeUniqueGenerator`, `makePersistentUniqueGenerator`, `createPersistentQuizDeck`, `sampleUnique`.
- `razorpay.ts`: `loadRazorpayScript()` + `initiatePayment()`.
- `solarSystemData.ts`: `SOLAR_SYSTEM` (Sun + 8 planets) & `UNLOCKABLES` (7 space objects).
- `error-capture.ts`, `error-page.ts`, `lovable-error-reporting.ts`, `utils.ts` (`cn`).

### 5.2 `src/components/` (17 Custom + 46 `ui/` Primitives)
- **Top-level:** `Layout.tsx` (auth route guard, sticky navbar, `FloatingParticles`, footer, modals), `CategoryHero.tsx`, `SubscriptionModal.tsx` (₹49/mo Razorpay checkout), `PremiumPopup.tsx` (confetti celebration), `PremiumBadgeModal.tsx`.
- **Learning (`src/components/learning/`):** `CardFace.tsx`, `FreeDrawPad.tsx` (pixel-overlap accuracy grading), `LazyImage.tsx`, `MemoryEngine.tsx`, `MissingMemoryEngine.tsx`, `NumberTypesSection.tsx`, `NumberTypeView.tsx`, `PairMatchMemory.tsx`, `SettingsBar.tsx`, `StrokeWriter.tsx` (CSS `stroke-dashoffset` + `speakAsync` sync), `TracePad.tsx` (SVG path sampling + pointer coverage), `WordImage.tsx`.
- **UI (`src/components/ui/`):** 46 standard `shadcn/ui` primitives (Radix UI, `recharts`, `embla-carousel-react`, `cmdk`, `vaul`, `sonner`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`).

---

## 6. `src/features/VirtualLabs/` (72 Files)

- **Core:** `VirtualLabsRoot.tsx` (switches `"landing" | "existing_3d" | "intermediate"`, syncs `?section=&lab=&exp=`), `types.ts`, `data/labsData.ts` (`LABORATORIES`, `ALL_BADGES`), `utils/soundEffects.ts` (`sounds`), `utils/voiceNarrator.ts` (`narrator`).
- **Shell & Common:** `ScienceCenter3D.tsx` (procedural Three.js atrium with 6 portals & GSAP walk-in/out), `LabOverviewScreen.tsx`, `ExperimentWorkspace.tsx`, `HUDOverlay.tsx`, `MascotGuide.tsx`, `QuizModal.tsx`, `RewardModal.tsx`, `BadgesDrawer.tsx`, `AdminLabsModal.tsx`, `LabEnvironment3D.tsx`, plus 10 `common/` components.
- **Dedicated 3D Experiments (`components/experiments/`):**
  - `AcidsBases/` (3 files): 7 test tubes, Universal Indicator dropper, litmus strip, pH 1–14.
  - `Circuit/` (3 files): 4 activities, Ohm's law telemetry, Edison bulb, rheostat, multimeter.
  - `ColorMix/` (8 files): 44-color RYB palette, drag-and-drop 10 mL pipette, 50mL–Infinity beakers.
  - `Density/` (5 files): 5 activities, Archimedes claw tank, digital scale, liquid layers tower.
  - `Dissolving/` (8 files): 5 modes, macroscopic + microscopic H₂O/ion/sucrose view.
  - `Mixtures/` (5 files): 4 stations (Mix, Filtration, Sieving, Evaporation).
  - `StatesOfMatter/` (5 files): 5 activities + 125-instance molecular chamber.
  - `Volcano/` (2 files): Custom GLSL FBM magma shaders, 8 terrain-hugging lava rivers, ballistic spatter, CO₂ plume.
- **Category Simulations (`components/simulations/`):** `ChemistrySimulations.tsx`, `PhysicsSimulations.tsx`, `BiologySimulations.tsx`, `SpaceSimulations.tsx`, `EnvironmentSimulations.tsx`, `MathSimulations.tsx`, `NatureSimulations.tsx`.

---

## 7. `src/features/IntermediateLabs/` (144 Files)

- **Context & Types:** `types/intermediate.ts`, `context/IntermediateContext.tsx` (`IntermediateProvider`, `useIntermediateLabs` with URL & `localStorage` sync).
- **Data (`data/`):** `sampleBoards.ts` (CBSE, TGBIE, BIEAP), `masterExperiments.ts` (144 total: 135 NCERT + 9 state-unique), `ncertPhysics11Masters.ts` (17), `ncertPhysics12Masters.ts` (18), `ncertChemistry11Masters.ts` (16), `ncertChemistry12Masters.ts` (20), `ncertBiology11Masters.ts` (34), `ncertBiology12Masters.ts` (30), `stateBoardUniqueMasters.ts` (9), `boardMappings.ts`.
- **Navigation & CMS (`components/`):** `IntermediateLabsRoot.tsx`, `VirtualLabsLanding.tsx`, `BoardSelector.tsx`, `ClassSelector.tsx`, `SubjectSelector.tsx`, `ExperimentCatalogue.tsx`, `ExperimentDetailPreview.tsx`, `StudentDashboard.tsx`, `AdminDashboard.tsx`.
- **Shared Frameworks (`framework/`):**
  - Physics: `ExperimentLayout.tsx`, `ThreeLabCanvas.tsx`, `PhysicsGraphEngine.tsx` (least-squares regression + $R^2$), `PhysicsLabShell.tsx`, `types.ts` (14-section NCERT structure).
  - Chemistry: `chemistryEngines.ts` (26 math/equilibrium/kinetics/calorimetry/electrochemistry functions), `chemistryApparatus3D.ts` (19 Three.js builders), `ChemistryLabShell.tsx`, `InteractiveTitrationWorkbench.tsx`, `SystematicSaltAnalysisWorkbench.tsx`.
  - Biology: `biologyTypes.ts`, `biologyMeshes.ts`, `Biology3DViewport.tsx`, `bioSpecBuilder.ts`, `BiologyLabShell.tsx`, plus 7 configurable 3D engines (`MicroscopyWorkbench3DLab`, `PlantPhysiology3DLab`, `BiochemistryWetLab3D`, `BotanyDissection3DLab`, `ZoologyAnatomy3DLab`, `GeneticsPedigree3DLab`, `EcologyField3DLab`).
- **Experiments (`experiments/`):**
  - `VernierCallipers/` (10 files): Flagship standalone 3D Vernier Callipers module.
  - `physics11/` (21 files): `physics11Registry.ts` + 4 batch engines + `Exp02`–`Exp17`.
  - `physicsState/` (4 files): `ExpApparentExpansion`, `ExpArchimedesRD`, `ExpMagneticFieldLines`, `ExpTangentGalvanometer`.
  - `physics12/` (23 files): `physics12Registry.ts` + `AnalogMeterGauge` + 3 engines (`elec`, `optics`, `semi`) + `Exp01`–`Exp18`.
  - `chemistry11/` (17 files): `chemistry11Registry.ts` + `Exp01`–`Exp16` (named exports only).
  - `chemistry12/` (21 files): `chemistry12Registry.ts` + `Exp01`–`Exp20` (named exports only).
  - `biology11/` (3 files): `biology11Registry.ts`, `Bio11Exp01CompoundMicroscope.tsx`, `Biology11LabRenderer.tsx`.
  - `biology12/` (2 files): `biology12Registry.ts`, `Biology12LabRenderer.tsx`.

---

## 8. Notable Architectural Findings & Gaps

1. **Duplicate/Missing Entries in `VirtualLabs/data/labsData.ts`:**
   - `biology`, `space`, and `environment` labs each contain a duplicate `chem-mixtures` entry.
   - `chem-dissolving` (`experiments/Dissolving/`) is wired in `ChemistrySimulations.tsx` but missing from `LABORATORIES` in `labsData.ts`.
   - `"nature"` has badges and `NatureSimulations.tsx` (`nat-butterfly-lifecycle`, `nat-animal-habitats`), but no lab entry in `LABORATORIES` or portal in `ScienceCenter3D.tsx`.
2. **Missing `SoundSynthesizer` Methods in `VirtualLabs/utils/soundEffects.ts`:**
   - `playZap()`, `playError()`, and `playTone()` are called by several Physics/Environment/Quiz components, whereas `SoundSynthesizer` defines `playElectricSpark()`, `playWarning()`, and `playFrequencyTone()`.
3. **Webhook Placeholder (`api/webhook.js`):**
   - Verifies Razorpay webhook signatures and logs `req.body.event`, but does not yet mutate Firestore.
4. **Legacy Script (`init-db.js`):**
   - Hardcoded local MySQL setup script (`localhost:3307`) unused by the active Firebase/Vercel runtime.
