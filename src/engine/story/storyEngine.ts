import type { CharacterAsset, CharacterExpression } from '../../types/character';
import type {
  ActorActionId,
  AppLanguage,
  AspectRatio,
  BgmTrackId,
  BilingualText,
  CameraMotionPreset,
  CameraShotPreset,
  DialogueLine,
  EnvironmentPresetId,
  ProjectStoryData,
  SceneItem,
  SceneTransitionType,
  StoryGenre,
  StoryOutputLanguage,
  StorySectionKey,
  StoryStructure,
  TargetAudience,
  TimeOfDay,
} from '../../types/project';
import {
  buildSceneImagePrompt,
  buildSceneVideoPrompt,
  DEFAULT_CARTOON_STYLE,
  getEnvironmentMeta,
  getLightingDescription,
} from '../prompts/promptEngine';

export type StoryThemeId =
  | 'friendship'
  | 'forest-quest'
  | 'bedtime-magic'
  | 'school-fun'
  | 'beach-day';

function genLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// ==================== 8-GENRE STRUCTURED 7-SECTION STORY ENGINE ====================

export interface DemoStoryRequest {
  idea: string;
  genre: StoryGenre;
  targetAudience: TargetAudience;
  outputLanguage: StoryOutputLanguage;
  durationMinutes: number;
  structure: StoryStructure;
  cast: CharacterAsset[];
}

interface GenreSeed {
  titleKm: (hero: string, idea: string) => string[];
  titleEn: (hero: string, idea: string) => string[];
  envSequence: EnvironmentPresetId[];
  timeSequence: TimeOfDay[];
  bgm: BgmTrackId;
  moods: string[];
  moralKm: string[];
  moralEn: string[];
}

