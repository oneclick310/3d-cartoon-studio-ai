import type { CharacterAsset, CharacterExpression } from '../../types/character';
import type {
  ActorActionId,
  AppLanguage,
  BgmTrackId,
  CameraMotionPreset,
  CameraShotPreset,
  EnvironmentPresetId,
  SceneItem,
  TimeOfDay,
} from '../../types/project';
import { makeStudioId } from '../../store/useProjectStore';

export type StoryThemeId =
  | 'friendship'
  | 'forest-quest'
  | 'bedtime-magic'
  | 'school-fun'
  | 'beach-day';

interface BeatTemplate {
  kmTitle: string;
  enTitle: string;
  kmLine: (hero: string, friend: string, goal: string) => string;
  enLine: (hero: string, friend: string, goal: string) => string;
  env: EnvironmentPresetId;
  time: TimeOfDay;
  shot: CameraShotPreset;
  motion: CameraMotionPreset;
  bgm: BgmTrackId;
  heroAction: ActorActionId;
  heroExpr: CharacterExpression;
  friendAction: ActorActionId;
  friendExpr: CharacterExpression;
}

const THEME_BEATS: Record<StoryThemeId, BeatTemplate[]> = {
  friendship: [
    {
      kmTitle: 'ព្រឹកដ៏ស្រស់ស្អាតនៅភូមិ',
      enTitle: 'A Bright Morning in the Village',
      kmLine: (h, f, g) => `${h} បក់ដៃសួស្តី ${f} ហើយប្រាប់ថាថ្ងៃនេះពួកគេនឹងរួមគ្នា${g}។`,
      enLine: (h, f, g) => `${h} waves hello to ${f} and shares the plan to ${g}.`,
      env: 'cozy-village',
      time: 'morning',
      shot: 'wide',
      motion: 'zoom-in',
      bgm: 'happy-day',
      heroAction: 'wave',
      heroExpr: 'happy',
      friendAction: 'idle',
      friendExpr: 'excited',
    },
    {
      kmTitle: 'ដើរលេងឆ្លងវាលស្មៅ',
      enTitle: 'Walking Across the Sunny Meadow',
      kmLine: (h, f) => `${h} និង ${f} ដើរលេងជាមួយគ្នាដោយក្តីរីករាយ កាត់វាលស្មៅមានផ្កាពណ៌ស្រស់។`,
      enLine: (h, f) => `${h} and ${f} walk cheerfully together across the blooming meadow.`,
      env: 'sunny-meadow',
      time: 'day',
      shot: 'medium',
      motion: 'pan-right',
      bgm: 'happy-day',
      heroAction: 'walk',
      heroExpr: 'happy',
      friendAction: 'walk',
      friendExpr: 'happy',
    },
    {
      kmTitle: 'ឧបសគ្គតូចមួយក្នុងព្រៃ',
      enTitle: 'A Little Surprise in the Forest',
      kmLine: (h, f) => `ពេលចូលព្រៃ ${f} ភ្ញាក់ផ្អើលព្រោះរកផ្លូវមិនឃើញ តែ ${h} ជួយលើកទឹកចិត្ត។`,
      enLine: (h, f) => `In the forest, ${f} gets surprised by a winding path, and ${h} offers kindness.`,
      env: 'magic-forest',
      time: 'day',
      shot: 'closeup',
      motion: 'static',
      bgm: 'playful-mystery',
      heroAction: 'talk',
      heroExpr: 'happy',
      friendAction: 'idle',
      friendExpr: 'surprised',
    },
    {
      kmTitle: 'រួមដៃគ្នាដោះស្រាយបញ្ហា',
      enTitle: 'Teamwork Solves the Puzzle',
      kmLine: (h, f, g) => `ដោយសារចេះជួយគ្នា ${h} និង ${f} អាច${g} ដោយជោគជ័យក្រោមពន្លឺថ្ងៃល្ងាច!`,
      enLine: (h, f, g) => `Working together, ${h} and ${f} succeed in their mission to ${g} at sunset!`,
      env: 'sunny-meadow',
      time: 'sunset',
      shot: 'low-angle',
      motion: 'orbit-gentle',
      bgm: 'adventure',
      heroAction: 'jump',
      heroExpr: 'excited',
      friendAction: 'celebrate',
      friendExpr: 'excited',
    },
    {
      kmTitle: 'អបអរមិត្តភាពដ៏កក់ក្តៅ',
      enTitle: 'Celebrating True Friendship',
      kmLine: (h, f) => `${h} និង ${f} រាំអបអរសប្បាយ ហើយរៀនថាមិត្តភាពពិតធ្វើឱ្យអ្វីៗកាន់តែងាយស្រួល។`,
      enLine: (h, f) => `${h} and ${f} dance joyfully, learning that friendship makes everything brighter.`,
      env: 'cozy-village',
      time: 'sunset',
      shot: 'wide',
      motion: 'zoom-in',
      bgm: 'happy-day',
      heroAction: 'dance',
      heroExpr: 'excited',
      friendAction: 'dance',
      friendExpr: 'excited',
    },
  ],
  'forest-quest': [
    {
      kmTitle: 'ផែនទីអាថ៌កំបាំង',
      enTitle: 'Discovering the Secret Map',
      kmLine: (h, f, g) => `${h} បង្ហាញផែនទីដល់ ${f} ដើម្បីចាប់ផ្តើមដំណើរ${g}។`,
      enLine: (h, f, g) => `${h} shows a colorful map to ${f} to begin the quest to ${g}.`,
      env: 'cozy-village',
      time: 'morning',
      shot: 'medium',
      motion: 'zoom-in',
      bgm: 'adventure',
      heroAction: 'talk',
      heroExpr: 'excited',
      friendAction: 'idle',
      friendExpr: 'surprised',
    },
    {
      kmTitle: 'ចូលព្រៃវេទមន្ត',
      enTitle: 'Entering the Magic Forest',
      kmLine: (h, f) => `ដើមស្រល់ខ្ពស់ៗ និងផ្សិតភ្លឺពណ៌ស្អាតស្វាគមន៍ ${h} និង ${f}។`,
      enLine: (h, f) => `Tall pine trees and glowing mushrooms greet ${h} and ${f}.`,
      env: 'magic-forest',
      time: 'day',
      shot: 'wide',
      motion: 'pan-right',
      bgm: 'playful-mystery',
      heroAction: 'walk',
      heroExpr: 'happy',
      friendAction: 'walk',
      friendExpr: 'surprised',
    },
    {
      kmTitle: 'ជំរំក្រោមពន្លឺព្រះច័ន្ទ',
      enTitle: 'Campfire Under the Moon',
      kmLine: (h, f) => `ពេលយប់មកដល់ ${h} និង ${f} អង្គុយជជែកគ្នាដោយភាពក្លាហានក្រោមមេឃផ្កាយ។`,
      enLine: (h, f) => `As night falls, ${h} and ${f} share brave stories beneath the starry sky.`,
      env: 'magic-forest',
      time: 'night',
      shot: 'medium',
      motion: 'orbit-gentle',
      bgm: 'gentle-lullaby',
      heroAction: 'sit',
      heroExpr: 'happy',
      friendAction: 'talk',
      friendExpr: 'happy',
    },
    {
      kmTitle: 'រកឃើញកំណប់មិត្តភាព',
      enTitle: 'Finding the Glowing Treasure',
      kmLine: (h, f, g) => `ព្រឹកឡើង ${h} និង ${f} រកឃើញគោលដៅ${g} ហើយលោតអបអរសប្បាយខ្លាំងណាស់!`,
      enLine: (h, f, g) => `At sunrise ${h} and ${f} achieve their goal to ${g} and cheer together!`,
      env: 'sunny-meadow',
      time: 'morning',
      shot: 'low-angle',
      motion: 'zoom-in',
      bgm: 'adventure',
      heroAction: 'celebrate',
      heroExpr: 'excited',
      friendAction: 'jump',
      friendExpr: 'excited',
    },
  ],
  'bedtime-magic': [
    {
      kmTitle: 'មុនពេលចូលគេង',
      enTitle: 'Cozy Bedtime Story',
      kmLine: (h, f, g) => `នៅក្នុងបន្ទប់គេងដ៏កក់ក្តៅ ${h} និង ${f} និយាយគ្នាអំពីសុបិន${g}។`,
      enLine: (h, f, g) => `In the cozy bedroom, ${h} and ${f} talk softly about dreaming to ${g}.`,
      env: 'bedroom-studio',
      time: 'night',
      shot: 'medium',
      motion: 'static',
      bgm: 'gentle-lullaby',
      heroAction: 'talk',
      heroExpr: 'happy',
      friendAction: 'sit',
      friendExpr: 'shy',
    },
    {
      kmTitle: 'ដំណើរក្នុងសុបិនផ្កាយ',
      enTitle: 'Journey in the Starry Dream',
      kmLine: (h, f) => `${h} និង ${f} បានមកដល់វាលស្មៅផ្កាយដ៏ស្រស់ស្អាត និងស្ងប់ស្ងាត់។`,
      enLine: (h, f) => `${h} and ${f} arrive in a peaceful glowing meadow under the moon.`,
      env: 'sunny-meadow',
      time: 'night',
      shot: 'wide',
      motion: 'orbit-gentle',
      bgm: 'gentle-lullaby',
      heroAction: 'walk',
      heroExpr: 'surprised',
      friendAction: 'wave',
      friendExpr: 'happy',
    },
    {
      kmTitle: 'រាត្រីសួស្តី និងសុបិនល្អ',
      enTitle: 'Sweet Dreams Goodnight',
      kmLine: (h, f) => `${h} បក់ដៃរាត្រីសួស្តីដល់ ${f} ដោយស្នាមញញឹមដ៏កក់ក្តៅ។`,
      enLine: (h, f) => `${h} waves goodnight to ${f} with a warm peaceful smile.`,
      env: 'bedroom-studio',
      time: 'night',
      shot: 'closeup',
      motion: 'zoom-in',
      bgm: 'gentle-lullaby',
      heroAction: 'wave',
      heroExpr: 'happy',
      friendAction: 'idle',
      friendExpr: 'happy',
    },
  ],
  'school-fun': [
    {
      kmTitle: 'ថ្ងៃថ្មីនៅសាលារៀន',
      enTitle: 'A Cheerful School Morning',
      kmLine: (h, f, g) => `${h} និង ${f} មកដល់ថ្នាក់រៀនដោយស្នាមញញឹម ដើម្បី${g}។`,
      enLine: (h, f, g) => `${h} and ${f} arrive at the classroom excited to ${g}.`,
      env: 'classroom',
      time: 'morning',
      shot: 'wide',
      motion: 'zoom-in',
      bgm: 'happy-day',
      heroAction: 'wave',
      heroExpr: 'happy',
      friendAction: 'talk',
      friendExpr: 'excited',
    },
    {
      kmTitle: 'រៀនគិត និងចែករំលែក',
      enTitle: 'Learning & Sharing Ideas',
      kmLine: (h, f) => `${h} ពន្យល់គំនិតថ្មីៗ ហើយ ${f} ស្តាប់ដោយយកចិត្តទុកដាក់។`,
      enLine: (h, f) => `${h} shares a clever idea while ${f} listens with curiosity.`,
      env: 'classroom',
      time: 'day',
      shot: 'medium',
      motion: 'static',
      bgm: 'happy-day',
      heroAction: 'talk',
      heroExpr: 'excited',
      friendAction: 'idle',
      friendExpr: 'surprised',
    },
    {
      kmTitle: 'លេងកម្សាន្តពេលចេញលេង',
      enTitle: 'Playtime in the Sun',
      kmLine: (h, f) => `ដល់ម៉ោងចេញលេង ${h} និង ${f} រត់លេង និងរាំសប្បាយនៅទីធ្លាវាលស្មៅ!`,
      enLine: (h, f) => `At recess, ${h} and ${f} run, jump, and celebrate together in the meadow!`,
      env: 'sunny-meadow',
      time: 'day',
      shot: 'wide',
      motion: 'pan-right',
      bgm: 'adventure',
      heroAction: 'run',
      heroExpr: 'excited',
      friendAction: 'jump',
      friendExpr: 'excited',
    },
  ],
  'beach-day': [
    {
      kmTitle: 'ទៅលេងឆ្នេរសមុទ្រ',
      enTitle: 'Arriving at Sunny Beach',
      kmLine: (h, f, g) => `${h} និង ${f} មកដល់ឆ្នេរខ្សាច់ពណ៌មាសដើម្បី${g}។`,
      enLine: (h, f, g) => `${h} and ${f} arrive on the golden beach to ${g}.`,
      env: 'sunny-beach',
      time: 'day',
      shot: 'wide',
      motion: 'pan-right',
      bgm: 'happy-day',
      heroAction: 'wave',
      heroExpr: 'excited',
      friendAction: 'jump',
      friendExpr: 'excited',
    },
    {
      kmTitle: 'លេងកម្សាន្តក្រោមដើមដូង',
      enTitle: 'Fun Under the Palm Tree',
      kmLine: (h, f) => `ខ្យល់សមុទ្រត្រជាក់ស្រួល ធ្វើឱ្យ ${h} និង ${f} រាំលេងយ៉ាងសប្បាយ។`,
      enLine: (h, f) => `A cool ocean breeze inspires ${h} and ${f} to dance by the waves.`,
      env: 'sunny-beach',
      time: 'day',
      shot: 'medium',
      motion: 'orbit-gentle',
      bgm: 'adventure',
      heroAction: 'dance',
      heroExpr: 'happy',
      friendAction: 'dance',
      friendExpr: 'excited',
    },
    {
      kmTitle: 'ថ្ងៃលិចលើផ្ទៃសមុទ្រ',
      enTitle: 'Golden Sunset by the Sea',
      kmLine: (h, f) => `មើលថ្ងៃលិចពណ៌ទឹកក្រូចដ៏ស្រស់ស្អាត ${h} និង ${f} សន្យាថានឹងមកលេងម្តងទៀត!`,
      enLine: (h, f) => `Watching the warm orange sunset, ${h} and ${f} promise to come back soon!`,
      env: 'sunny-beach',
      time: 'sunset',
      shot: 'low-angle',
      motion: 'zoom-in',
      bgm: 'gentle-lullaby',
      heroAction: 'celebrate',
      heroExpr: 'happy',
      friendAction: 'wave',
      friendExpr: 'happy',
    },
  ],
};

