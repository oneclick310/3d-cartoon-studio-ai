import type { AppLanguage, StudioModuleId } from '../types/project';

export interface TranslationSet {
  appName: string;
  appSubtitle: string;
  phaseBadge: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDesc: string;
  newProject: string;
  importBackup: string;
  pwaGuideTitle: string;
  pwaGuideBody: string;
  pwaInstalledBadge: string;
  projectsHeading: string;
  projectCount: (count: number) => string;
  emptyTitle: string;
  emptyDesc: string;
  createFirstProject: string;
  openStudio: string;
  scenesCount: (count: number) => string;
  minutesTarget: (mins: number) => string;
  duplicate: string;
  exportBackup: string;
  delete: string;
  deleteConfirm: (title: string) => string;
  diagnosticsTitle: string;
  diagnosticsRefresh: string;
  diagWebGL: string;
  diagStorage: string;
  diagVideo: string;
  diagPwa: string;
  supported: string;
  unsupported: string;
  installed: string;
  browserTab: string;
  modalNewTitle: string;
  fieldTitle: string;
  fieldTitlePlaceholder: string;
  fieldDesc: string;
  fieldDescPlaceholder: string;
  fieldAspect: string;
  fieldResolution: string;
  fieldDuration: string;
  aspect169: string;
  aspect916: string;
  aspect11: string;
  res720Hint: string;
  res1080Hint: string;
  cancel: string;
  create: string;
  backToDashboard: string;
  autoSaved: string;
  sceneLabel: (index: number, total: number) => string;
  addScene: string;
  scenePanelTitle: string;
  scenePanelHint: string;
  touchHint: string;
  resetCamera: string;
  showFrameGuide: string;
  upcomingTitle: (moduleName: string) => string;
  upcomingBody: (phaseNum: number) => string;
  upcomingPromise: string;
  toastCreated: string;
  toastDeleted: string;
  toastDuplicated: string;
  toastExported: string;
  toastImported: string;
  toastImportError: string;
  toastSceneAdded: string;
  modules: Record<StudioModuleId, { label: string; phase: number; desc: string }>;
}

