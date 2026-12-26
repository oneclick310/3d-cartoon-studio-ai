# 3D Cartoon Studio AI 🎬✨

**ស្ទូឌីយោបង្កើតគំនូរជីវចល 3D លើ iPhone ដោយឥតគិតថ្លៃ ១០០% (Mobile-First PWA)**

A free, open-source, mobile-first 3D cartoon animation creation studio designed for iPhone (iOS Safari / PWA), built with React, TypeScript, Three.js, React Three Fiber, WebGL, Web Audio API, MediaRecorder API, and IndexedDB.

## ម៉ូឌុលទាំង ១០ (All 10 Modules)
1. **Dashboard** — គ្រប់គ្រងគម្រោងក្នុង IndexedDB, នាំចេញ/នាំចូល Backup (`.3dcs.json`), និងត្រួតពិនិត្យសមត្ថភាពឧបករណ៍
2. **AI Story Generator** — បង្កើតសាច់រឿង ៥–១០ នាទី Offline (១០០% ឥតគិតថ្លៃ) + ស្ពាន AI Prompt → JSON
3. **3D Character Creator** — បង្កើតតួអង្គ 3D ដើម (៥ ប្រភេទ, មុខ, សក់, សម្លៀកបំពាក់, គ្រឿងតុបតែង, ចលនាព្រិចភ្នែក)
4. **Character Library** — ឃ្លាំងតួអង្គ 3D + នាំចូលគំរូ `.GLB` ឥតគិតថ្លៃ (CC0, ≤15MB)
5. **3D Environment Creator** — ៦ ពិភព 3D, ៤ ពេលវេលា (ព្រឹក/ថ្ងៃ/ល្ងាច/យប់) និង ១០ វត្ថុតុបតែង
6. **Scene Editor** — បំបែករឿងជាឈុតខ្លីៗ, ប្តូរទីតាំងតួអង្គ និងមុំ/ចលនាកាមេរ៉ា
7. **Character Animation Studio** — ៩ ចលនារាងកាយ (ដើរ រត់ លោត បក់ដៃ រាំ អង្គុយ និយាយ អបអរ) + ទឹកមុខ ៦ បែប
8. **Voice & Audio Studio** — ថតសំឡេងខ្មែរផ្ទាល់, ៥ បែបផែនប្តូរសំឡេងគំនូរជីវចល, **Auto Lip-Sync**, និងភ្លេង/SFX ឥតគិតថ្លៃ
9. **Timeline Editor** — Playhead Scrubber, Keyframes និងខ្សែសំឡេង
10. **Video Export Studio** — ថតវីដេអូ `16:9` / `9:16` / `1:1` (`720p` / `1080p`) ជា MP4/WebM តាមឈុត ឬផ្គុំរឿងទាំងមូល មានអក្សររត់

## ដាក់ឱ្យដំណើរការដោយឥតគិតថ្លៃ (Free Deployment on iPhone)
### ជម្រើសទី ១៖ Cloudflare Pages (ណែនាំ — ឥតគិតថ្លៃគ្មានដែនកំណត់ Bandwidth)
1. ចូល https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. ជ្រើស Repository `3d-cartoon-studio-ai`
3. Build command: `npm run build` • Output directory: `dist`
4. ចុច **Save and Deploy** → បើក Link លើ Safari → ចុច **Share → Add to Home Screen**!

### ជម្រើសទី ២៖ Vercel (ឥតគិតថ្លៃ)
1. ចូល https://vercel.com/new → ភ្ជាប់ GitHub → ជ្រើស `3d-cartoon-studio-ai`
2. ចុច **Deploy** (Vercel ស្គាល់ Vite ដោយស្វ័យប្រវត្តិ)។

## Local Development
```bash
npm install
npm run dev
npm run build
```