export function generateOfflineStoryScenes(params: {
  theme: StoryThemeId;
  targetMinutes: number;
  goalText: string;
  cast: CharacterAsset[];
  language: AppLanguage;
}): SceneItem[] {
  const { theme, targetMinutes, goalText, cast, language } = params;
  const beats = THEME_BEATS[theme];
  const sceneDuration = targetMinutes >= 60 ? 60 : targetMinutes >= 20 ? 45 : 25;
  const targetScenes = Math.max(4, Math.round((targetMinutes * 60) / sceneDuration));
  const scenesPerChapter = Math.max(1, Math.round(600 / sceneDuration)); // ~10 min per chapter

  const hero = cast[0];
  const friend = cast[1] ?? cast[0];
  const heroName = hero?.name ?? (language === 'km' ? 'ម៉ាលី' : 'Mali');
  const friendName = friend?.name ?? (language === 'km' ? 'បូបូ' : 'Bobo');
  const safeGoal =
    goalText.trim() ||
    (language === 'km' ? 'ស្វែងរកកាដូមិត្តភាព' : 'find the friendship treasure');

  const scenes: SceneItem[] = [];

  for (let i = 0; i < targetScenes; i++) {
    const beat = beats[i % beats.length];
    const chapterNum = Math.floor(i / scenesPerChapter) + 1;
    const chapterPrefix =
      targetMinutes >= 20
        ? language === 'km'
          ? `ភាគ ${chapterNum} · `
          : `Ch.${chapterNum} · `
        : '';
    const title =
      language === 'km'
        ? `${chapterPrefix}ឈុតទី ${i + 1} — ${beat.kmTitle}`
        : `${chapterPrefix}Scene ${i + 1} — ${beat.enTitle}`;
    const notes =
      language === 'km'
        ? beat.kmLine(heroName, friendName, safeGoal)
        : beat.enLine(heroName, friendName, safeGoal);

    const actors = cast.slice(0, 4).map((char, idx) => {
      const startX = Number(((idx - (Math.min(cast.length, 4) - 1) / 2) * 1.35).toFixed(2));
      const isHero = idx === 0;
      const action = isHero ? beat.heroAction : beat.friendAction;
      const expr = isHero ? beat.heroExpr : beat.friendExpr;
      const walks = action === 'walk' || action === 'run';

      return {
        characterId: char.id,
        x: startX,
        y: 0,
        z: idx % 2 === 0 ? 0.1 : -0.25,
        rotY: Number((-startX * 0.18).toFixed(2)),
        scale: 1,
        action,
        expression: expr,
        keyframes: walks
          ? [
              {
                id: makeStudioId('kf'),
                timeSec: 0,
                x: Number((startX - 0.8).toFixed(2)),
                z: 0.1,
                rotY: 0.45,
                action,
                expression: expr,
              },
              {
                id: makeStudioId('kf'),
                timeSec: Math.round(sceneDuration * 0.75),
                x: Number((startX + 0.7).toFixed(2)),
                z: -0.1,
                rotY: 0.1,
                action: 'wave' as ActorActionId,
                expression: 'excited' as CharacterExpression,
              },
            ]
          : [],
      };
    });

    scenes.push({
      id: makeStudioId('scene'),
      order: i + 1,
      title,
      durationSec: sceneDuration,
      environmentPreset: beat.env,
      timeOfDay: beat.time,
      cameraShot: beat.shot,
      cameraMotion: beat.motion,
      bgmTrack: beat.bgm,
      bgmVolume: 0.35,
      props: [],
      actors,
      notes,
    });
  }

  return scenes;
}

