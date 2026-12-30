import type { CartoonProject, ProjectStoryData, SceneItem } from '../types/project';
import {
  buildSceneImagePrompt,
  buildSceneVideoPrompt,
  DEFAULT_CARTOON_STYLE,
  getEnvironmentMeta,
  getLightingDescription,
} from '../engine/prompts/promptEngine';
import { createStarterCharacters, KIKI_PARROT_ID } from './starterCharacters';

export const SAMPLE_PARROT_PROJECT_ID = 'sample-brave-green-parrot';

/**
 * Complete demonstration project: "The Brave Green Parrot"
 * Demonstrates the entire workflow: 7-section bilingual story, locked Character
 * Consistency design (small adorable green parrot with bright green feathers,
 * yellow chest, small orange beak, expressive large eyes, friendly personality),
 * 8 cinematic scenes (~6 min total), Khmer & English dialogue, subtitles,
 * Image Prompts, and Image-to-Video Prompts.
 */
export function createBraveGreenParrotProject(): CartoonProject {
  const now = Date.now();
  const starters = createStarterCharacters();
  const kiki = starters.find((c) => c.id === KIKI_PARROT_ID)!;
  const bobo = starters.find((c) => c.id === 'starter-bobo')!;

  const story: ProjectStoryData = {
    idea: 'A small adorable green parrot named Kiki braves a misty windstorm in the enchanted forest to guide a lost baby bunny safely back to the sunlit meadow before sunset.',
    titleKm: 'សេកបៃតងដ៏ក្លាហាន — The Brave Green Parrot',
    titleEn: 'The Brave Green Parrot',
    genre: 'animal-stories',
    targetAudience: 'family',
    outputLanguage: 'bilingual',
    durationMinutes: 6,
    structure: 'heros-journey',
    generatedBy: 'demo',
    sections: {
      openingHook: {
        km: 'នៅព្រឹកដ៏ភ្លឺថ្លាមានពន្លឺថ្ងៃពណ៌មាសចាំងកាត់ដើមឈើបៃតងខ្ចី កូនសេកបៃតងដ៏គួរឱ្យស្រឡាញ់ឈ្មោះ គីគី (Kiki) ភ្ញាក់ឡើងដោយច្រៀងយ៉ាងសប្បាយ ហើយស្រាប់តែឮសំឡេងយំស្រាលៗពីក្នុងព្រៃអ័ព្ទ!',
        en: 'As golden morning sunlight filters through the emerald treetops, Kiki — a small adorable green parrot with bright green feathers, a yellow chest, and a small orange beak — sings happily until a soft cry for help echoes from the misty forest!',
      },
      introduction: {
        km: 'គីគី ជាសេកបៃតងតូចជាងគេនៅភូមិដើមឈើ ប៉ុន្តែមានភ្នែកធំៗភ្លឺថ្លា ចិត្តរាក់ទាក់ និងក្លាហានបំផុត។ គីគី រស់នៅក្បែរមិត្តជិតស្និទ្ធគឺកូនទន្សាយឆ្លាត បូបូ (Bobo) ដែលតែងរួមដំណើរជាមួយគ្នា។',
        en: 'Kiki may be the smallest parrot in Emerald Canopy Village, yet with expressive large eyes and a warm, friendly heart, everyone loves Kiki. Together with clever bunny friend Bobo, Kiki loves brightening the meadow every morning.',
      },
      mainConflict: {
        km: 'ខ្យល់បក់ខ្លាំងមួយបានបំបែកផ្លូវក្នុងព្រៃវេទមន្ត ធ្វើឱ្យកូនសត្វតូចមួយវង្វេងនៅជ្រលងផ្សិតភ្លឺ មុនពេលថ្ងៃលិច។ សត្វធំៗខ្លាចខ្យល់ព្យុះមិនហ៊ានចូល ប៉ុន្តែ គីគី សម្រេចចិត្តហោះទៅជួយ!',
        en: 'A sudden gusty wind scatters fallen branches across the Magic Forest trail, stranding a lost little forest friend near the glowing mushroom valley before sunset. Larger birds hesitate in the breeze, but brave little Kiki decides to help!',
      },
      excitingEvents: {
        km: 'គីគី ហោះនាំផ្លូវដោយភាពឆ្លាតវៃ កាត់ស្ទឹងទឹកថ្លា និងដើមស្រល់ខ្ពស់ៗ ខណៈ បូបូ ជួយបង្ហាញផែនទីពីលើដី។ ពួកគេជួយគ្នាឆ្លងកាត់ខ្យល់បក់ ហើយ គីគី ប្រើសំឡេងច្រៀងកក់ក្តៅដើម្បីផ្តល់សញ្ញា និងលួងលោមមិត្តដែលភ័យខ្លាច។',
        en: 'Kiki glides nimbly between towering pines and over sparkling streams while Bobo guides from the mossy path below. Braving swirling leaves, Kiki sings a warm cheerful melody to locate and comfort their frightened friend.',
      },
      climax: {
        km: 'នៅពេលថ្ងៃលិចពណ៌ទឹកក្រូចចាប់ផ្តើមធ្លាក់ចុះ ស្ពានឈើចាស់ញ័រដោយខ្យល់! គីគី មិនរុញរាឡើយ គីគី ទទះស្លាបបៃតងយ៉ាងរឹងមាំ ហោះនាំផ្លូវថ្មីដែលមានពន្លឺផ្កាយ និងជួយដឹកនាំគ្រប់គ្នាឆ្លងផុតគ្រោះថ្នាក់ដោយសុវត្ថិភាព!',
        en: 'As fiery amber sunset clouds roll in, the old wooden bridge sways in the gust! Fearless despite its tiny size, Kiki flaps its bright green wings bravely, lights the safe shortcut through the sunlit clearing, and guides everyone safely across!',
      },
      ending: {
        km: 'ត្រឡប់មកដល់វាលស្មៅមានផ្កាចម្រុះពណ៌វិញ អ្នកភូមិសត្វទាំងអស់អបអរសាទរ គីគី និង បូបូ យ៉ាងរីករាយ។ គីគី ញញឹមយ៉ាងកក់ក្តៅ ហើយរាំអបអរមិត្តភាពក្រោមមេឃពណ៌មាស។',
        en: 'Back in the blooming sunlit meadow, the whole village cheers for Kiki and Bobo! With sparkling happy eyes, Kiki dances joyfully with friends beneath the glowing golden sky.',
      },
      moralLesson: {
        km: 'ទំហំរូបរាងមិនមែនជាកត្តាកំណត់ភាពក្លាហានទេ — បេះដូងដែលមានចិត្តល្អ និងការហ៊ានជួយអ្នកដទៃ ទើបធ្វើឱ្យយើងក្លាយជាវីរបុរសពិតប្រាកដ!',
        en: 'Size never defines courage — a kind heart willing to help a friend in need makes even the smallest parrot a true hero!',
      },
    },
    updatedAt: now,
  };

  const rawScenes: Array<
    Omit<SceneItem, 'imagePrompt' | 'imageNegativePrompt' | 'videoPrompt' | 'videoNegativePrompt'>
  > = [
    {
      id: 'sample-scene-1',
      order: 1,
      title: 'ឈុតទី ១ — ព្រឹកដ៏ស្រស់ស្អាតរបស់សេកបៃតង (Morning Song)',
      durationSec: 45,
      environmentPreset: 'cozy-village',
      timeOfDay: 'morning',
      cameraShot: 'wide',
      cameraMotion: 'zoom-in',
      bgmTrack: 'happy-day',
      bgmVolume: 0.35,
      props: [
        { id: 'sp-1', type: 'cottage', x: -2.4, y: 0, z: -1.8, rotY: 0.4, scale: 1.1 },
        { id: 'sp-2', type: 'flowers', x: 1.8, y: 0, z: 0.8, rotY: 0, scale: 1.0 },
      ],
      actors: [
        {
          characterId: kiki.id,
          x: -0.4,
          y: 0,
          z: 0.2,
          rotY: 0.15,
          scale: 1,
          action: 'wave',
          expression: 'happy',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 0.9,
          y: 0,
          z: -0.1,
          rotY: -0.25,
          scale: 1,
          action: 'idle',
          expression: 'excited',
          keyframes: [],
        },
      ],
      notes: 'អរុណសួស្តីព្រៃបៃតង! ថ្ងៃនេះមេឃស្រឡះស្អាតណាស់ បូបូ!',
      location: 'Emerald Canopy Cozy Village',
      characterActions:
        'Kiki the small green parrot cheerfully hops on a sunlit branch, spreads its bright green wings to wave hello, while Bobo the bunny waves back from the cobblestone path',
      facialExpressions:
        'Kiki has huge sparkling happy eyes and a cheerful warm smile with its small orange beak; Bobo smiles excitedly',
      lighting: getLightingDescription('morning'),
      background:
        'charming storybook wooden cottages nestled among emerald trees, blooming colorful flowerboxes, soft golden morning sunbeams',
      mood: 'cheerful, warm, magical morning wonder',
      dialogue: [
        {
          id: 'sd-1',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'អរុណសួស្តី បូបូ! ថ្ងៃនេះពន្លឺថ្ងៃស្រស់ស្អាតណាស់ តោះទៅលេងនៅវាលផ្កា!',
          textEn: 'Good morning, Bobo! The sunshine is so bright today — let’s go play in the flower meadow!',
          emotion: 'happy',
        },
        {
          id: 'sd-2',
          characterId: bobo.id,
          characterName: bobo.name,
          textKm: 'សួស្តី គីគី! រីករាយណាស់ដែលឃើញឯងច្រៀងយ៉ាងពិរោះ!',
          textEn: 'Hi Kiki! Hearing your morning song always makes my day!',
          emotion: 'excited',
        },
      ],
      narrationKm: story.sections.openingHook.km,
      narrationEn: story.sections.openingHook.en,
      subtitleText: 'អរុណសួស្តី បូបូ! ថ្ងៃនេះពន្លឺថ្ងៃស្រស់ស្អាតណាស់!',
      transition: 'fade',
      animationSpeed: 'normal',
      environmentalMovement: getEnvironmentMeta('cozy-village').envMotion,
    },
    {
      id: 'sample-scene-2',
      order: 2,
      title: 'ឈុតទី ២ — សំឡេងហៅជួយពីព្រៃអ័ព្ទ (Echo in the Meadow)',
      durationSec: 45,
      environmentPreset: 'sunny-meadow',
      timeOfDay: 'day',
      cameraShot: 'medium',
      cameraMotion: 'pan-right',
      bgmTrack: 'happy-day',
      bgmVolume: 0.3,
      props: [
        { id: 'sp-3', type: 'round-tree', x: -2.2, y: 0, z: -1.6, rotY: 0, scale: 1.2 },
        { id: 'sp-4', type: 'flowers', x: 0.2, y: 0, z: 1.2, rotY: 0, scale: 1.1 },
      ],
      actors: [
        {
          characterId: kiki.id,
          x: -0.6,
          y: 0,
          z: 0.1,
          rotY: 0.3,
          scale: 1,
          action: 'talk',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 0.75,
          y: 0,
          z: -0.1,
          rotY: -0.3,
          scale: 1,
          action: 'idle',
          expression: 'surprised',
          keyframes: [],
        },
      ],
      notes: 'ឈប់សិន បូបូ! ឯងឮសំឡេងនរណាហៅជួយពីក្នុងព្រៃនោះទេ?',
      location: 'Sunlit Wildflower Meadow Bordering the Forest',
      characterActions:
        'Kiki tilts its green feathered head attentively, listening toward the misty tall trees, lifting one wing carefully as Bobo perks up his tall bunny ears',
      facialExpressions:
        'Kiki’s large expressive eyes widen with gentle concern and curiosity; Bobo looks startled and attentive',
      lighting: getLightingDescription('day'),
      background:
        'vibrant green meadow dotted with pastel flowers transitioning into tall misty emerald forest trees in the background',
      mood: 'curious turning into urgent concern',
      dialogue: [
        {
          id: 'sd-3',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'ឈប់សិន បូបូ! ឯងឮសំឡេងកូនសត្វហៅជួយពីក្នុងព្រៃនោះទេ?',
          textEn: 'Wait, Bobo! Do you hear a tiny voice calling for help from the forest?',
          emotion: 'surprised',
        },
      ],
      narrationKm: story.sections.introduction.km,
      narrationEn: story.sections.introduction.en,
      subtitleText: 'ឈប់សិន បូបូ! ឯងឮសំឡេងកូនសត្វហៅជួយពីក្នុងព្រៃនោះទេ?',
      transition: 'dissolve',
      animationSpeed: 'normal',
      environmentalMovement: getEnvironmentMeta('sunny-meadow').envMotion,
    },
    {
      id: 'sample-scene-3',
      order: 3,
      title: 'ឈុតទី ៣ — ការសម្រេចចិត្តដ៏ក្លាហាន (A Brave Decision)',
      durationSec: 45,
      environmentPreset: 'magic-forest',
      timeOfDay: 'day',
      cameraShot: 'closeup',
      cameraMotion: 'zoom-in',
      bgmTrack: 'playful-mystery',
      bgmVolume: 0.35,
      props: [{ id: 'sp-5', type: 'pine-tree', x: 2.1, y: 0, z: -1.5, rotY: 0, scale: 1.2 }],
      actors: [
        {
          characterId: kiki.id,
          x: 0,
          y: 0,
          z: 0.3,
          rotY: 0,
          scale: 1,
          action: 'talk',
          expression: 'excited',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 1.15,
          y: 0,
          z: -0.25,
          rotY: -0.35,
          scale: 1,
          action: 'idle',
          expression: 'shy',
          keyframes: [],
        },
      ],
      notes: 'ទោះបីខ្ញុំមានខ្លួនតូច តែខ្ញុំមិនអាចទុកមិត្តចោលទេ! តោះទៅជួយគ្នា!',
      location: 'Entrance of the Enchanted Emerald Forest',
      characterActions:
        'Kiki puffs out its sunny yellow chest proudly, folds its bright green wings firmly with determination, and nods reassuringly to Bobo',
      facialExpressions:
        'Kiki shows fierce cute determination in its large shining eyes and confident smile; Bobo looks inspired and reassured',
      lighting: 'dappled forest sunlight piercing soft swirling mist with crisp glowing rim light on Kiki’s green feathers',
      background:
        'giant mossy forest archway, swirling emerald leaves, soft glowing blue mushrooms lining the winding trail',
      mood: 'courageous, inspiring, emotional turning point',
      dialogue: [
        {
          id: 'sd-4',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'ទោះបីខ្ញុំមានខ្លួនតូច តែខ្ញុំមិនអាចទុកមិត្តចោលក្នុងព្រៃទេ! តោះទៅជួយគ្នា!',
          textEn: 'Even though I am small, I cannot leave a friend lost in the woods! Let’s go help!',
          emotion: 'excited',
        },
      ],
      narrationKm: story.sections.mainConflict.km,
      narrationEn: story.sections.mainConflict.en,
      subtitleText: 'ទោះបីខ្ញុំមានខ្លួនតូច តែខ្ញុំមិនអាចទុកមិត្តចោលទេ!',
      transition: 'cut',
      animationSpeed: 'normal',
      environmentalMovement: getEnvironmentMeta('magic-forest').envMotion,
    },
    {
      id: 'sample-scene-4',
      order: 4,
      title: 'ឈុតទី ៤ — ហោះកាត់ព្រៃផ្សិតភ្លឺ (Through the Glowing Woods)',
      durationSec: 45,
      environmentPreset: 'magic-forest',
      timeOfDay: 'day',
      cameraShot: 'wide',
      cameraMotion: 'pan-right',
      bgmTrack: 'adventure',
      bgmVolume: 0.4,
      props: [
        { id: 'sp-6', type: 'rock', x: -1.8, y: 0, z: 0.4, rotY: 0.3, scale: 1.1 },
        { id: 'sp-7', type: 'pine-tree', x: -2.5, y: 0, z: -1.8, rotY: 0, scale: 1.3 },
      ],
      actors: [
        {
          characterId: kiki.id,
          x: -0.7,
          y: 0,
          z: 0.2,
          rotY: 0.45,
          scale: 1,
          action: 'run',
          expression: 'excited',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 0.7,
          y: 0,
          z: 0.1,
          rotY: 0.35,
          scale: 1,
          action: 'walk',
          expression: 'happy',
          keyframes: [],
        },
      ],
      notes: 'តាមខ្ញុំមក បូបូ! ខ្ញុំឃើញស្នាមជើងតូចៗនៅជិតស្ទឹងខាងមុខហើយ!',
      location: 'Glowing Mushroom Trail in Magic Forest',
      characterActions:
        'Kiki dashes and flutters energetically forward with bright green wings spread wide while Bobo jogs happily along the mossy forest trail',
      facialExpressions: 'Kiki looks focused, joyful, and energetic with sparkling wide eyes',
      lighting: 'vibrant volumetric sunbeams slicing through lush emerald canopy, glowing turquoise and amber forest accents',
      background:
        'winding forest path, sparkling crystal creek, oversized colorful mushrooms, dappled ferns and wooden stepping stones',
      mood: 'adventurous, dynamic, playful momentum',
      dialogue: [
        {
          id: 'sd-5',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'តាមខ្ញុំមក បូបូ! ខ្ញុំឃើញស្នាមជើងតូចៗនៅក្បែរស្ទឹងខាងមុខហើយ!',
          textEn: 'Follow me, Bobo! I spotted tiny footprints by the sparkling stream ahead!',
          emotion: 'excited',
        },
      ],
      narrationKm: story.sections.excitingEvents.km,
      narrationEn: story.sections.excitingEvents.en,
      subtitleText: 'តាមខ្ញុំមក បូបូ! ខ្ញុំឃើញស្នាមជើងតូចៗនៅខាងមុខហើយ!',
      transition: 'wipe',
      animationSpeed: 'dynamic',
      environmentalMovement:
        'fluttering green leaves swirling in the breeze, sparkling creek water rushing softly, drifting golden pollen',
    },
    {
      id: 'sample-scene-5',
      order: 5,
      title: 'ឈុតទី ៥ — សំឡេងច្រៀងផ្តល់ក្តីសង្ឃឹម (Song of Comfort)',
      durationSec: 45,
      environmentPreset: 'magic-forest',
      timeOfDay: 'sunset',
      cameraShot: 'medium',
      cameraMotion: 'orbit-gentle',
      bgmTrack: 'gentle-lullaby',
      bgmVolume: 0.35,
      props: [{ id: 'sp-8', type: 'campfire', x: 0.1, y: 0, z: -0.9, rotY: 0, scale: 0.9 }],
      actors: [
        {
          characterId: kiki.id,
          x: -0.35,
          y: 0,
          z: 0.2,
          rotY: 0.2,
          scale: 1,
          action: 'talk',
          expression: 'happy',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 0.85,
          y: 0,
          z: -0.1,
          rotY: -0.25,
          scale: 1,
          action: 'sit',
          expression: 'happy',
          keyframes: [],
        },
      ],
      notes: 'កុំយំអីណា! ពួកយើងមកដល់ហើយ យើងនឹងនាំឯងត្រឡប់ទៅផ្ទះវិញដោយសុវត្ថិភាព!',
      location: 'Sheltered Sunset Clearing',
      characterActions:
        'Kiki gently flutters down beside the mossy rock, opens its small orange beak to sing a comforting melody, tilting its green head warmly',
      facialExpressions: 'warm empathetic gentle eyes, soft comforting smile, tender rosy cheeks',
      lighting: getLightingDescription('sunset'),
      background:
        'cozy mossy clearing surrounded by warm amber-lit pine trees and golden evening mist',
      mood: 'heartwarming, tender, comforting',
      dialogue: [
        {
          id: 'sd-6',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'កុំភ័យណា! ពួកយើងមកដល់ហើយ យើងនឹងនាំឯងត្រឡប់ទៅផ្ទះវិញដោយសុវត្ថិភាព!',
          textEn: 'Don’t be scared! We are here now, and we will guide you safely home!',
          emotion: 'happy',
        },
      ],
      narrationKm: 'សំឡេងច្រៀងដ៏កក់ក្តៅរបស់ គីគី ធ្វើឱ្យមិត្តតូចឈប់ភ័យខ្លាច ហើយមានកម្លាំងចិត្តឡើងវិញ។',
      narrationEn: 'Kiki’s gentle, cheerful song calms every fear and fills the clearing with hope.',
      subtitleText: 'កុំភ័យណា! ពួកយើងនឹងនាំឯងត្រឡប់ទៅផ្ទះវិញដោយសុវត្ថិភាព!',
      transition: 'dissolve',
      animationSpeed: 'slow',
      environmentalMovement: 'warm golden sunset rays glimmering gently through swaying branches, glowing fireflies rising',
    },
    {
      id: 'sample-scene-6',
      order: 6,
      title: 'ឈុតទី ៦ — ឆ្លងកាត់ខ្យល់ព្យុះមុនថ្ងៃលិច (The Brave Rescue)',
      durationSec: 45,
      environmentPreset: 'sunny-beach',
      timeOfDay: 'sunset',
      cameraShot: 'low-angle',
      cameraMotion: 'zoom-in',
      bgmTrack: 'adventure',
      bgmVolume: 0.45,
      props: [{ id: 'sp-9', type: 'rock', x: 1.9, y: 0, z: -1.1, rotY: 0, scale: 1.25 }],
      actors: [
        {
          characterId: kiki.id,
          x: 0,
          y: 0,
          z: 0.25,
          rotY: 0,
          scale: 1.05,
          action: 'jump',
          expression: 'excited',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: -1.1,
          y: 0,
          z: -0.2,
          rotY: 0.35,
          scale: 1,
          action: 'celebrate',
          expression: 'surprised',
          keyframes: [],
        },
      ],
      notes: 'ប្រុងប្រយ័ត្ន! ហោះតាមពន្លឺថ្ងៃលិចខាងនេះ ផ្លូវសុវត្ថិភាពនៅត្រង់នេះហើយ!',
      location: 'Golden Riverbank Crossing at Sunset',
      characterActions:
        'Kiki leaps heroically into the sunset breeze, flapping its bright green wings strongly against the wind to guide everyone along the safe sunlit crossing',
      facialExpressions: 'heroic determined sparkling large eyes, fearless joyful expression',
      lighting: 'dramatic golden-hour sunset sky with brilliant coral rim lighting illuminating Kiki’s green feathers and yellow chest',
      background:
        'sparkling sunset river crossing, golden sandy bank, swaying palms and dramatic glowing clouds',
      mood: 'epic, heroic, exhilarating climax',
      dialogue: [
        {
          id: 'sd-7',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'តាមពន្លឺខាងនេះមក! ផ្លូវសុវត្ថិភាពនៅខាងមុខហើយ យើងជិតដល់ផ្ទះហើយ!',
          textEn: 'This way toward the golden light! The safe path is right ahead — we’re almost home!',
          emotion: 'excited',
        },
      ],
      narrationKm: story.sections.climax.km,
      narrationEn: story.sections.climax.en,
      subtitleText: 'តាមពន្លឺខាងនេះមក! ផ្លូវសុវត្ថិភាពនៅខាងមុខហើយ!',
      transition: 'zoom',
      animationSpeed: 'dynamic',
      environmentalMovement:
        'golden leaves gusting dramatically across the sunset sky, sparkling river waves shimmering, clouds drifting rapidly',
    },
    {
      id: 'sample-scene-7',
      order: 7,
      title: 'ឈុតទី ៧ — ពិធីអបអរនៅវាលស្មៅផ្កា (Meadow Celebration)',
      durationSec: 45,
      environmentPreset: 'sunny-meadow',
      timeOfDay: 'sunset',
      cameraShot: 'wide',
      cameraMotion: 'orbit-gentle',
      bgmTrack: 'happy-day',
      bgmVolume: 0.4,
      props: [
        { id: 'sp-10', type: 'gift-box', x: 0, y: 0, z: 0.9, rotY: 0.2, scale: 0.9 },
        { id: 'sp-11', type: 'flowers', x: -1.7, y: 0, z: 0.5, rotY: 0, scale: 1.2 },
      ],
      actors: [
        {
          characterId: kiki.id,
          x: -0.55,
          y: 0,
          z: 0.1,
          rotY: 0.15,
          scale: 1,
          action: 'dance',
          expression: 'excited',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 0.65,
          y: 0,
          z: 0.1,
          rotY: -0.15,
          scale: 1,
          action: 'celebrate',
          expression: 'excited',
          keyframes: [],
        },
      ],
      notes: 'ជយោ! គីគី សេកបៃតងដ៏ក្លាហាន! អរគុណណាស់ដែលបានជួយពួកយើង!',
      location: 'Blooming Golden Meadow',
      characterActions:
        'Kiki dances joyfully flapping its bright green wings in celebration while Bobo jumps and cheers happily amidst floating flower petals',
      facialExpressions: 'beaming joyful smiles, twinkling happy eyes, rosy blushing cheeks',
      lighting: getLightingDescription('sunset'),
      background:
        'festive sunlit meadow full of blooming flowers, colorful garlands, warm golden twilight sky',
      mood: 'triumphant, festive, pure joy',
      dialogue: [
        {
          id: 'sd-8',
          characterId: bobo.id,
          characterName: bobo.name,
          textKm: 'ជយោ! គីគី ពិតជាសេកបៃតងដ៏ក្លាហាន និងចិត្តល្អបំផុត!',
          textEn: 'Hooray! Kiki really is the bravest and kindest little green parrot!',
          emotion: 'excited',
        },
      ],
      narrationKm: story.sections.ending.km,
      narrationEn: story.sections.ending.en,
      subtitleText: 'ជយោ! គីគី ពិតជាសេកបៃតងដ៏ក្លាហានបំផុត!',
      transition: 'dissolve',
      animationSpeed: 'normal',
      environmentalMovement: 'flower petals fluttering through golden air, grass swaying rhythmically in a warm evening breeze',
    },
    {
      id: 'sample-scene-8',
      order: 8,
      title: 'ឈុតទី ៨ — មេរៀននៃភាពក្លាហាន (Moral & Sweet Farewell)',
      durationSec: 45,
      environmentPreset: 'cozy-village',
      timeOfDay: 'morning',
      cameraShot: 'closeup',
      cameraMotion: 'zoom-in',
      bgmTrack: 'gentle-lullaby',
      bgmVolume: 0.35,
      props: [{ id: 'sp-12', type: 'flowers', x: 1.5, y: 0, z: 0.5, rotY: 0, scale: 1.0 }],
      actors: [
        {
          characterId: kiki.id,
          x: 0,
          y: 0,
          z: 0.25,
          rotY: 0,
          scale: 1,
          action: 'wave',
          expression: 'happy',
          keyframes: [],
        },
        {
          characterId: bobo.id,
          x: 1.1,
          y: 0,
          z: -0.2,
          rotY: -0.25,
          scale: 1,
          action: 'wave',
          expression: 'happy',
          keyframes: [],
        },
      ],
      notes: 'សូមចងចាំណា៖ ទោះបីយើងមានខ្លួនតូច ប៉ុន្តែចិត្តក្លាហាន និងចិត្តល្អ ធ្វើឱ្យយើងក្លាយជាវីរបុរសបាន! ជួបគ្នាវគ្គក្រោយ!',
      location: 'Sunlit Village Overlook',
      characterActions:
        'Kiki looks warmly toward the camera and waves one bright green wing gently while Bobo waves happily in the soft bokeh background',
      facialExpressions: 'warm loving smile, sparkling large friendly eyes, soft rosy blush',
      lighting: getLightingDescription('morning'),
      background:
        'soft golden morning bokeh over the cozy village cottages, gentle floating sparkles and pastel sky',
      mood: 'inspiring, warm, heartwarming storybook finale',
      dialogue: [
        {
          id: 'sd-9',
          characterId: kiki.id,
          characterName: kiki.name,
          textKm: 'សូមចងចាំណា៖ បេះដូងក្លាហាន និងចិត្តល្អ ធ្វើឱ្យយើងក្លាយជាវីរបុរសបាន! ជួបគ្នាវគ្គក្រោយ!',
          textEn: 'Remember: a brave and kind heart makes anyone a true hero! See you in the next story!',
          emotion: 'happy',
        },
      ],
      narrationKm: story.sections.moralLesson.km,
      narrationEn: story.sections.moralLesson.en,
      subtitleText: 'បេះដូងក្លាហាន និងចិត្តល្អ ធ្វើឱ្យយើងក្លាយជាវីរបុរសបាន! ជួបគ្នាវគ្គក្រោយ!',
      transition: 'fade',
      animationSpeed: 'slow',
      environmentalMovement: 'soft sunlit golden sparkles drifting gently, pastel clouds gliding slowly overhead',
    },
  ];

  const scenes: SceneItem[] = rawScenes.map((raw) => {
    const sceneChars = [kiki, bobo];
    const stub: SceneItem = {
      ...raw,
      imagePrompt: '',
      imageNegativePrompt: '',
      videoPrompt: '',
      videoNegativePrompt: '',
    };
    const img = buildSceneImagePrompt({
      scene: stub,
      characters: sceneChars,
      aspectRatio: '16:9',
      visualStyle: DEFAULT_CARTOON_STYLE,
    });
    const vid = buildSceneVideoPrompt({
      scene: stub,
      characters: sceneChars,
    });
    return {
      ...stub,
      imagePrompt: img.prompt,
      imageNegativePrompt: img.negativePrompt,
      videoPrompt: vid.prompt,
      videoNegativePrompt: vid.negativePrompt,
    };
  });

  return {
    id: SAMPLE_PARROT_PROJECT_ID,
    schemaVersion: 3,
    title: 'The Brave Green Parrot (សេកបៃតងដ៏ក្លាហាន)',
    description:
      'គម្រោងគំរូពេញលេញ៖ សេកបៃតងតូចដ៏គួរឱ្យស្រឡាញ់ គីគី (Kiki) មានរោមពណ៌បៃតងភ្លឺ ទ្រូងពណ៌លឿង ចំពុះពណ៌ទឹកក្រូចតូច និងភ្នែកធំៗរស់រវើក — បង្ហាញលំហូរផលិតកម្ម 3D ពេញលេញ ៨ ឈុត (~៦ នាទី)។',
    aspectRatio: '16:9',
    resolution: '720p',
    targetMinutes: 6,
    accentColor: '#1EA66D',
    renderStyle: 'cute-3d',
    visualStyle: DEFAULT_CARTOON_STYLE,
    story,
    scenes,
    characterIds: [kiki.id, bobo.id],
    isSample: true,
    createdAt: now - 5000,
    updatedAt: now,
  };
}