const GENRE_SEEDS: Record<StoryGenre, GenreSeed> = {
  adventure: {
    titleKm: (h) => [
      `ដំណើរផ្សងព្រេងដ៏ក្លាហានរបស់ ${h}`,
      `${h} និងកំណប់អាថ៌កំបាំងក្នុងព្រៃបៃតង`,
      `បេសកកម្មឆ្លងភ្នំរបស់ ${h}`,
    ],
    titleEn: (h) => [
      `The Brave Adventure of ${h}`,
      `${h} and the Hidden Emerald Valley`,
      `${h}'s Big Quest Beyond the Hills`,
    ],
    envSequence: ['cozy-village', 'sunny-meadow', 'magic-forest', 'magic-forest', 'sunny-beach', 'sunny-meadow', 'cozy-village'],
    timeSequence: ['morning', 'day', 'day', 'sunset', 'sunset', 'morning', 'day'],
    bgm: 'adventure',
    moods: ['exciting & hopeful', 'curious & wondrous', 'tense & suspenseful', 'determined & brave', 'triumphant & radiant', 'warm & joyful', 'inspiring'],
    moralKm: [
      'ភាពក្លាហានមិនមែនមានន័យថាមិនចេះភ័យទេ តែគឺការហ៊ានឈានជើងទៅមុខដើម្បីជួយអ្នកដទៃ ទោះបីយើងមានខ្លួនតូចក៏ដោយ។',
      'រាល់ដំណើរផ្សងព្រេងធំៗ ចាប់ផ្តើមពីជំហានតូចមួយ និងចិត្តដែលមិនបោះបង់។',
    ],
    moralEn: [
      'True bravery is not having zero fear — it is taking a kind step forward to help others, no matter how small you are.',
      'Every grand adventure begins with one courageous step and a heart that refuses to give up.',
    ],
  },
  comedy: {
    titleKm: (h) => [
      `ថ្ងៃដ៏កំប្លែងអស់សំណើចរបស់ ${h}`,
      `${h} និងនំខេកហោះ`,
      `ពិធីជប់លៀងច្រឡំបល់របស់ ${h}`,
    ],
    titleEn: (h) => [
      `${h}'s Hilarious Mixed-Up Day`,
      `${h} and the Bouncing Pancake Parade`,
      `The Giggle Festival of ${h}`,
    ],
    envSequence: ['cozy-village', 'classroom', 'sunny-meadow', 'cozy-village', 'sunny-beach', 'cozy-village', 'sunny-meadow'],
    timeSequence: ['morning', 'day', 'day', 'day', 'sunset', 'sunset', 'day'],
    bgm: 'happy-day',
    moods: ['playful & silly', 'goofy & energetic', 'chaotic comedy', 'hilarious surprise', 'laugh-out-loud joy', 'cheerful celebration', 'lighthearted'],
    moralKm: [
      'ពេលមានរឿងខុសផែនការ ការចេះសើច និងជួយដោះស្រាយជាមួយមិត្តភក្តិ ធ្វើឱ្យថ្ងៃនោះក្លាយជាអនុស្សាវរីយ៍ល្អបំផុត។',
      'ស្នាមញញឹម និងសំណើចគឺជាកាដូដ៏ពិសេសបំផុតដែលយើងអាចចែករំលែកគ្នា។',
    ],
    moralEn: [
      'When plans go hilariously sideways, laughing together and helping each other turns mistakes into the best memories.',
      'A joyful laugh shared with friends is the brightest magic of all.',
    ],
  },
  fantasy: {
    titleKm: (h) => [
      `${h} និងព្រៃផ្កាយវេទមន្ត`,
      `អាថ៌កំបាំងគ្រីស្តាល់ពន្លឺរបស់ ${h}`,
      `${h} និងស្លាបពន្លឺព្រះច័ន្ទ`,
    ],
    titleEn: (h) => [
      `${h} and the Whispering Starlight Forest`,
      `${h} and the Glowing Crystal Seed`,
      `The Magical Journey of ${h}`,
    ],
    envSequence: ['bedroom-studio', 'magic-forest', 'magic-forest', 'sunny-meadow', 'magic-forest', 'cozy-village', 'bedroom-studio'],
    timeSequence: ['night', 'morning', 'day', 'sunset', 'night', 'morning', 'sunset'],
    bgm: 'playful-mystery',
    moods: ['enchanting & dreamy', 'magical wonder', 'mysterious suspense', 'sparkling action', 'breathtaking magic', 'serene & glowing', 'heartwarming'],
    moralKm: [
      'វេទមន្តដ៏អស្ចារ្យបំផុតក្នុងលោក ស្ថិតនៅក្នុងចិត្តសប្បុរស និងការជឿជាក់លើខ្លួនឯង។',
      'ការស្រមើស្រមៃ និងសេចក្តីល្អអាចបំភ្លឺសូម្បីតែផ្លូវដែលងងឹតបំផុត។',
    ],
    moralEn: [
      'The strongest magic in any world lives inside a kind heart and belief in yourself.',
      'Imagination paired with kindness can light up even the darkest forest.',
    ],
  },
  family: {
    titleKm: (h) => [
      `ថ្ងៃពិសេសសម្រាប់គ្រួសាររបស់ ${h}`,
      `កាដូបេះដូងពី ${h}`,
      `ផ្ទះដ៏កក់ក្តៅរបស់ ${h}`,
    ],
    titleEn: (h) => [
      `${h}'s Surprise for Family Day`,
      `A Gift from the Heart by ${h}`,
      `Home Is Where ${h} Smiles`,
    ],
    envSequence: ['bedroom-studio', 'cozy-village', 'sunny-meadow', 'cozy-village', 'sunny-meadow', 'cozy-village', 'bedroom-studio'],
    timeSequence: ['morning', 'morning', 'day', 'day', 'sunset', 'sunset', 'night'],
    bgm: 'gentle-lullaby',
    moods: ['cozy & affectionate', 'cheerful family warmth', 'gentle worry', 'thoughtful teamwork', 'touching emotion', 'warm hug celebration', 'peaceful love'],
    moralKm: [
      'ពេលវេលាដែលយើងចំណាយជាមួយគ្រួសារដោយក្តីស្រឡាញ់ មានតម្លៃលើសអ្វីៗទាំងអស់។',
      'ការចេះស្តាប់ និងជួយការងារគ្នាក្នុងគ្រួសារ ធ្វើឱ្យផ្ទះពោរពេញដោយសុភមង្គល។',
    ],
    moralEn: [
      'Time spent caring for family with love is more precious than any treasure.',
      'Listening and helping each other makes every home glow with happiness.',
    ],
  },
  educational: {
    titleKm: (h) => [
      `${h} រៀនអាថ៌កំបាំងធម្មជាតិ`,
      `សាលារៀនអស្ចារ្យរបស់ ${h}`,
      `${h} ស្វែងយល់ពីពណ៌ និងតន្ត្រី`,
    ],
    titleEn: (h) => [
      `${h} Discovers the Wonders of Nature`,
      `${h}'s Big Curious Classroom Quest`,
      `How ${h} Learned to Solve the Puzzle`,
    ],
    envSequence: ['classroom', 'sunny-meadow', 'magic-forest', 'sunny-beach', 'classroom', 'sunny-meadow', 'classroom'],
    timeSequence: ['morning', 'day', 'day', 'day', 'sunset', 'day', 'morning'],
    bgm: 'happy-day',
    moods: ['curious & bright', 'playful discovery', 'puzzling challenge', 'aha! breakthrough', 'proud achievement', 'joyful sharing', 'encouraging'],
    moralKm: [
      'ការហ៊ានសួរ ហ៊ានសាកល្បង និងមិនខ្លាចការខុសឆ្គង ជួយឱ្យយើងកាន់តែឆ្លាតរាល់ថ្ងៃ។',
      'ចំណេះដឹងកាន់តែមានតម្លៃ នៅពេលយើងចែករំលែកវាដល់មិត្តភក្តិ។',
    ],
    moralEn: [
      'Asking curious questions, trying again, and learning from mistakes helps our minds grow stronger every day.',
      'Knowledge shines brightest when we share what we learn with others.',
    ],
  },
  'animal-stories': {
    titleKm: (h) => [
      `${h} និងមិត្តសត្វព្រៃបៃតង`,
      `សំឡេងហៅជួយក្នុងព្រៃរបស់ ${h}`,
      `${h} អ្នកការពារសួនធម្មជាតិ`,
    ],
    titleEn: (h) => [
      `${h} and the Friends of Emerald Woods`,
      `${h} Answers the Forest Call`,
      `Little ${h}, Big Forest Hero`,
    ],
    envSequence: ['magic-forest', 'sunny-meadow', 'magic-forest', 'sunny-beach', 'magic-forest', 'sunny-meadow', 'cozy-village'],
    timeSequence: ['morning', 'morning', 'day', 'sunset', 'sunset', 'morning', 'day'],
    bgm: 'adventure',
    moods: ['vivid & lively', 'cute animal harmony', 'urgent forest rescue', 'clever teamwork', 'heroic climax', 'celebratory nature', 'peaceful harmony'],
    moralKm: [
      'សត្វតូចធំទាំងអស់សុទ្ធតែមានតម្លៃ ហើយនៅពេលចេះរួបរួមគ្នា យើងអាចការពារផ្ទះធម្មជាតិរបស់យើងបាន។',
      'ការចេះអាណិតស្រឡាញ់សត្វ និងធម្មជាតិ នាំមកនូវពិភពលោកដ៏ស្រស់ស្អាត។',
    ],
    moralEn: [
      'Every creature, no matter how tiny, has a special gift — and together we can protect our shared forest home.',
      'Caring for animals and nature makes the whole world bloom.',
    ],
  },
  friendship: {
    titleKm: (h) => [
      `ស្ពានមិត្តភាពរបស់ ${h}`,
      `${h} និងការសន្យាដ៏កក់ក្តៅ`,
      `មិត្តល្អជារៀងរហូត៖ រឿងរបស់ ${h}`,
    ],
    titleEn: (h) => [
      `${h} and the Bridge of Friendship`,
      `${h}'s Unbreakable Promise`,
      `Best Friends Forever: ${h}'s Tale`,
    ],
    envSequence: ['cozy-village', 'sunny-meadow', 'magic-forest', 'sunny-meadow', 'sunny-beach', 'cozy-village', 'sunny-meadow'],
    timeSequence: ['morning', 'day', 'day', 'sunset', 'sunset', 'sunset', 'morning'],
    bgm: 'happy-day',
    moods: ['warm & welcoming', 'joyful bonding', 'misunderstanding / test', 'supportive effort', 'heartfelt rescue', 'joyous reunion', 'uplifting'],
    moralKm: [
      'មិត្តពិតប្រាកដតែងតែឈរនៅក្បែរគ្នា ជួយលើកទឹកចិត្តគ្នាក្នុងគ្រាលំបាក និងអបអរជោគជ័យជាមួយគ្នា។',
      'ការចេះចែករំលែក និងអធ្យាស្រ័យគ្នា ធ្វើឱ្យមិត្តភាពរឹងមាំជារៀងរហូត។',
    ],
    moralEn: [
      'True friends stand beside each other through every storm, lift each other up, and celebrate every smile together.',
      'Kindness, sharing, and forgiveness make friendship unbreakable.',
    ],
  },
  'moral-stories': {
    titleKm: (h) => [
      `មេរៀនមាសរបស់ ${h}`,
      `ភាពស្មោះត្រង់របស់ ${h}`,
      `${h} និងគ្រាប់ពូជនៃសេចក្តីល្អ`,
    ],
    titleEn: (h) => [
      `The Golden Lesson of ${h}`,
      `${h} and the Seed of Kindness`,
      `Honest Heart: The Story of ${h}`,
    ],
    envSequence: ['cozy-village', 'sunny-meadow', 'classroom', 'magic-forest', 'cozy-village', 'sunny-meadow', 'cozy-village'],
    timeSequence: ['morning', 'day', 'day', 'sunset', 'sunset', 'morning', 'day'],
    bgm: 'gentle-lullaby',
    moods: ['storybook opening', 'gentle curiosity', 'moral dilemma', 'testing temptation', 'wise brave choice', 'rewarding peace', 'meaningful lesson'],
    moralKm: [
      'ភាពស្មោះត្រង់ និងការជួយអ្នកដទៃដោយមិនរំពឹងផលតបស្នង តែងនាំមកនូវសុភមង្គលពិតប្រាកដ។',
      'ទង្វើល្អតូចមួយនៅថ្ងៃនេះ អាចក្លាយជាពន្លឺធំមួយសម្រាប់អ្នកដទៃ។',
    ],
    moralEn: [
      'Honesty and selfless kindness always return as true happiness and respect.',
      'Even the smallest good deed today can grow into a bright light for everyone around you.',
    ],
  },
  'khmer-horror': {
    titleKm: (h) => [
      `មេក្រូបុណ្យសព និងអាថ៌កំបាំងរបស់ ${h}`,
      `សំឡេងហៅពេលយប់នៅអណ្ដូងចាស់របស់ ${h}`,
      `រាត្រីដ៏រន្ធត់ក្នុងភូមិរបស់ ${h}`,
    ],
    titleEn: (h) => [
      `The Funeral Loudspeaker Mystery of ${h}`,
      `${h} and the Whisper at the Village Well`,
      `Haunted Night in ${h}'s Village`,
    ],
    envSequence: [
      'khmer-funeral-village',
      'khmer-funeral-village',
      'khmer-night-well',
      'khmer-funeral-village',
      'khmer-night-well',
      'khmer-funeral-village',
      'khmer-night-well',
    ],
    timeSequence: ['night', 'night', 'night', 'night', 'night', 'night', 'night'],
    bgm: 'khmer-horror-drone',
    moods: [
      'eerie & suspenseful night village',
      'unsettling mystery under funeral bulbs',
      'chilling tension by the dark well',
      'heart-pounding paranormal twist',
      'dramatic midnight climax',
      'solemn dawn relief',
      'reflective Cambodian folk moral',
    ],
    moralKm: [
      'អំពើបាប និងការបំបិទបាំងការពិតមិនអាចលាក់ជិតជារៀងរហូតឡើយ ចិត្តស្មោះត្រង់ និងការគោរពវិញ្ញាណក្ខន្ធតែងនាំមកនូវសេចក្តីសុខ។',
      'កុំប្រមាថរឿងអាថ៌កំបាំង ហើយត្រូវរក្សាសីលធម៌ និងចិត្តមេត្តាក្នុងការរស់នៅ។',
    ],
    moralEn: [
      'Hidden truths always surface under the night sky; honesty and respect bring peace to the village.',
      'Kindness, respect, and a clear conscience protect the heart even in the darkest night.',
    ],
  },
};