export function buildExternalAiPrompt(params: {
  idea: string;
  targetMinutes: number;
  castNames: string[];
  language: AppLanguage;
}): string {
  const secPerScene = params.targetMinutes >= 60 ? 60 : 30;
  const sceneCount = Math.min(180, Math.max(8, Math.round((params.targetMinutes * 60) / secPerScene)));
  const castStr = params.castNames.join(', ') || 'Mali, Bobo';

  return `Create an original, cute, family-friendly 3D cartoon story lasting ${params.targetMinutes} minutes (${sceneCount} scenes, ~${secPerScene} seconds each).
Language for titles and dialogue notes: ${params.language === 'km' ? 'Khmer (ភាសាខ្មែរ)' : 'English'}.
Characters: ${castStr}.
Story Idea: ${params.idea || 'A heartwarming adventure about friendship and kindness'}.

Return ONLY valid JSON with this exact format (no markdown explanation):
{
  "scenes": [
    {
      "title": "Scene title",
      "durationSec": ${secPerScene},
      "environmentPreset": "sunny-meadow | cozy-village | magic-forest | bedroom-studio | sunny-beach | classroom",
      "timeOfDay": "morning | day | sunset | night",
      "cameraShot": "wide | medium | closeup | low-angle",
      "cameraMotion": "static | zoom-in | pan-right | orbit-gentle",
      "action": "idle | walk | run | jump | wave | dance | sit | talk | celebrate",
      "expression": "happy | excited | surprised | shy | sad | angry",
      "notes": "Short dialogue or narration for this scene"
    }
  ]
}`;
}

