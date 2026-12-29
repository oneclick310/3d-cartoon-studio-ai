# 3D Cartoon Studio AI 🎬🦜✨

**ស្ទូឌីយោផលិតគំនូរជីវចល 3D AI ពេញលេញ (ភាសាខ្មែរ & English · Mobile-First PWA សម្រាប់ iPhone, iPad និងកុំព្យូទ័រ)**

An end-to-end, beginner-friendly 3D cartoon story & video production web application built with React 19, TypeScript, Three.js, React Three Fiber, Web Audio API, MediaRecorder API, and IndexedDB — **100% free core with no paid API keys required**.

## មុខងារពេញលេញ (Complete Studio Modules)
1. **Main Dashboard** — Welcome hub, KPI metrics (Total Projects, Completed Videos, Characters Library, Story Library), Production Progress bar, Recent Projects (Create, Rename, Open, Duplicate, Backup, Delete with confirmation), Character & Story previews, Quick Start Guide, and Device Diagnostics.
2. **AI Story Generator (7 Sections)** — Supports 8 genres (Adventure, Comedy, Fantasy, Family, Educational, Animal Stories, Friendship, Moral Stories), target audience, 5–10 min duration, 4 story structures, Title Generator, bilingual Khmer & English output, individual section regeneration, clearly labeled Demo Mode vs connected AI adapter, unlimited long script splitter, and AI JSON bridge.
3. **3D Character Creator & Character Consistency System** — Supports 9 species (Parrot, Bird, Human, Cat, Dog, Bunny, Bear, Fantasy Creature, Robot) with live 3D preview, full identity/consistency sheet (Character ID, appearance, color palette, clothing, accessories, facial features, voice, backstory, Reference Image capture/upload, Reusable Master Prompt) and **Design Lock** so character details never drift between scenes.
4. **Character Reference Library** — Browse characters, lock/unlock designs, copy Master Prompts, add to cast, duplicate, delete, and import free `.GLB` 3D models (CC0, ≤15MB).
5. **Scene Generator & Editor** — Scene number, title, location, time of day, actors, actions, facial expressions, camera angle & movement, lighting, background, mood, transitions, dialogue/narration, reordering, adding, deleting, and prompt regeneration.
6. **Image Prompt & Image-to-Video Prompt Studio** — Automatically injects locked Character Consistency blocks into every scene's Image Prompt (with aspect ratio `16:9` / `9:16` / `1:1`, visual style, negative prompt) and Image-to-Video animation prompt (subject, facial, body, camera, environmental movement, speed, transition, duration, negative instructions) with one-click Copy buttons.
7. **Visual Storyboard** — Scene cards with uploaded images or 3D snapshots, character lock badges, dialogue, prompt quick-copy, scene reordering, and an interactive Full Story Sequence Preview player.
8. **Khmer Voice & Dialogue Studio** — Khmer & English character-specific dialogue lines, narration, `.SRT` subtitles, copyable voice scripts, honest Khmer TTS status notice, plus real microphone voice recording, 5 Web Audio cartoon voice effects, Auto Lip-Sync, procedural BGM, and SFX.
9. **Video Production Workspace & 3D Timeline** — Honest Production Planner with real IndexedDB file uploads (Images, Video clips, Voice-over audio), live media previews, transitions, production progress, and 3D keyframe timeline.
10. **Export Center & 3D Stage Video Recorder** — Export Story Scripts (`.txt` / printable PDF with Khmer font), Scene Lists (`.json`), Image Prompts (`.txt`), Video Prompts (`.txt`), Subtitles (`.srt`), Storyboards (PDF / offline `.html`), Uploaded Assets downloads, Project Backups (`.3dcs.json`), external video editor assembly guide (CapCut / iMovie / DaVinci Resolve), PLUS live on-device 3D WebGL stage MP4/WebM capture.
11. **Settings & Modular AI Providers** — Language, default aspect ratio (`16:9`, `9:16`, `1:1`), default 3D cartoon style, default duration, modular AI Provider Adapters (Demo Mode, optional Gemini API via `VITE_GEMINI_API_KEY` or user settings, OpenAI-compatible endpoints) with honest status indicators, export preferences, and local data management.
12. **Built-in Sample Project: "The Brave Green Parrot"** — Auto-seeded 8-scene (~6 min) bilingual adventure starring Kiki, a locked adorable green parrot with bright green feathers, yellow chest, small orange beak, and expressive large eyes.

## Local Development
```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

Optional environment variable (see `.env.example` — never required for core usage):
```bash
VITE_GEMINI_API_KEY=your_optional_free_tier_key
```

## Free Deployment for iPhone (PWA)
1. **Cloudflare Pages** or **Vercel**: Connect the GitHub repo `oneclick310/3d-cartoon-studio-ai`, build command `npm run build`, output directory `dist`.
2. Open the deployed HTTPS URL in **Safari on iPhone** → tap **Share → Add to Home Screen**.