let demoVariationCounter = 0;

function pickVariant<T>(arr: T[], seedOffset = 0): T {
  const idx = Math.abs(demoVariationCounter + seedOffset) % arr.length;
  return arr[idx];
}

export function generateDemoStoryTitle(req: DemoStoryRequest): BilingualText {
  demoVariationCounter += 1;
  const hero = req.cast[0]?.name || 'Kiki';
  const seed = GENRE_SEEDS[req.genre] ?? GENRE_SEEDS.adventure;
  const ideaClean = req.idea.trim();

  if (ideaClean.length >= 4 && ideaClean.length <= 50 && demoVariationCounter % 2 === 1) {
    return {
      km: `${hero}៖ ${ideaClean}`,
      en: `${hero}: ${ideaClean}`,
    };
  }

  return {
    km: pickVariant(seed.titleKm(hero, ideaClean)),
    en: pickVariant(seed.titleEn(hero, ideaClean)),
  };
}

export function generateDemoSection(
  req: DemoStoryRequest,
  sectionKey: StorySectionKey
): BilingualText {
  demoVariationCounter += 1;
  const hero = req.cast[0]?.name || 'Kiki';
  const friend = req.cast[1]?.name || (req.cast[0]?.name ? 'Bobo' : 'Mali');
  const idea = req.idea.trim() || 'saving a lost little friend and finding the hidden rainbow valley';
  const seed = GENRE_SEEDS[req.genre] ?? GENRE_SEEDS.adventure;

  const variants: Record<StorySectionKey, BilingualText[]> = {
    openingHook: [
      {
        km: `នៅព្រឹកដ៏ស្រស់ស្អាតមានពន្លឺថ្ងៃពណ៌មាសចែងចាំង ${hero} ភ្ញាក់ឡើងដោយឮសំឡេងហៅដ៏ចម្លែកពីចម្ងាយ ដែលនាំឱ្យចាប់ផ្តើមរឿងរ៉ាវ "${idea}"។`,
        en: `Under a shimmering golden sunrise, ${hero} hears a mysterious cheerful chime echoing across the hills — sparking an unforgettable journey about "${idea}".`,
      },
      {
        km: `ខ្យល់ព្រឹកបក់មកយ៉ាងស្រាលៗ នាំយកស្លឹកឈើភ្លឺចាំងមួយសន្លឹកមកធ្លាក់ចំពោះមុខ ${hero} ធ្វើឱ្យភ្នែកធំៗរបស់ ${hero} ភ្លឺដោយការចង់ដឹងអំពី "${idea}"។`,
        en: `A gentle morning breeze carries a glowing leaf right to ${hero}'s feet, widening ${hero}'s sparkling eyes with wonder as the quest of "${idea}" begins.`,
      },
    ],
    introduction: [
      {
        km: `${hero} ជាតួអង្គតូចគួរឱ្យស្រឡាញ់ មានចិត្តក្លាហាន និងរាក់ទាក់ រស់នៅយ៉ាងសប្បាយរីករាយជាមួយមិត្តជិតស្និទ្ធឈ្មោះ ${friend}។ រៀងរាល់ថ្ងៃពួកគេតែងជួយអ្នកភូមិ និងរុករកធម្មជាតិដ៏ស្រស់ស្អាត។`,
        en: `${hero} is a lovable, kind-hearted hero who lives happily beside best friend ${friend}. Every day they help their neighbors, share laughter, and explore the vibrant 3D cartoon world around them.`,
      },
      {
        km: `អ្នកគ្រប់គ្នាស្គាល់ ${hero} ថាជាតួអង្គដែលមានស្នាមញញឹមភ្លឺថ្លា និងចូលចិត្តជួយមិត្តភក្តិ។ នៅព្រឹកនេះ ${hero} និង ${friend} បានជួបជុំគ្នាត្រៀមខ្លួនសម្រាប់ថ្ងៃដ៏ពិសេស។`,
        en: `Everyone adores ${hero} for a bright smile and helpful spirit. Together with ${friend}, ${hero} gets ready for a day full of discovery and teamwork.`,
      },
    ],
    mainConflict: [
      {
        km: `ស្រាប់តែមានបញ្ហាមិននឹកស្មានដល់កើតឡើង! ព្យុះខ្យល់តូចមួយបានបាំងផ្លូវ ហើយធ្វើឱ្យកូនសត្វតូចមួយវង្វេងបាត់ ទាក់ទងនឹង "${idea}"។ ប្រសិនបើគ្មានអ្នកហ៊ានជួយទេ មិត្តថ្មីនោះនឹងភ័យខ្លាចពេលថ្ងៃលិច។`,
        en: `Suddenly, an unexpected challenge appears! A swirling gust blocks the forest path and puts a helpless friend in trouble connected to "${idea}". Without someone brave enough to act before sunset, everything could be lost.`,
      },
      {
        km: `នៅកណ្តាលផ្លូវ ពួកគេជួបឧបសគ្គធំមួយដែលមើលទៅពិបាកឆ្លងកាត់ណាស់។ ${friend} ចាប់ផ្តើមបារម្ភ ប៉ុន្តែ ${hero} ដកដង្ហើមជ្រៅ ហើយសម្រេចចិត្តដោះស្រាយបញ្ហា "${idea}" ដោយមិនរត់គេច។`,
        en: `Midway along the trail, a daunting obstacle blocks the bridge. ${friend} worries it might be impossible, yet ${hero} takes a deep breath and decides to face "${idea}" head-on.`,
      },
    ],
    excitingEvents: [
      {
        km: `${hero} និង ${friend} រួមដៃគ្នាឆ្លងកាត់ព្រៃផ្សិតភ្លឺ ស្ពានឈើ និងស្ទឹងទឹកថ្លា។ ពួកគេជួបសត្វព្រៃគួរឱ្យស្រឡាញ់ ជួយដោះស្រាយល្បែងប្រាជ្ញាតូចៗ និងបង្កើតគំនិតឆ្លាតវៃរួមគ្នា។`,
        en: `${hero} and ${friend} journey through glowing mushroom glades, cross swaying wooden bridges, and follow sparkling streams. Along the way they meet quirky helpers, solve clever riddles, and cheer each other on.`,
      },
      {
        km: `ដំណើរនេះពោរពេញដោយភាពសប្បាយ និងការភ្ញាក់ផ្អើល! ${hero} ប្រើភាពរហ័សរហួន និងចិត្តស្លូតបូត ដើម្បីរកផ្លូវថ្មី និងលើកទឹកចិត្ត ${friend} គ្រប់ជំហាន។`,
        en: `The adventure bursts with playful twists and surprises! Using quick thinking and boundless energy, ${hero} uncovers hidden clues and keeps ${friend}'s spirits soaring.`,
      },
    ],
    climax: [
      {
        km: `នៅពេលដ៏សំខាន់បំផុតក្រោមពន្លឺថ្ងៃលិចពណ៌មាស ឧបសគ្គធំបំផុតបានបង្ហាញខ្លួន! ទោះបី ${hero} មានរូបរាងតូច ប៉ុន្តែ ${hero} បានប្រើភាពក្លាហានពេញបេះដូង រួមជាមួយ ${friend} ដើម្បីជួយសង្គ្រោះស្ថានការណ៍ដោយជោគជ័យ!`,
        en: `At the most thrilling moment beneath a golden sunset sky, the biggest challenge arrives! Despite being small, ${hero} summons every ounce of courage and teams up with ${friend} to pull off a breathtaking rescue!`,
      },
      {
        km: `បេះដូងលោតញាប់ តែភ្នែករបស់ ${hero} ពោរពេញដោយការតាំងចិត្ត។ ដោយការជឿជាក់លើគ្នា ${hero} និង ${friend} បានឆ្លងផុតគ្រោះថ្នាក់ចុងក្រោយយ៉ាងអស្ចារ្យ!`,
        en: `With hearts racing and eyes shining with determination, ${hero} makes a daring leap of faith, working in perfect harmony with ${friend} to overcome the final test!`,
      },
    ],
    ending: [
      {
        km: `នៅទីបញ្ចប់ គ្រប់គ្នាត្រឡប់មកភូមិវិញដោយសុវត្ថិភាព និងរៀបចំពិធីអបអរយ៉ាងកក់ក្តៅ។ ${hero} និង ${friend} រាំសើចសប្បាយក្រោមមេឃស្រឡះ ហើយសន្យាថានឹងជួយគ្នាជារៀងរហូត។`,
        en: `Everyone returns safely to a warm, joyful celebration in the sunlit meadow. ${hero} and ${friend} cheer, dance, and share smiles under a glowing sky, proud of what they accomplished together.`,
      },
      {
        km: `ពន្លឺព្រឹកថ្មីចែងចាំងលើស្នាមញញឹមរបស់មិត្តទាំងអស់។ ${hero} ក្រឡេកមើលមិត្តភក្តិដោយក្តីរីករាយ ត្រៀមខ្លួនសម្រាប់ដំណើរផ្សងព្រេងថ្មីនៅថ្ងៃស្អែក។`,
        en: `A bright new morning shines over smiling friends. ${hero} looks around happily, knowing that together they are ready for any tomorrow.`,
      },
    ],
    moralLesson: [
      {
        km: pickVariant(seed.moralKm, 0),
        en: pickVariant(seed.moralEn, 0),
      },
      {
        km: pickVariant(seed.moralKm, 1),
        en: pickVariant(seed.moralEn, 1),
      },
    ],
  };

  return pickVariant(variants[sectionKey], sectionKey.length);
}