export function parseExternalStoryJson(
  rawJson: string,
  cast: CharacterAsset[]
): SceneItem[] {
  const cleaned = rawJson
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  const parsed = JSON.parse(cleaned) as { scenes?: Array<Record<string, unknown>> };
  if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error('JSON must contain a non-empty "scenes" array');
  }

  const validEnvs: EnvironmentPresetId[] = [
    'sunny-meadow',
    'cozy-village',
    'magic-forest',
    'bedroom-studio',
    'sunny-beach',
    'classroom',
  ];
  const validTimes: TimeOfDay[] = ['morning', 'day', 'sunset', 'night'];
  const validShots: CameraShotPreset[] = ['wide', 'medium', 'closeup', 'low-angle'];
  const validMotions: CameraMotionPreset[] = ['static', 'zoom-in', 'pan-right', 'orbit-gentle'];
  const validActions: ActorActionId[] = [
    'idle',
    'walk',
    'run',
    'jump',
    'wave',
    'dance',
    'sit',
    'talk',
    'celebrate',
  ];
  const validExprs: CharacterExpression[] = [
    'happy',
    'excited',
    'surprised',
    'shy',
    'sad',
    'angry',
  ];

  return parsed.scenes.map((raw, idx) => {
    const env = validEnvs.includes(raw.environmentPreset as EnvironmentPresetId)
      ? (raw.environmentPreset as EnvironmentPresetId)
      : 'sunny-meadow';
    const time = validTimes.includes(raw.timeOfDay as TimeOfDay)
      ? (raw.timeOfDay as TimeOfDay)
      : 'day';
    const shot = validShots.includes(raw.cameraShot as CameraShotPreset)
      ? (raw.cameraShot as CameraShotPreset)
      : 'wide';
    const motion = validMotions.includes(raw.cameraMotion as CameraMotionPreset)
      ? (raw.cameraMotion as CameraMotionPreset)
      : 'static';
    const action = validActions.includes(raw.action as ActorActionId)
      ? (raw.action as ActorActionId)
      : 'talk';
    const expr = validExprs.includes(raw.expression as CharacterExpression)
      ? (raw.expression as CharacterExpression)
      : 'happy';
    const dur = Math.min(120, Math.max(5, Number(raw.durationSec) || 30));

    return {
      id: makeStudioId('scene'),
      order: idx + 1,
      title: String(raw.title || `Scene ${idx + 1}`),
      durationSec: dur,
      environmentPreset: env,
      timeOfDay: time,
      cameraShot: shot,
      cameraMotion: motion,
      bgmTrack: time === 'night' ? 'gentle-lullaby' : 'happy-day',
      bgmVolume: 0.35,
      props: [],
      actors: cast.slice(0, 4).map((char, cIdx) => ({
        characterId: char.id,
        x: Number(((cIdx - (Math.min(cast.length, 4) - 1) / 2) * 1.3).toFixed(2)),
        y: 0,
        z: 0,
        rotY: 0,
        scale: 1,
        action: cIdx === 0 ? action : 'idle',
        expression: expr,
        keyframes: [],
      })),
      notes: String(raw.notes || ''),
    };
  });
}