export const SAMPLE_KHMER_TOON_PROJECT_ID = 'sample-khmer-toon-funeral';

/**
 * Khmer Toon 3D Demo Project matching the ink-outlined Cambodian night funeral &
 * village well 3D aesthetic (with bold black outlines, funeral canopy, ornate coffin,
 * bamboo loudspeaker pole, Khmer villager outfits, and yellow-highlight subtitles).
 */
export function createKhmerToonHorrorDemoProject(): CartoonProject {
  const now = Date.now();
  const starters = createStarterCharacters();
  const samnang = starters.find((c) => c.id === 'starter-khmer-samnang')!;
  const pouVanna = starters.find((c) => c.id === 'starter-khmer-vanna')!;
  const sreyNeang = starters.find((c) => c.id === 'starter-khmer-neang')!;

  const khmerStyle =
    'Stylized 3D cel-shaded Khmer cartoon animation with bold dark ink outlines, expressive oval faces with large wide white eyes, traditional Cambodian wooden stilt houses and funeral tent canopy, dark starry night sky with faint crimson-purple horizon, warm hanging string bulbs, subtle dark cinematic vignette and film grain, consistent character design';

  const story: ProjectStoryData = {
    idea: 'មេក្រូបុណ្យសពនៅកណ្តាលភូមិស្រាប់តែបន្លឺសំឡេងហៅឈ្មោះអ្នកភូមិដោយខ្លួនឯងនៅពាក់កណ្តាលអធ្រាត្រ ធ្វើឱ្យ សំណាង ពូវណ្ណា និង ស្រីនាង ភ្ញាក់ផ្អើល និងស្វែងរកការពិតអាថ៌កំបាំង។',
    titleKm: 'មេក្រូបុណ្យសព (Khmer Toon 3D)',
    titleEn: 'The Funeral Loudspeaker — Khmer Toon 3D Demo',
    genre: 'khmer-horror',
    targetAudience: 'youth',
    outputLanguage: 'bilingual',
    durationMinutes: 5,
    structure: 'three-act',
    generatedBy: 'demo',
    sections: {
      openingHook: {
        km: 'នៅយប់ស្ងាត់កណ្តាលភូមិ ក្រោមភ្លើងអំពូលរោងបុណ្យសពពណ៌លឿងស្រទន់ សំឡេងមេក្រូលើបង្គោលឫស្សីស្រាប់តែបន្លឺឡើងទាំងគ្មាននរណាបើក!',
        en: 'In the quiet village midnight beneath warm funeral canopy bulbs, the bamboo-pole loudspeaker suddenly crackles to life on its own!',
      },
      introduction: {
        km: 'សំណាង ពូវណ្ណា និង ស្រីនាង កំពុងអង្គុយកំដរបុណ្យសពនៅមុខក្ដារមឈូស ដោយពាក់អាវស ក្រមាខ្មែរ និងសំពត់ខ្មៅតាមប្រពៃណី។',
        en: 'Samnang, Pou Vanna, and Srey Neang keep vigil before the ornate Khmer coffin wearing traditional white funeral shirts, krama scarf, and dark sampot.',
      },
      mainConflict: {
        km: 'សំឡេងដ៏ត្រជាក់ស្រៀវចេញពីមេក្រូបានហៅឈ្មោះអ្នកភូមិម្នាក់ម្ដងៗ ទោះបីខ្សែភ្លើងមេក្រូត្រូវបានដកចេញរួចហើយក៏ដោយ!',
        en: 'A chilling voice echoes from the twin horn speakers calling villagers by name — even after the cable is completely unplugged!',
      },
      excitingEvents: {
        km: 'សំណាង និង ស្រីនាង ដើរទៅពិនិត្យក្បែរអណ្ដូងទឹកចាស់ក្រោមអំពូលភ្លើងតែមួយដួង ខណៈខ្យល់យប់បក់ដើមអម្ពិលយ៉ាងរន្ធត់។',
        en: 'Samnang and Srey Neang investigate near the old village stone well beneath a single glowing bulb as the night wind rustles the tamarind trees.',
      },
      climax: {
        km: 'ពូវណ្ណា ប្រញាប់ហៅគ្រប់គ្នាត្រឡប់មករោងបុណ្យ ហើយសំឡេងមេក្រូបន្លឺខ្លាំងឡើង បង្ហាញការពិតអាថ៌កំបាំងដែលគេលាក់បាំងជាយូរមកហើយ។',
        en: 'Pou Vanna rushes everyone back to the funeral tent as the loudspeaker echoes one final chilling revelation from the past.',
      },
      ending: {
        km: 'បន្ទាប់ពីគ្រប់គ្នាដឹងការពិត និងអុជធូបសុំខមាទោស សំឡេងមេក្រូក៏ស្ងប់ស្ងាត់វិញក្រោមមេឃផ្កាយដ៏ស្ងប់។',
        en: 'Once the hidden truth is acknowledged and incense is respectfully lit, the loudspeaker falls silent beneath the starry sky.',
      },
      moralLesson: {
        km: 'ភាពស្មោះត្រង់ និងការគោរពគ្នាទៅវិញទៅមក នាំមកនូវសេចក្តីសុខពិតប្រាកដក្នុងភូមិ។',
        en: 'Honesty and respect always bring lasting peace to the village.',
      },
    },
    updatedAt: now,
  };

  const rawScenes: Array<
    Omit<SceneItem, 'imagePrompt' | 'imageNegativePrompt' | 'videoPrompt' | 'videoNegativePrompt'>
  > = [
    {
      id: 'khmer-toon-scene-1',
      order: 1,
      title: 'ឈុតទី ១ — រោងបុណ្យសព និងមេក្រូពេលយប់ (Funeral Tent & Loudspeaker)',
      durationSec: 10,
      environmentPreset: 'khmer-funeral-village',
      timeOfDay: 'night',
      cameraShot: 'wide',
      cameraMotion: 'orbit-gentle',
      bgmTrack: 'khmer-horror-drone',
      bgmVolume: 0.42,
      props: [],
      actors: [
        {
          characterId: samnang.id,
          x: -1.45,
          y: 0,
          z: 0.75,
          rotY: 0.28,
          scale: 0.96,
          action: 'talk',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: pouVanna.id,
          x: 1.18,
          y: 0,
          z: 0.62,
          rotY: -0.25,
          scale: 0.98,
          action: 'idle',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: sreyNeang.id,
          x: 1.98,
          y: 0,
          z: 0.92,
          rotY: -0.38,
          scale: 0.94,
          action: 'idle',
          expression: 'sad',
          keyframes: [],
        },
      ],
      notes: 'នៅយប់ស្ងាត់កណ្តាលភូមិ សំឡេងមេក្រូបុណ្យសពស្រាប់តែបន្លឺឡើង...',
      location: 'Cambodian Village Night Funeral Tent',
      characterActions:
        'Samnang in white funeral shirt and mourning headband turns startled toward the bamboo loudspeaker while Pou Vanna with checkered krama scarf and Srey Neang in dark sampot freeze under the funeral canopy',
      facialExpressions:
        'Huge wide white toon eyes with dark pupils, shocked worried eyebrows, crisp ink outlines',
      lighting:
        'Warm yellow glow from hanging funeral canopy bulbs contrasting against deep starry indigo night sky and dark wooden stilt houses',
      background: getEnvironmentMeta('khmer-funeral-village').background,
      mood: 'eerie Cambodian village night suspense',
      dialogue: [
        {
          id: 'kt-dlg-1',
          characterId: samnang.id,
          characterName: samnang.name,
          textKm: 'ពូវណ្ណា! ឮសំឡេងមេក្រូបុណ្យសពហៅឈ្មោះអ្នកភូមិទេ? គ្មានអ្នកណានៅជិតម៉ាស៊ីនទេ!',
          textEn: 'Pou Vanna! Did you hear the funeral loudspeaker calling names? Nobody is near the amp!',
          emotion: 'surprised',
        },
      ],
      narrationKm: story.sections.openingHook.km,
      narrationEn: story.sections.openingHook.en,
      subtitleText: 'នៅយប់ស្ងាត់កណ្តាលភូមិ សំឡេងមេក្រូបុណ្យសព ស្រាប់តែបន្លឺឡើង!',
      transition: 'fade',
      animationSpeed: 'slow',
      environmentalMovement: getEnvironmentMeta('khmer-funeral-village').envMotion,
    },
    {
      id: 'khmer-toon-scene-2',
      order: 2,
      title: 'ឈុតទី ២ — មុខក្ដារមឈូស និងរូបថតអាថ៌កំបាំង (Coffin Altar Close-Up)',
      durationSec: 12,
      environmentPreset: 'khmer-funeral-village',
      timeOfDay: 'night',
      cameraShot: 'closeup',
      cameraMotion: 'static',
      bgmTrack: 'khmer-horror-drone',
      bgmVolume: 0.45,
      props: [],
      actors: [
        {
          characterId: pouVanna.id,
          x: -0.55,
          y: 0,
          z: -0.2,
          rotY: 0.2,
          scale: 1.02,
          action: 'talk',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: samnang.id,
          x: 0.6,
          y: 0,
          z: -0.15,
          rotY: -0.22,
          scale: 1,
          action: 'idle',
          expression: 'sad',
          keyframes: [],
        },
      ],
      notes: 'ពូវណ្ណា៖ ខ្សែភ្លើងមេក្រូដកចេញតាំងពីម៉ោងដប់ម្ល៉េះ ហេតុអ្វីនៅមានសំឡេងទៀត?',
      location: 'Ornate Khmer Coffin Altar under Funeral Canopy',
      characterActions:
        'Pou Vanna whispers tensely beside the glowing candles and framed elder portrait in front of the ornate red-and-gold Khmer coffin',
      facialExpressions: 'Wide tense eyes, furrowed brow, nervous expression with crisp ink outlines',
      lighting: 'Flickering warm orange candlelight illuminating faces against white-and-black funeral curtain',
      background: getEnvironmentMeta('khmer-funeral-village').background,
      mood: 'chilling suspense and village mystery',
      dialogue: [
        {
          id: 'kt-dlg-2',
          characterId: pouVanna.id,
          characterName: pouVanna.name,
          textKm: 'ខ្សែភ្លើងមេក្រូដកចេញតាំងពីម៉ោងដប់ម្ល៉េះ ហេតុអ្វីនៅមានសំឡេងហៅឈ្មោះទៀត?',
          textEn: 'The speaker cord was unplugged at ten o’clock — why is it still calling names?',
          emotion: 'surprised',
        },
      ],
      narrationKm: story.sections.mainConflict.km,
      narrationEn: story.sections.mainConflict.en,
      subtitleText: 'ខ្សែភ្លើងមេក្រូ ដកចេញរួចហើយ ហេតុអ្វីនៅមានសំឡេងទៀត?',
      transition: 'cut',
      animationSpeed: 'slow',
      environmentalMovement: getEnvironmentMeta('khmer-funeral-village').envMotion,
    },
    {
      id: 'khmer-toon-scene-3',
      order: 3,
      title: 'ឈុតទី ៣ — អណ្ដូងទឹកចាស់ក្រោមអំពូលភ្លើង (Old Village Well at Night)',
      durationSec: 12,
      environmentPreset: 'khmer-night-well',
      timeOfDay: 'night',
      cameraShot: 'medium',
      cameraMotion: 'orbit-gentle',
      bgmTrack: 'khmer-horror-drone',
      bgmVolume: 0.42,
      props: [],
      actors: [
        {
          characterId: samnang.id,
          x: 0.55,
          y: 0,
          z: 0.55,
          rotY: -0.32,
          scale: 1,
          action: 'walk',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: sreyNeang.id,
          x: 1.45,
          y: 0,
          z: 0.45,
          rotY: -0.45,
          scale: 0.96,
          action: 'talk',
          expression: 'sad',
          keyframes: [],
        },
      ],
      notes: 'ស្រីនាង៖ សំណាង! ឮសំឡេងដូចមានមនុស្សដើរក្បែរអណ្ដូងទឹកចាស់នេះទេ?',
      location: 'Old Cambodian Village Well at Night',
      characterActions:
        'Samnang and Srey Neang cautiously approach the circular stone village well lit by a single warm bare bulb beneath its wooden roof',
      facialExpressions: 'Wide alert fearful eyes glancing toward the dark tamarind tree shadows',
      lighting: 'Single warm overhead tungsten bulb glowing over the well surrounded by dark starry night',
      background: getEnvironmentMeta('khmer-night-well').background,
      mood: 'atmospheric rural Cambodian night suspense',
      dialogue: [
        {
          id: 'kt-dlg-3',
          characterId: sreyNeang.id,
          characterName: sreyNeang.name,
          textKm: 'សំណាង! ឮសំឡេងខ្សឹបចេញពីក្បែរអណ្ដូងទឹកចាស់នេះទេ?',
          textEn: 'Samnang! Do you hear someone whispering near the old village well?',
          emotion: 'sad',
        },
      ],
      narrationKm: story.sections.excitingEvents.km,
      narrationEn: story.sections.excitingEvents.en,
      subtitleText: 'សំណាង ឮសំឡេងខ្សឹប ក្បែរអណ្ដូងទឹកចាស់ នេះទេ?',
      transition: 'dissolve',
      animationSpeed: 'slow',
      environmentalMovement: getEnvironmentMeta('khmer-night-well').envMotion,
    },
    {
      id: 'khmer-toon-scene-4',
      order: 4,
      title: 'ឈុតទី ៤ — សំឡេងហៅឈ្មោះពីលើបង្គោលមេក្រូ (Voice from the Loudspeaker)',
      durationSec: 10,
      environmentPreset: 'khmer-funeral-village',
      timeOfDay: 'night',
      cameraShot: 'low-angle',
      cameraMotion: 'zoom-in',
      bgmTrack: 'khmer-horror-drone',
      bgmVolume: 0.5,
      props: [],
      actors: [
        {
          characterId: samnang.id,
          x: -0.9,
          y: 0,
          z: 0.6,
          rotY: -0.45,
          scale: 1,
          action: 'idle',
          expression: 'surprised',
          keyframes: [],
        },
        {
          characterId: pouVanna.id,
          x: 0.3,
          y: 0,
          z: 0.55,
          rotY: -0.55,
          scale: 1.02,
          action: 'talk',
          expression: 'angry',
          keyframes: [],
        },
      ],
      notes: 'មេក្រូបុណ្យសពបន្លឺឡើងម្ដងទៀត ធ្វើឱ្យអ្នកភូមិទាំងអស់ងើយមើលទៅលើមេឃយប់!',
      location: 'Beneath the Tall Bamboo Loudspeaker Pole',
      characterActions:
        'Samnang and Pou Vanna look upward in shock toward the twin funnel loudspeakers towering against the starry night sky',
      facialExpressions: 'Dramatic wide eyes and tense expression in low-angle silhouette lighting',
      lighting: 'Moody low-angle rim light from funeral bulbs against deep starry indigo sky',
      background: getEnvironmentMeta('khmer-funeral-village').background,
      mood: 'dramatic chilling climax',
      dialogue: [
        {
          id: 'kt-dlg-4',
          characterId: pouVanna.id,
          characterName: pouVanna.name,
          textKm: 'កុំរត់ចោលគ្នា! ប្រញាប់អុជធូបសុំខមាទោសឥឡូវនេះ!',
          textEn: 'Stay together! Hurry and light incense to ask for forgiveness right now!',
          emotion: 'angry',
        },
      ],
      narrationKm: story.sections.climax.km,
      narrationEn: story.sections.climax.en,
      subtitleText: 'កុំរត់ចោលគ្នា ប្រញាប់អុជធូប សុំខមាទោស ឥឡូវនេះ!',
      transition: 'fade',
      animationSpeed: 'normal',
      environmentalMovement: getEnvironmentMeta('khmer-funeral-village').envMotion,
    },
  ];

  const scenes: SceneItem[] = rawScenes.map((raw) => {
    const sceneChars = [samnang, pouVanna, sreyNeang];
    const stub: SceneItem = {
      ...raw,
      imagePrompt: '',
      imageNegativePrompt: '',
      videoPrompt: '',
      videoNegativePrompt: '',
    };
    const img = buildSceneImagePrompt({
      scene: stub,
      characters: sceneChars,
      aspectRatio: '16:9',
      visualStyle: khmerStyle,
    });
    const vid = buildSceneVideoPrompt({
      scene: stub,
      characters: sceneChars,
    });
    return {
      ...stub,
      imagePrompt: img.prompt,
      imageNegativePrompt: img.negativePrompt,
      videoPrompt: vid.prompt,
      videoNegativePrompt: vid.negativePrompt,
    };
  });

  return {
    id: SAMPLE_KHMER_TOON_PROJECT_ID,
    schemaVersion: 3,
    title: 'មេក្រូបុណ្យសព (Khmer Toon 3D Demo)',
    description:
      'គម្រោងគំរូស្ទីល 3D Khmer Toon (ដូចរូបភាពគំរូ)៖ មានស៊ុមខ្មៅច្បាស់ (Ink Outlines) រោងបុណ្យសពភូមិខ្មែរ ក្ដារមឈូស មេក្រូបង្គោលឫស្សី អណ្ដូងទឹកពេលយប់ តួអង្គអ្នកភូមិខ្មែរ និង Subtitle ខ្មែរពណ៌លឿង!',
    aspectRatio: '16:9',
    resolution: '720p',
    targetMinutes: 5,
    accentColor: '#3B3054',
    renderStyle: 'khmer-toon-3d',
    visualStyle: khmerStyle,
    story,
    scenes,
    characterIds: [samnang.id, pouVanna.id, sreyNeang.id],
    isSample: true,
    createdAt: now - 4000,
    updatedAt: now,
  };
}