export function generateDemoCompleteStory(req: DemoStoryRequest): ProjectStoryData {
  const title = generateDemoStoryTitle(req);
  const sections: Record<StorySectionKey, BilingualText> = {
    openingHook: generateDemoSection(req, 'openingHook'),
    introduction: generateDemoSection(req, 'introduction'),
    mainConflict: generateDemoSection(req, 'mainConflict'),
    excitingEvents: generateDemoSection(req, 'excitingEvents'),
    climax: generateDemoSection(req, 'climax'),
    ending: generateDemoSection(req, 'ending'),
    moralLesson: generateDemoSection(req, 'moralLesson'),
  };

  return {
    idea: req.idea.trim(),
    titleKm: title.km,
    titleEn: title.en,
    genre: req.genre,
    targetAudience: req.targetAudience,
    outputLanguage: req.outputLanguage,
    durationMinutes: req.durationMinutes,
    structure: req.structure,
    generatedBy: 'demo',
    sections,
    updatedAt: Date.now(),
  };
}

/**
 * Converts a structured 7-section ProjectStoryData into a complete sequence of
 * production-ready scenes (targeting 5–10 minutes or chosen duration), strictly
 * injecting locked Character Consistency descriptions into every Image & Video prompt.
 */
export function convertStoryToRichScenes(params: {
  story: ProjectStoryData;
  cast: CharacterAsset[];
  aspectRatio: AspectRatio;
  visualStyle?: string;
  language: AppLanguage;
}): SceneItem[] {
  const {
    story,
    cast,
    aspectRatio,
    visualStyle = DEFAULT_CARTOON_STYLE,
    language,
  } = params;

  const seed = GENRE_SEEDS[story.genre] ?? GENRE_SEEDS.adventure;
  const hero = cast[0];
  const friend = cast[1] ?? cast[0];
  const heroName = hero?.name ?? 'Kiki';
  const friendName = friend?.name ?? 'Bobo';

  const sectionBeats: {
    key: StorySectionKey;
    titleKm: string;
    titleEn: string;
    shot: CameraShotPreset;
    motion: CameraMotionPreset;
    heroAction: ActorActionId;
    heroExpr: CharacterExpression;
    friendAction: ActorActionId;
    friendExpr: CharacterExpression;
    transition: SceneTransitionType;
    speed: 'slow' | 'normal' | 'dynamic';
    dlgKm: string;
    dlgEn: string;
  }[] = [
    {
      key: 'openingHook',
      titleKm: 'បើកឆាកដ៏ទាក់ទាញ',
      titleEn: 'Opening Hook',
      shot: 'wide',
      motion: 'zoom-in',
      heroAction: 'wave',
      heroExpr: 'excited',
      friendAction: 'idle',
      friendExpr: 'happy',
      transition: 'fade',
      speed: 'normal',
      dlgKm: `សួស្តីមិត្តទាំងអស់! ឮសំឡេងនោះទេ? តោះទៅមើលថាមានអ្វីកើតឡើង!`,
      dlgEn: `Hello everyone! Did you hear that chime? Let's go see what is happening!`,
    },
    {
      key: 'introduction',
      titleKm: 'ណែនាំតួអង្គ និងពិភពរឿង',
      titleEn: 'Meet Our Heroes',
      shot: 'medium',
      motion: 'pan-right',
      heroAction: 'walk',
      heroExpr: 'happy',
      friendAction: 'walk',
      friendExpr: 'happy',
      transition: 'dissolve',
      speed: 'normal',
      dlgKm: `ខ្ញុំឈ្មោះ ${heroName}! ថ្ងៃនេះខ្ញុំ និង ${friendName} ត្រៀមខ្លួនសម្រាប់ថ្ងៃដ៏អស្ចារ្យ។`,
      dlgEn: `I'm ${heroName}! Today ${friendName} and I are ready for an amazing day.`,
    },
    {
      key: 'mainConflict',
      titleKm: 'បញ្ហា និងឧបសគ្គសំខាន់',
      titleEn: 'The Big Challenge',
      shot: 'closeup',
      motion: 'static',
      heroAction: 'talk',
      heroExpr: 'surprised',
      friendAction: 'idle',
      friendExpr: 'sad',
      transition: 'cut',
      speed: 'normal',
      dlgKm: `កុំភ័យណា ${friendName}! ទោះបីវាពិបាក តែយើងអាចរួមដៃគ្នាជួយបាន!`,
      dlgEn: `Don't worry, ${friendName}! Even if it looks tough, we can solve this together!`,
    },
    {
      key: 'excitingEvents',
      titleKm: 'ដំណើរផ្សងព្រេងដ៏រំភើប (ភាគ ១)',
      titleEn: 'Exciting Journey Begins',
      shot: 'wide',
      motion: 'pan-right',
      heroAction: 'run',
      heroExpr: 'excited',
      friendAction: 'walk',
      friendExpr: 'happy',
      transition: 'wipe',
      speed: 'dynamic',
      dlgKm: `មើលនោះ! ផ្លូវឆ្លងព្រៃនៅខាងមុខហើយ ប្រញាប់ទៅជាមួយគ្នា!`,
      dlgEn: `Look over there! The forest trail is right ahead — let's keep going together!`,
    },
    {
      key: 'excitingEvents',
      titleKm: 'ការសហការដ៏ឆ្លាតវៃ (ភាគ ២)',
      titleEn: 'Clever Teamwork',
      shot: 'medium',
      motion: 'orbit-gentle',
      heroAction: 'talk',
      heroExpr: 'happy',
      friendAction: 'jump',
      friendExpr: 'excited',
      transition: 'dissolve',
      speed: 'normal',
      dlgKm: `គំនិតល្អណាស់! ពេលយើងជួយគ្នា អ្វីៗក៏កាន់តែងាយស្រួល។`,
      dlgEn: `Brilliant idea! Everything becomes possible when we work as a team.`,
    },
    {
      key: 'climax',
      titleKm: 'ឈុតកំពូលនៃភាពក្លាហាន',
      titleEn: 'The Brave Climax',
      shot: 'low-angle',
      motion: 'zoom-in',
      heroAction: 'jump',
      heroExpr: 'excited',
      friendAction: 'celebrate',
      friendExpr: 'surprised',
      transition: 'zoom',
      speed: 'dynamic',
      dlgKm: `ខ្ញុំមិនបោះបង់ទេ! តោះឆ្លងផុតវាទាំងអស់គ្នា!`,
      dlgEn: `I won't give up! Let's make it through together!`,
    },
    {
      key: 'ending',
      titleKm: 'ជ័យជម្នះ និងការអបអរ',
      titleEn: 'Joyful Celebration',
      shot: 'wide',
      motion: 'orbit-gentle',
      heroAction: 'dance',
      heroExpr: 'excited',
      friendAction: 'celebrate',
      friendExpr: 'excited',
      transition: 'dissolve',
      speed: 'normal',
      dlgKm: `យើងធ្វើបានហើយ! អរគុណណាស់មិត្តសម្លាញ់!`,
      dlgEn: `We did it! Thank you for standing by me, best friend!`,
    },
    {
      key: 'moralLesson',
      titleKm: 'មេរៀនជីវិត និងការបញ្ចប់',
      titleEn: 'Heartwarming Moral & Finale',
      shot: 'closeup',
      motion: 'zoom-in',
      heroAction: 'wave',
      heroExpr: 'happy',
      friendAction: 'wave',
      friendExpr: 'happy',
      transition: 'fade',
      speed: 'slow',
      dlgKm: `សូមចងចាំណា៖ ភាពក្លាហាន និងចិត្តល្អ តែងនាំមកនូវមិត្តភាពដ៏ស្រស់ស្អាត! ជួបគ្នាវគ្គក្រោយ!`,
      dlgEn: `Remember: courage and a kind heart always brighten the world! See you next adventure!`,
    },
  ];

  const totalTargetSec = Math.max(240, Math.round(story.durationMinutes * 60));
  const perSceneSec = Math.min(90, Math.max(20, Math.round(totalTargetSec / sectionBeats.length)));

  return sectionBeats.map((beat, idx) => {
    const envPreset = seed.envSequence[idx % seed.envSequence.length];
    const timeOfDay = seed.timeSequence[idx % seed.timeSequence.length];
    const envMeta = getEnvironmentMeta(envPreset);
    const sectionContent = story.sections[beat.key];

    const actors = cast.slice(0, 4).map((char, cIdx) => {
      const startX = Number(((cIdx - (Math.min(cast.length, 4) - 1) / 2) * 1.35).toFixed(2));
      const isHero = cIdx === 0;
      return {
        characterId: char.id,
        x: startX,
        y: 0,
        z: cIdx % 2 === 0 ? 0.1 : -0.25,
        rotY: Number((-startX * 0.16).toFixed(2)),
        scale: 1,
        action: isHero ? beat.heroAction : beat.friendAction,
        expression: isHero ? beat.heroExpr : beat.friendExpr,
        keyframes: [],
      };
    });

    const dialogue: DialogueLine[] = [
      {
        id: genLocalId('dlg'),
        characterId: hero?.id ?? null,
        characterName: heroName,
        textKm: beat.dlgKm,
        textEn: beat.dlgEn,
        emotion: beat.heroExpr,
      },
    ];

    const title =
      language === 'km'
        ? `ឈុតទី ${idx + 1} — ${beat.titleKm}`
        : `Scene ${idx + 1} — ${beat.titleEn}`;

    const sceneDraft: SceneItem = {
      id: genLocalId('scene'),
      order: idx + 1,
      title,
      durationSec: perSceneSec,
      environmentPreset: envPreset,
      timeOfDay,
      cameraShot: beat.shot,
      cameraMotion: beat.motion,
      bgmTrack: seed.bgm,
      bgmVolume: 0.35,
      props: [],
      actors,
      notes: language === 'km' ? sectionContent.km : sectionContent.en,
      location: envMeta.location,
      characterActions: `${heroName} performs ${beat.heroAction}${friend && friend.id !== hero?.id ? ` while ${friendName} performs ${beat.friendAction}` : ''}`,
      facialExpressions: `${heroName} looks ${beat.heroExpr} with expressive sparkling eyes${friend && friend.id !== hero?.id ? `, ${friendName} looks ${beat.friendExpr}` : ''}`,
      lighting: getLightingDescription(timeOfDay),
      background: envMeta.background,
      mood: seed.moods[idx % seed.moods.length],
      dialogue,
      narrationKm: sectionContent.km,
      narrationEn: sectionContent.en,
      subtitleText: story.outputLanguage === 'en' ? beat.dlgEn : beat.dlgKm,
      imagePrompt: '',
      imageNegativePrompt: '',
      videoPrompt: '',
      videoNegativePrompt: '',
      transition: beat.transition,
      animationSpeed: beat.speed,
      environmentalMovement: envMeta.envMotion,
    };

    const sceneChars = cast.slice(0, 4);
    const imgBuilt = buildSceneImagePrompt({
      scene: sceneDraft,
      characters: sceneChars,
      aspectRatio,
      visualStyle,
    });
    const vidBuilt = buildSceneVideoPrompt({
      scene: sceneDraft,
      characters: sceneChars,
    });

    sceneDraft.imagePrompt = imgBuilt.prompt;
    sceneDraft.imageNegativePrompt = imgBuilt.negativePrompt;
    sceneDraft.videoPrompt = vidBuilt.prompt;
    sceneDraft.videoNegativePrompt = vidBuilt.negativePrompt;

    return sceneDraft;
  });
}