function detectSceneMoodFromText(text: string): {
  env: EnvironmentPresetId;
  time: TimeOfDay;
  action: ActorActionId;
  expression: CharacterExpression;
} {
  const lower = text.toLowerCase();

  let env: EnvironmentPresetId = 'cozy-village';
  if (/ព្រៃ|ភ្នំ|ដើមឈើ|សត្វ|forest|jungle|woods/.test(lower)) {
    env = 'magic-forest';
  } else if (/ដេក|គេង|បន្ទប់|យល់សប្តិ|សុបិន|ពោះ|ផ្ទះ|bedroom|sleep|dream/.test(lower)) {
    env = 'bedroom-studio';
  } else if (/សមុទ្រ|ឆ្នេរ|ទន្លេ|ស្ទឹង|ទឹក|beach|sea|ocean|river/.test(lower)) {
    env = 'sunny-beach';
  } else if (/សាលា|រៀន|គ្រូ|សិស្ស|school|class|study/.test(lower)) {
    env = 'classroom';
  } else if (/វាល|សួន|ផ្កា|meadow|garden|flower|field/.test(lower)) {
    env = 'sunny-meadow';
  }

  let time: TimeOfDay = 'day';
  if (/យប់|ព្រះច័ន្ទ|ពេញបូរមី|ដេក|យល់សប្តិ|ផ្កាយ|night|moon|dream/.test(lower)) {
    time = 'night';
  } else if (/ព្រឹក|ថ្ងៃរះ|morning|sunrise|dawn/.test(lower)) {
    time = 'morning';
  } else if (/ល្ងាច|ថ្ងៃលិច|sunset|evening/.test(lower)) {
    time = 'sunset';
  }

  let action: ActorActionId = 'talk';
  if (/ដើរ|ដំណើរ|ទៅ|walk|travel|go/.test(lower)) action = 'walk';
  else if (/រត់|ប្រញាប់|run|chase/.test(lower)) action = 'run';
  else if (/លោត|អបអរ|សប្បាយ|jump|celebrate|cheer/.test(lower)) action = 'celebrate';
  else if (/រាំ|ច្រៀង|dance|sing/.test(lower)) action = 'dance';
  else if (/អង្គុយ|ដេក|គិត|sit|rest|think/.test(lower)) action = 'sit';
  else if (/លា|សួស្តី|បក់|wave|hello|bye/.test(lower)) action = 'wave';

  let expression: CharacterExpression = 'happy';
  if (/ភ្ញាក់|អស្ចារ្យ|surpris|shock|wow/.test(lower)) expression = 'surprised';
  else if (/យំ|សោក|ក្រៀម|កើតទុក្ខ|sad|cry|sorry/.test(lower)) expression = 'sad';
  else if (/ខឹង|ក្តៅ|angry|mad/.test(lower)) expression = 'angry';
  else if (/សប្បាយ|ល្អណាស់|ញញឹម|សើច|happy|great|joy|laugh/.test(lower)) expression = 'excited';
  else if (/អៀន|shy/.test(lower)) expression = 'shy';

  return { env, time, action, expression };
}

