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
    appSubtitle: 'ស្ទូឌីយោផលិតគំនូរជីវចល 3D',
    phaseBadge: 'Studio v2.0',
    heroEyebrow: 'ឥតគិតថ្លៃ ១០០% • តួអង្គដូចគ្នាគ្រប់ឈុត • ភាសាខ្មែរ & English',
    heroTitle: 'បង្កើតរឿងគំនូរជីវចល 3D ពីដើមដល់ចប់',
    heroDesc:
      'សរសេរសាច់រឿង ៥–១០ នាទី, រក្សាមុខតួអង្គដូចគ្នាគ្រប់ឈុត, បង្កើត Image & Video Prompts, Storyboard, អត្ថបទសំឡេងខ្មែរ និងនាំចេញឯកសារផលិតកម្មពេញលេញ លើ iPhone, iPad និងកុំព្យូទ័រ។',
    newProject: 'បង្កើតគម្រោងថ្មី',
    importBackup: 'នាំចូល Backup',
    pwaGuideTitle: 'ណែនាំ៖ ដំឡើងលើអេក្រង់ iPhone (PWA)',
    pwaGuideBody:
      'នៅលើ Safari ចុចប៊ូតុង Share (ប្រអប់មានព្រួញឡើង) រួចជ្រើស "Add to Home Screen" ដើម្បីប្រើពេញអេក្រង់ Offline និងរក្សាទុកគម្រោងក្នុងម៉ាស៊ីន។',
    pwaInstalledBadge: 'ដំឡើងជា PWA រួចរាល់',
    projectsHeading: 'គម្រោងថ្មីៗរបស់អ្នក (My Projects)',
    projectCount: (count) => `${count} គម្រោង`,
    emptyTitle: 'មិនទាន់មានគម្រោងគំនូរជីវចលទេ',
    emptyDesc:
      'បង្កើតគម្រោងដំបូង ឬផ្ទុកគម្រោងគំរូ "The Brave Green Parrot" ដើម្បីសាកល្បងលំហូរផលិតកម្មពេញលេញ។',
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
    deleteConfirm: (title) => `តើអ្នកពិតជាចង់លុបគម្រោង "${title}" មែនទេ? ទិន្នន័យមិនអាចត្រឡប់វិញបានទេ។`,
    diagnosticsTitle: 'ការត្រួតពិនិត្យសមត្ថភាពឧបករណ៍',
    diagnosticsRefresh: 'ពិនិត្យឡើងវិញ',
    diagWebGL: 'ក្រាហ្វិក 3D (WebGL)',
    diagStorage: 'ទំហំផ្ទុក (IndexedDB)',
    diagVideo: 'ថតវីដេអូ (MediaRecorder)',
    diagPwa: 'របៀបដំណើរការ (PWA)',
    supported: 'គាំទ្រល្អ',
    unsupported: 'មិនគាំទ្រ',
    installed: 'កម្មវិធី PWA',
    browserTab: 'ផ្ទាំង Browser',
    modalNewTitle: 'បង្កើតគម្រោងគំនូរជីវចលថ្មី',
    fieldTitle: 'ចំណងជើងរឿង',
    fieldTitlePlaceholder: 'ឧ. សេកបៃតងដ៏ក្លាហាន ឬ ដំណើរផ្សងព្រេងក្នុងព្រៃ',
    fieldDesc: 'គំនិតសាច់រឿង / សង្ខេប (ស្រេចចិត្ត)',
    fieldDescPlaceholder: 'សរសេរគំនិតសាច់រឿងនៅទីនេះ...',
    fieldAspect: 'ខ្នាតអេក្រង់វីដេអូ (Aspect Ratio)',
    fieldResolution: 'គុណភាពវីដេអូ (Resolution)',
    fieldDuration: 'ប្រវែងរឿងគោលដៅ (៥–១០ នាទី ឬវែងជាង)',
    aspect169: 'ផ្តេក YouTube',
    aspect916: 'បញ្ឈរ TikTok/Reels',
    aspect11: 'ការ៉េ Social',
    res720Hint: 'រលូនបំផុតលើ iPhone',
    res1080Hint: 'ច្បាស់ខ្ពស់ Full HD',
    cancel: 'បោះបង់',
    create: 'បង្កើតគម្រោង',
    backToDashboard: 'ផ្ទាំងដើម',
    autoSaved: 'រក្សាទុកស្វ័យប្រវត្តិ',
    sceneLabel: (index, total) => `ឈុត ${index}/${total}`,
    addScene: 'បន្ថែមឈុត',
    scenePanelTitle: 'បញ្ជីឈុតក្នុងរឿង (Scene-by-Scene)',
    scenePanelHint:
      'គ្រប់ឈុតទាំងអស់ភ្ជាប់ជាមួយការពិពណ៌នាតួអង្គដែលបានចាក់សោ ដើម្បីកុំឱ្យមុខមាត់តួអង្គផ្លាស់ប្តូរ។',
    touchHint: 'អូស ១ ម្រាមដើម្បីបង្វិល • ខ្ទាស់ ២ ម្រាមដើម្បីពង្រីក',
    resetCamera: 'កាមេរ៉ាដើម',
    showFrameGuide: 'ស៊ុមខ្នាត',
    upcomingTitle: (moduleName) => `ម៉ូឌុល "${moduleName}"`,
    upcomingBody: (phaseNum) => `ដំណាក់កាល ${phaseNum}`,
    upcomingPromise: 'រួចរាល់សម្រាប់ប្រើប្រាស់។',
    toastCreated: 'បានបង្កើតគម្រោងថ្មី និងរក្សាទុកក្នុង IndexedDB!',
    toastDeleted: 'បានលុបគម្រោងរួចរាល់',
    toastDuplicated: 'បានចម្លងគម្រោងរួចរាល់',
    toastExported: 'បានទាញយកឯកសារ Backup (.3dcs.json)',
    toastImported: 'បាននាំចូលគម្រោងពី Backup ដោយជោគជ័យ!',
    toastImportError: 'ឯកសារ Backup មិនត្រឹមត្រូវទេ',
    toastSceneAdded: 'បានបន្ថែមឈុតថ្មីរួចរាល់',
    modules: {
      stage: { label: 'ឈុត 3D', phase: 1, desc: 'ឆាក 3D និងការគ្រប់គ្រងឈុតលម្អិត' },
      story: { label: 'សាច់រឿង', phase: 1, desc: 'AI Story Generator ៧ ផ្នែក (ខ្មែរ/អង់គ្លេស)' },
      character: { label: 'តួអង្គ', phase: 2, desc: 'បង្កើតតួអង្គ 3D & ចាក់សោ Consistency' },
      library: { label: 'ឃ្លាំងតួអង្គ', phase: 2, desc: 'Character Reference Library & GLB' },
      prompts: { label: 'Prompts', phase: 3, desc: 'Image Prompt & Image-to-Video Prompt' },
      storyboard: { label: 'Storyboard', phase: 3, desc: 'ប្លង់រឿង រូបភាព និង Preview លំដាប់ឈុត' },
      environment: { label: 'បរិយាកាស', phase: 3, desc: 'ពិភព 3D ពន្លឺថ្ងៃ-យប់ និងវត្ថុតុបតែង' },
      animation: { label: 'ចលនា', phase: 4, desc: 'ចលនារាងកាយ និងទឹកមុខតួអង្គ' },
      audio: { label: 'សំឡេងខ្មែរ', phase: 5, desc: 'Dialogue ខ្មែរ/អង់គ្លេស, Subtitles & ថតសំឡេង' },
      timeline: { label: 'ផលិតកម្ម', phase: 5, desc: 'Video Production Workspace, Uploads & Timeline' },
      export: { label: 'នាំចេញ', phase: 6, desc: 'Export Center (TXT, JSON, SRT, PDF, Assets, MP4)' },
    },
  },
  en: {
    appName: '3D Cartoon Studio AI',
    appSubtitle: 'End-to-End 3D Cartoon Production',
    phaseBadge: 'Studio v2.0',
    heroEyebrow: '100% Free Core • Character Consistency Lock • Khmer & English',
    heroTitle: 'Create Complete 3D Cartoon Stories from Start to Finish',
    heroDesc:
      'Write 5–10 minute stories, lock consistent character designs across every scene, generate Image & Image-to-Video prompts, build visual storyboards, manage Khmer dialogue, and export production assets on iPhone, iPad, and desktop.',
    newProject: 'Create New Project',
    importBackup: 'Import Backup',
    pwaGuideTitle: 'Tip: Install on iPhone Home Screen (PWA)',
    pwaGuideBody:
      'In Safari, tap Share then "Add to Home Screen" for fullscreen studio mode, offline access, and persistent local project storage.',
    pwaInstalledBadge: 'Installed as PWA',
    projectsHeading: 'Recent Projects (My Projects)',
    projectCount: (count) => `${count} ${count === 1 ? 'project' : 'projects'}`,
    emptyTitle: 'No cartoon projects yet',
    emptyDesc:
      'Create your first project or load the "The Brave Green Parrot" sample project to explore the full workflow.',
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
    browserTab: 'Browser Tab',
    modalNewTitle: 'Create New 3D Cartoon Project',
    fieldTitle: 'Story Title',
    fieldTitlePlaceholder: 'e.g. The Brave Green Parrot',
    fieldDesc: 'Story Idea / Synopsis (optional)',
    fieldDescPlaceholder: 'Describe your original cartoon story idea...',
    fieldAspect: 'Video Aspect Ratio',
    fieldResolution: 'Target Resolution',
    fieldDuration: 'Target Video Duration (5–10 min recommended)',
    aspect169: 'YouTube Landscape',
    aspect916: 'TikTok / Reels',
    aspect11: 'Square Feed',
    res720Hint: 'Smoothest on iPhone',
    res1080Hint: 'Crisp Full HD',
    cancel: 'Cancel',
    create: 'Create Project',
    backToDashboard: 'Dashboard',
    autoSaved: 'Auto-saved',
    sceneLabel: (index, total) => `Scene ${index}/${total}`,
    addScene: 'Add Scene',
    scenePanelTitle: 'Scene-by-Scene Structure',
    scenePanelHint:
      'Every scene automatically includes locked character descriptions so appearances stay consistent.',
    touchHint: '1-finger drag to orbit • 2-finger pinch to zoom',
    resetCamera: 'Reset Cam',
    showFrameGuide: 'Frame Guide',
    upcomingTitle: (moduleName) => `"${moduleName}" Module`,
    upcomingBody: (phaseNum) => `Phase ${phaseNum}`,
    upcomingPromise: 'Ready for use.',
    toastCreated: 'Project created and saved to IndexedDB!',
    toastDeleted: 'Project deleted',
    toastDuplicated: 'Project duplicated',
    toastExported: 'Backup file downloaded (.3dcs.json)',
    toastImported: 'Project imported from backup!',
    toastImportError: 'Invalid backup file format',
    toastSceneAdded: 'New scene added',
    modules: {
      stage: { label: 'Scenes', phase: 1, desc: '3D Stage & Scene Generator/Editor' },
      story: { label: 'Story AI', phase: 1, desc: '7-section bilingual AI Story Generator' },
      character: { label: 'Character', phase: 2, desc: '3D Creator & Character Consistency Lock' },
      library: { label: 'Cast Lib', phase: 2, desc: 'Character Reference Library & GLB' },
      prompts: { label: 'Prompts', phase: 3, desc: 'Image & Image-to-Video Prompt Studio' },
      storyboard: { label: 'Storyboard', phase: 3, desc: 'Visual Storyboard & Sequence Preview' },
      environment: { label: 'World', phase: 3, desc: '3D Worlds, Lighting & Props' },
      animation: { label: 'Animate', phase: 4, desc: 'Actions, Expressions & Poses' },
      audio: { label: 'Voice/KM', phase: 5, desc: 'Khmer Dialogue, Subtitles & Voice Studio' },
      timeline: { label: 'Produce', phase: 5, desc: 'Production Workspace, Asset Uploads & Timeline' },
      export: { label: 'Export', phase: 6, desc: 'Export Center (TXT, JSON, SRT, PDF, Assets, MP4)' },
    },
  },
};