// ==================== LEGACY COMPATIBLE HELPERS (PRESERVED) ====================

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

function enrichSceneWithPrompts(
  base: SceneItem,
  cast: CharacterAsset[],
  aspectRatio: AspectRatio = '16:9'
): SceneItem {
  const img = buildSceneImagePrompt({ scene: base, characters: cast, aspectRatio });
  const vid = buildSceneVideoPrompt({ scene: base, characters: cast });
  return {
    ...base,
    imagePrompt: img.prompt,
    imageNegativePrompt: img.negativePrompt,
    videoPrompt: vid.prompt,
    videoNegativePrompt: vid.negativePrompt,
  };
}

export function generateOfflineStoryScenes(params: {
  theme: StoryThemeId;
  targetMinutes: number;
  goalText: string;
  cast: CharacterAsset[];
  language: AppLanguage;
  aspectRatio?: AspectRatio;
}): SceneItem[] {
  const { theme, targetMinutes, goalText, cast, language, aspectRatio = '16:9' } = params;
  const beats = THEME_BEATS[theme];
  const sceneDuration = targetMinutes >= 60 ? 60 : targetMinutes >= 20 ? 45 : 25;
  const targetScenes = Math.max(4, Math.round((targetMinutes * 60) / sceneDuration));
  const scenesPerChapter = Math.max(1, Math.round(600 / sceneDuration));

  const hero = cast[0];
  const friend = cast[1] ?? cast[0];
  const heroName = hero?.name ?? (language === 'km' ? 'គីគី' : 'Kiki');
  const friendName = friend?.name ?? (language === 'km' ? 'បូបូ' : 'Bobo');
  const safeGoal =
    goalText.trim() ||
    (language === 'km' ? 'ស្វែងរកកាដូមិត្តភាព' : 'find the friendship treasure');

  const scenes: SceneItem[] = [];

  for (let i = 0; i < targetScenes; i++) {
    const beat = beats[i % beats.length];
    const envMeta = getEnvironmentMeta(beat.env);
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
    const lineKm = beat.kmLine(heroName, friendName, safeGoal);
    const lineEn = beat.enLine(heroName, friendName, safeGoal);
    const notes = language === 'km' ? lineKm : lineEn;

    const actors = cast.slice(0, 4).map((char, idx) => {
      const startX = Number(((idx - (Math.min(cast.length, 4) - 1) / 2) * 1.35).toFixed(2));
      const isHero = idx === 0;
      const action = isHero ? beat.heroAction : beat.friendAction;
      const expr = isHero ? beat.heroExpr : beat.friendExpr;

      return {
        characterId: char.id,
        x: startX,
        y: 0,
        z: idx % 2 === 0 ? 0.1 : -0.25,
        rotY: Number((-startX * 0.18).toFixed(2)),
        scale: 1,
        action,
        expression: expr,
        keyframes: [],
      };
    });

    scenes.push(
      enrichSceneWithPrompts(
        {
          id: genLocalId('scene'),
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
          location: envMeta.location,
          characterActions: `${heroName} performs ${beat.heroAction}, ${friendName} performs ${beat.friendAction}`,
          facialExpressions: `${heroName} (${beat.heroExpr}), ${friendName} (${beat.friendExpr})`,
          lighting: getLightingDescription(beat.time),
          background: envMeta.background,
          mood: 'cheerful cinematic 3D cartoon',
          dialogue: [
            {
              id: genLocalId('dlg'),
              characterId: hero?.id ?? null,
              characterName: heroName,
              textKm: lineKm,
              textEn: lineEn,
              emotion: beat.heroExpr,
            },
          ],
          narrationKm: lineKm,
          narrationEn: lineEn,
          subtitleText: notes,
          imagePrompt: '',
          imageNegativePrompt: '',
          videoPrompt: '',
          videoNegativePrompt: '',
          transition: 'dissolve',
          animationSpeed: 'normal',
          environmentalMovement: envMeta.envMotion,
        },
        cast.slice(0, 4),
        aspectRatio
      )
    );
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
  const castStr = params.castNames.join(', ') || 'Kiki, Bobo';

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
  cast: CharacterAsset[],
  aspectRatio: AspectRatio = '16:9'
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
    'khmer-funeral-village',
    'khmer-night-well',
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
    const envMeta = getEnvironmentMeta(env);
    const notesStr = String(raw.notes || '');

    return enrichSceneWithPrompts(
      {
        id: genLocalId('scene'),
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
        notes: notesStr,
        location: envMeta.location,
        characterActions: `${cast[0]?.name ?? 'Hero'} performs ${action}`,
        facialExpressions: `Expressive ${expr} face`,
        lighting: getLightingDescription(time),
        background: envMeta.background,
        mood: 'cinematic 3D cartoon',
        dialogue: notesStr
          ? [
              {
                id: genLocalId('dlg'),
                characterId: cast[0]?.id ?? null,
                characterName: cast[0]?.name ?? 'Hero',
                textKm: notesStr,
                textEn: notesStr,
                emotion: expr,
              },
            ]
          : [],
        narrationKm: notesStr,
        narrationEn: notesStr,
        subtitleText: notesStr,
        imagePrompt: '',
        imageNegativePrompt: '',
        videoPrompt: '',
        videoNegativePrompt: '',
        transition: 'dissolve',
        animationSpeed: 'normal',
        environmentalMovement: envMeta.envMotion,
      },
      cast.slice(0, 4),
      aspectRatio
    );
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
  if (/បុណ្យសព|មឈូស|មេក្រូ|ខ្មោច|រោងបុណ្យ|funeral|coffin|ghost|haunted/.test(lower)) {
    env = 'khmer-funeral-village';
  } else if (/អណ្ដូង|អណ្តូង|well|ដើមអម្ពិល/.test(lower)) {
    env = 'khmer-night-well';
  } else if (/ព្រៃ|ភ្នំ|ដើមឈើ|សត្វ|forest|jungle|woods/.test(lower)) {
    env = 'magic-forest';
  } else if (/ដេក|គេង|បន្ទប់|យល់សប្តិ|សុបិន|ផ្ទះ|bedroom|sleep|dream/.test(lower)) {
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

export function splitLongStoryIntoScenes(params: {
  fullText: string;
  secPerScene: number;
  cast: CharacterAsset[];
  language: AppLanguage;
  aspectRatio?: AspectRatio;
}): SceneItem[] {
  const { fullText, secPerScene, cast, language, aspectRatio = '16:9' } = params;
  const cleaned = fullText.trim();
  if (!cleaned) return [];

  const rawParagraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  const TARGET_CHARS_PER_SCENE = 260;

  for (const para of rawParagraphs) {
    if (para.length <= TARGET_CHARS_PER_SCENE) {
      const last = chunks[chunks.length - 1];
      if (last && last.length + para.length + 1 <= TARGET_CHARS_PER_SCENE) {
        chunks[chunks.length - 1] = `${last} ${para}`;
      } else {
        chunks.push(para);
      }
    } else {
      const sentences = para.split(/(?<=[។.!?])\s*/).filter(Boolean);
      let buffer = '';
      for (const sent of sentences) {
        if (buffer && buffer.length + sent.length > TARGET_CHARS_PER_SCENE) {
          chunks.push(buffer.trim());
          buffer = sent;
        } else {
          buffer = buffer ? `${buffer} ${sent}` : sent;
        }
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
    const envMeta = getEnvironmentMeta(mood.env);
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

    return enrichSceneWithPrompts(
      {
        id: genLocalId('scene'),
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
        location: envMeta.location,
        characterActions: `${cast[0]?.name ?? 'Hero'} performs ${mood.action}`,
        facialExpressions: `Expressive ${mood.expression} cartoon face`,
        lighting: getLightingDescription(mood.time),
        background: envMeta.background,
        mood: 'vivid 3D animated storytelling',
        dialogue: [],
        narrationKm: language === 'km' ? chunk : '',
        narrationEn: language === 'en' ? chunk : '',
        subtitleText: chunk,
        imagePrompt: '',
        imageNegativePrompt: '',
        videoPrompt: '',
        videoNegativePrompt: '',
        transition: 'dissolve',
        animationSpeed: 'normal',
        environmentalMovement: envMeta.envMotion,
      },
      cast.slice(0, 4),
      aspectRatio
    );
  });
}