/**
 * Splits an unlimited-length Khmer or English story (thousands to tens of thousands of words)
 * into structured 3D cartoon scenes with smart environment, lighting, and subtitle assignment.
 */
export function splitLongStoryIntoScenes(params: {
  fullText: string;
  secPerScene: number;
  cast: CharacterAsset[];
  language: AppLanguage;
}): SceneItem[] {
  const { fullText, secPerScene, cast, language } = params;
  const cleaned = fullText.trim();
  if (!cleaned) return [];

  // Split by double newlines first, then Khmer '។' or punctuation if blocks are long
  const rawParagraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  const TARGET_CHARS_PER_SCENE = 260;

  for (const para of rawParagraphs) {
    if (para.length <= TARGET_CHARS_PER_SCENE) {
      // Merge very short consecutive lines into one scene up to target size
      const last = chunks[chunks.length - 1];
      if (last && last.length + para.length + 1 <= TARGET_CHARS_PER_SCENE) {
        chunks[chunks.length - 1] = `${last} ${para}`;
      } else {
        chunks.push(para);
      }
    } else {
      // Split long paragraph by Khmer '។' or '.', '!', '?'
      const sentences = para.split(/(?<=[។.!?])\s*/).filter(Boolean);
      let buffer = '';
      for (const sent of sentences) {
        if (buffer && buffer.length + sent.length > TARGET_CHARS_PER_SCENE) {
          chunks.push(buffer.trim());
          buffer = sent;
        } else {
          buffer = buffer ? `${buffer} ${sent}` : sent;
        }
        // Safety split if a single unpunctuated block is huge
        while (buffer.length > TARGET_CHARS_PER_SCENE * 1.6) {
          chunks.push(buffer.slice(0, TARGET_CHARS_PER_SCENE).trim());
          buffer = buffer.slice(TARGET_CHARS_PER_SCENE).trim();
        }
      }
      if (buffer.trim()) chunks.push(buffer.trim());
    }
  }

  const safeSec = Math.min(120, Math.max(10, secPerScene));
  const scenesPerChapter = Math.max(1, Math.round(600 / safeSec));
  const shots: CameraShotPreset[] = ['wide', 'medium', 'closeup', 'low-angle'];
  const motions: CameraMotionPreset[] = ['static', 'zoom-in', 'pan-right', 'orbit-gentle'];

  return chunks.map((chunk, idx) => {
    const mood = detectSceneMoodFromText(chunk);
    const chapterNum = Math.floor(idx / scenesPerChapter) + 1;
    const chapterPrefix =
      chunks.length > scenesPerChapter
        ? language === 'km'
          ? `ភាគ ${chapterNum} · `
          : `Ch.${chapterNum} · `
        : '';

    const snippet = chunk.slice(0, 26).replace(/\s+/g, ' ');
    const title =
      language === 'km'
        ? `${chapterPrefix}ឈុតទី ${idx + 1} — ${snippet}${chunk.length > 26 ? '…' : ''}`
        : `${chapterPrefix}Scene ${idx + 1} — ${snippet}${chunk.length > 26 ? '…' : ''}`;

    return {
      id: makeStudioId('scene'),
      order: idx + 1,
      title,
      durationSec: safeSec,
      environmentPreset: mood.env,
      timeOfDay: mood.time,
      cameraShot: shots[idx % shots.length],
      cameraMotion: motions[idx % motions.length],
      bgmTrack: mood.time === 'night' ? 'gentle-lullaby' : 'happy-day',
      bgmVolume: 0.3,
      props: [],
      actors: cast.slice(0, 4).map((char, cIdx) => ({
        characterId: char.id,
        x: Number(((cIdx - (Math.min(cast.length, 4) - 1) / 2) * 1.3).toFixed(2)),
        y: 0,
        z: cIdx % 2 === 0 ? 0.1 : -0.2,
        rotY: Number((-(cIdx - 0.5) * 0.16).toFixed(2)),
        scale: 1,
        action: cIdx === 0 ? mood.action : 'idle',
        expression: mood.expression,
        keyframes: [],
      })),
      notes: chunk,
    };
  });
}