export const translations: Record<AppLanguage, TranslationSet> = {
  km: {
    appName: '3D Cartoon Studio AI',
    appSubtitle: 'ស្ទូឌីយោគំនូរជីវចល 3D លើ iPhone',
    phaseBadge: 'ពេញលេញ v1.0',
    heroEyebrow: 'ដំណើរការ 100% លើ iPhone • ឥតគិតថ្លៃ • រក្សាទុកក្នុងម៉ាស៊ីន',
    heroTitle: 'បង្កើតរឿងគំនូរជីវចល 3D ផ្ទាល់ខ្លួនរបស់អ្នក',
    heroDesc:
      'រៀបចំគម្រោងជាឈុតខ្លីៗ និងភាគ ដើម្បីផលិតវីដេអូប្រវែង ១០ នាទី រហូតដល់ ២–៣ ម៉ោង ដោយរលូន និងសន្សំសំចៃអង្គចងចាំ iPhone។',
    newProject: 'បង្កើតគម្រោងថ្មី',
    importBackup: 'នាំចូល Backup',
    pwaGuideTitle: 'ណែនាំ៖ ដំឡើងលើអេក្រង់ iPhone (PWA)',
    pwaGuideBody:
      'នៅលើ Safari ចុចប៊ូតុង Share (ប្រអប់មានព្រួញឡើង) រួចជ្រើស "Add to Home Screen" ដើម្បីបើកពេញអេក្រង់ ប្រើ Offline និងការពារទិន្នន័យកុំឱ្យបាត់។',
    pwaInstalledBadge: 'ដំឡើងជា PWA រួចរាល់',
    projectsHeading: 'គម្រោងរបស់អ្នក (IndexedDB)',
    projectCount: (count) => `${count} គម្រោង`,
    emptyTitle: 'មិនទាន់មានគម្រោងគំនូរជីវចលទេ',
    emptyDesc:
      'ចាប់ផ្តើមបង្កើតគម្រោងដំបូងរបស់អ្នក ដើម្បីសាកល្បងឆាក 3D និងរៀបចំឈុតរឿង។',
    createFirstProject: 'បង្កើតគម្រោងដំបូង',
    openStudio: 'បើកស្ទូឌីយោ',
    scenesCount: (count) => `${count} ឈុត`,
    minutesTarget: (mins) => {
      if (mins < 60) return `គោលដៅ ${mins} នាទី`;
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m === 0 ? `គោលដៅ ${h} ម៉ោង` : `គោលដៅ ${h} ម៉ោង ${m} នាទី`;
    },
    duplicate: 'ចម្លង',
    exportBackup: 'រក្សា Backup',
    delete: 'លុប',
    deleteConfirm: (title) => `តើអ្នកពិតជាចង់លុបគម្រោង "${title}" មែនទេ?`,
    diagnosticsTitle: 'ការត្រួតពិនិត្យសមត្ថភាពឧបករណ៍',
    diagnosticsRefresh: 'ពិនិត្យឡើងវិញ',
    diagWebGL: 'ក្រាហ្វិក 3D (WebGL)',
    diagStorage: 'ទំហំផ្ទុក (IndexedDB)',
    diagVideo: 'ថតវីដេអូ (MediaRecorder)',
    diagPwa: 'របៀបដំណើរការ (PWA)',
    supported: 'គាំទ្រល្អ',
    unsupported: 'មិនគាំទ្រ',
    installed: 'កម្មវិធី PWA',
    browserTab: 'ផ្ទាំង Safari',
    modalNewTitle: 'បង្កើតគម្រោងគំនូរជីវចលថ្មី',
    fieldTitle: 'ចំណងជើងរឿង',
    fieldTitlePlaceholder: 'ឧ. ដំណើរផ្សងព្រេងរបស់កូនទន្សាយតូច',
    fieldDesc: 'សង្ខេបសាច់រឿង (ស្រេចចិត្ត)',
    fieldDescPlaceholder: 'សរសេរគំនិតសាច់រឿងខ្លីៗនៅទីនេះ...',
    fieldAspect: 'ខ្នាតអេក្រង់វីដេអូ (Aspect Ratio)',
    fieldResolution: 'គុណភាពវីដេអូ (Resolution)',
    fieldDuration: 'ប្រវែងរឿងគោលដៅ (នាទី)',
    aspect169: 'ផ្តេក YouTube',
    aspect916: 'បញ្ឈរ TikTok/Reels',
    aspect11: 'ការ៉េ Social',
    res720Hint: 'រលូនបំផុតលើ iPhone',
    res1080Hint: 'ច្បាស់ខ្ពស់ (ស៊ី RAM ជាង)',
    cancel: 'បោះបង់',
    create: 'បង្កើតគម្រោង',
    backToDashboard: 'គម្រោង',
    autoSaved: 'បានរក្សាទុកក្នុង iPhone',
    sceneLabel: (index, total) => `ឈុត ${index}/${total}`,
    addScene: 'បន្ថែមឈុត',
    scenePanelTitle: 'បញ្ជីឈុតក្នុងរឿង (Scene-by-Scene)',
    scenePanelHint:
      'ការបំបែករឿងជាឈុតខ្លីៗ (១៥–៣០ វិនាទី) ជួយឱ្យ iPhone មិនគាំង និងអាចផលិតវីដេអូ ៥–១០ នាទីបាន។',
    touchHint: 'អូស ១ ម្រាមដើម្បីបង្វិល • ខ្ទាស់ ២ ម្រាមដើម្បីពង្រីក',
    resetCamera: 'កាមេរ៉ាដើម',
    showFrameGuide: 'ស៊ុមខ្នាត',
    upcomingTitle: (moduleName) => `ម៉ូឌុល "${moduleName}" ត្រៀមសាងសង់`,
    upcomingBody: (phaseNum) =>
      `មុខងារពិតប្រាកដនៃផ្នែកនេះនឹងត្រូវបង្កើតនៅក្នុង ដំណាក់កាលទី ${phaseNum} តាមផែនការស្ថាបត្យកម្ម។ យើងមិនបង្កើតប៊ូតុងក្លែងក្លាយទេ។`,
    upcomingPromise: 'គ្រោងទិន្នន័យ និង IndexedDB សម្រាប់ម៉ូឌុលនេះត្រូវបានរៀបចំរួចរាល់ហើយ។',
    toastCreated: 'បានបង្កើតគម្រោងថ្មី និងរក្សាទុកក្នុង IndexedDB!',
    toastDeleted: 'បានលុបគម្រោងរួចរាល់',
    toastDuplicated: 'បានចម្លងគម្រោងរួចរាល់',
    toastExported: 'បានទាញយកឯកសារ Backup (.3dcs.json)',
    toastImported: 'បាននាំចូលគម្រោងពី Backup ដោយជោគជ័យ!',
    toastImportError: 'ឯកសារ Backup មិនត្រឹមត្រូវទេ',
    toastSceneAdded: 'បានបន្ថែមឈុតថ្មីរួចរាល់',
    modules: {
      stage: { label: 'ឆាក 3D', phase: 1, desc: 'ឆាកសាកល្បង 3D និងការគ្រប់គ្រងឈុត' },
      character: { label: 'តួអង្គ', phase: 2, desc: 'បង្កើតតួអង្គ 3D ដើមគួរឱ្យស្រឡាញ់' },
      library: { label: 'ឃ្លាំង', phase: 2, desc: 'ឃ្លាំងផ្ទុកតួអង្គ និងនាំចូល GLB' },
      environment: { label: 'បរិយាកាស', phase: 3, desc: 'ព្រៃ ភូមិ ផ្ទះ ពន្លឺថ្ងៃ និងយប់' },
      animation: { label: 'ចលនា', phase: 4, desc: 'ចលនាដើរ លោត បក់ដៃ និងទឹកមុខ' },
      timeline: { label: 'Timeline', phase: 4, desc: 'ខ្សែពេលវេលា និង Keyframes' },
      audio: { label: 'សំឡេង', phase: 5, desc: 'ថតសំឡេងខ្មែរ ប្តូរសំឡេង និង Lip-Sync' },
      story: { label: 'សាច់រឿង', phase: 6, desc: 'បង្កើតសាច់រឿង Offline & AI JSON' },
      export: { label: 'វីដេអូ', phase: 6, desc: 'ថតឈុត MP4 និងផ្គុំជា ៥-១០ នាទី' },
    },
  },
  en: {
    appName: '3D Cartoon Studio AI',
    appSubtitle: 'iPhone-First 3D Animation Studio',
    phaseBadge: 'Studio v1.0',
    heroEyebrow: '100% On-Device • Free & Open Source • Local-First',
    heroTitle: 'Create Your Own Original 3D Cartoon Stories',
    heroDesc:
      'Organize long movies from 10 minutes up to 2–3 hours into lightweight scenes and chapters so your iPhone renders smoothly without running out of memory.',
    newProject: 'New Project',
    importBackup: 'Import Backup',
    pwaGuideTitle: 'Tip: Install as an iPhone App (PWA)',
    pwaGuideBody:
      'In Safari, tap Share then "Add to Home Screen" for fullscreen mode, offline use, and persistent local project storage.',
    pwaInstalledBadge: 'Installed as PWA',
    projectsHeading: 'Your Projects (IndexedDB)',
    projectCount: (count) => `${count} ${count === 1 ? 'project' : 'projects'}`,
    emptyTitle: 'No cartoon projects yet',
    emptyDesc:
      'Create your first project to explore the live 3D touch stage and start planning your scenes.',
    createFirstProject: 'Create First Project',
    openStudio: 'Open Studio',
    scenesCount: (count) => `${count} ${count === 1 ? 'scene' : 'scenes'}`,
    minutesTarget: (mins) => {
      if (mins < 60) return `${mins} min target`;
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m === 0 ? `${h}h target` : `${h}h ${m}m target`;
    },
    duplicate: 'Duplicate',
    exportBackup: 'Backup',
    delete: 'Delete',
    deleteConfirm: (title) => `Delete project "${title}"? This cannot be undone.`,
    diagnosticsTitle: 'Device Capability Check',
    diagnosticsRefresh: 'Re-check',
    diagWebGL: '3D Graphics (WebGL)',
    diagStorage: 'Local Storage (IndexedDB)',
    diagVideo: 'Video Capture (MediaRecorder)',
    diagPwa: 'App Mode (PWA)',
    supported: 'Ready',
    unsupported: 'Unavailable',
    installed: 'Standalone PWA',
    browserTab: 'Safari Tab',
    modalNewTitle: 'Create New 3D Cartoon Project',
    fieldTitle: 'Story Title',
    fieldTitlePlaceholder: 'e.g. Little Bunny’s Morning Adventure',
    fieldDesc: 'Short Synopsis (optional)',
    fieldDescPlaceholder: 'Describe your original cartoon story...',
    fieldAspect: 'Video Aspect Ratio',
    fieldResolution: 'Target Resolution',
    fieldDuration: 'Target Movie Length (minutes)',
    aspect169: 'YouTube Landscape',
    aspect916: 'TikTok / Reels',
    aspect11: 'Square Feed',
    res720Hint: 'Smoothest on iPhone',
    res1080Hint: 'Sharper (higher RAM)',
    cancel: 'Cancel',
    create: 'Create Project',
    backToDashboard: 'Projects',
    autoSaved: 'Saved locally',
    sceneLabel: (index, total) => `Scene ${index}/${total}`,
    addScene: 'Add Scene',
    scenePanelTitle: 'Scene-by-Scene Structure',
    scenePanelHint:
      'Splitting a 5–10 min movie into 15–30s scenes keeps iPhone WebGL memory safe and stable.',
    touchHint: '1-finger drag to orbit • 2-finger pinch to zoom',
    resetCamera: 'Reset Cam',
    showFrameGuide: 'Frame Guide',
    upcomingTitle: (moduleName) => `"${moduleName}" Module — Planned`,
    upcomingBody: (phaseNum) =>
      `The real implementation for this module is scheduled for Phase ${phaseNum}. No fake controls are shown before it is built.`,
    upcomingPromise: 'Its IndexedDB schema and mobile shell integration are already ready.',
    toastCreated: 'Project created and saved to IndexedDB!',
    toastDeleted: 'Project deleted',
    toastDuplicated: 'Project duplicated',
    toastExported: 'Backup file downloaded (.3dcs.json)',
    toastImported: 'Project imported from backup!',
    toastImportError: 'Invalid backup file format',
    toastSceneAdded: 'New scene added',
    modules: {
      stage: { label: '3D Stage', phase: 1, desc: 'Interactive 3D touch viewport & scenes' },
      character: { label: 'Character', phase: 2, desc: 'Original stylized 3D character creator' },
      library: { label: 'Library', phase: 2, desc: 'Saved characters & GLB importer' },
      environment: { label: 'World', phase: 3, desc: 'Stylized worlds, props & lighting' },
      animation: { label: 'Animate', phase: 4, desc: 'Walk, wave, blink & expressions' },
      timeline: { label: 'Timeline', phase: 4, desc: 'Multi-track keyframes & scene timing' },
      audio: { label: 'Voice', phase: 5, desc: 'Mic recording, voice effects & lip-sync' },
      story: { label: 'Story AI', phase: 6, desc: 'Offline templates & AI JSON bridge' },
      export: { label: 'Export', phase: 6, desc: 'Scene rendering & MP4 stitching' },
    },
  },
};
