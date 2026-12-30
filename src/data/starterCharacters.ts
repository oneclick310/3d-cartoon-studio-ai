import type { CharacterAsset, ProceduralCharacterConfig } from '../types/character';
import {
  buildCharacterMasterPrompt,
  DEFAULT_CARTOON_STYLE,
  KHMER_TOON_3D_STYLE,
} from '../engine/prompts/promptEngine';

export const DEFAULT_CHARACTER_CONFIG: ProceduralCharacterConfig = {
  species: 'parrot',
  headScale: 1.12,
  bodyHeight: 0.9,
  bodyWidth: 1.0,
  skinColor: '#22B573',
  secondaryFurColor: '#FFD24C',
  eyeStyle: 'wide-cute',
  eyeColor: '#231C18',
  expression: 'happy',
  blushEnabled: true,
  hairStyle: 'none',
  hairColor: '#22B573',
  outfitStyle: 'tshirt-shorts',
  outfitPrimaryColor: '#FF8A2B',
  outfitSecondaryColor: '#1E8E5A',
  shoeColor: '#FF8A2B',
  hatStyle: 'none',
  hatColor: '#F5B841',
  glassesStyle: 'none',
  hasBackpack: false,
};

export const SKIN_PALETTE = [
  '#22B573',
  '#42C97D',
  '#FCE1CB',
  '#F6C6A5',
  '#E0A376',
  '#C78A5E',
  '#B87B50',
  '#7D4E32',
  '#FFF2D6',
  '#FFD4DC',
  '#D8EFFF',
  '#FFD24C',
  '#E6D6C3',
];

export const COLOR_SWATCHES = [
  '#22B573',
  '#FFD24C',
  '#FF8A2B',
  '#FF6B4A',
  '#F5A623',
  '#2589F5',
  '#E85D9E',
  '#2EA6B8',
  '#3A2820',
  '#7A5438',
  '#FFFFFF',
  '#2D3648',
];

export const KIKI_PARROT_ID = 'starter-kiki-parrot';
export const KHMER_SAMNANG_ID = 'starter-khmer-samnang';
export const KHMER_POU_VANNA_ID = 'starter-khmer-vanna';
export const KHMER_SREY_NEANG_ID = 'starter-khmer-neang';

export function createBraveGreenParrotAsset(now = Date.now()): CharacterAsset {
  const base: CharacterAsset = {
    id: KIKI_PARROT_ID,
    name: 'គីគី សេកបៃតង (Kiki)',
    role: 'តួឯក · សេកបៃតងដ៏ក្លាហាន',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'parrot',
      headScale: 1.14,
      bodyHeight: 0.88,
      bodyWidth: 1.02,
      skinColor: '#22B573',
      secondaryFurColor: '#FFD24C',
      eyeStyle: 'wide-cute',
      eyeColor: '#231C18',
      expression: 'happy',
      blushEnabled: true,
      hairStyle: 'none',
      hairColor: '#1E8E5A',
      outfitStyle: 'tshirt-shorts',
      outfitPrimaryColor: '#FF8A2B',
      outfitSecondaryColor: '#22B573',
      shoeColor: '#FF8A2B',
      hatStyle: 'none',
      hatColor: '#FFD24C',
      glassesStyle: 'none',
      hasBackpack: false,
    },
    profile: {
      ageAppearance: 'Small adorable young parrot',
      personality: 'Brave, friendly, warm-hearted, curious, optimistic, always ready to help friends',
      bodyShape: 'Small plump adorable 3D cartoon parrot proportions, round expressive head, compact wings, soft layered tail feathers',
      colorPalette: ['#22B573', '#FFD24C', '#FF8A2B', '#231C18'],
      colorDescription:
        'bright emerald green feathers (#22B573), soft sunny yellow chest (#FFD24C), small curved warm orange beak (#FF8A2B), small orange feet',
      clothing: 'natural glossy emerald green and sunny yellow plumage (no bulky clothes)',
      accessories: 'none (pure signature emerald crest feathers on top of head)',
      facialFeatures:
        'expressive large glossy dark eyes with bright catchlights, warm friendly smile, soft rosy cheeks, cute small curved orange beak',
      voiceDescription:
        'Bright, cheerful, energetic young Khmer/English cartoon voice with playful chirpy warmth',
      backstory:
        'Kiki is a small adorable green parrot living in Emerald Canopy Village. Though smaller than the other birds, Kiki has the biggest and bravest heart in the forest.',
      description:
        'A small adorable green parrot with bright green feathers, a yellow chest, a small orange beak, expressive large eyes, soft head crest feathers, and a friendly brave personality.',
      masterPrompt: '',
      isLocked: true,
    },
    createdAt: now - 4000,
    updatedAt: now - 4000,
  };

  if (base.profile) {
    base.profile.masterPrompt = buildCharacterMasterPrompt(base, DEFAULT_CARTOON_STYLE);
  }
  return base;
}

export function createKhmerToonCharacters(now = Date.now()): CharacterAsset[] {
  const samnang: CharacterAsset = {
    id: KHMER_SAMNANG_ID,
    name: 'សំណាង (Samnang)',
    role: 'អ្នកភូមិខ្មែរ · តួឯក (Khmer Toon 3D)',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'human',
      headScale: 1.05,
      bodyHeight: 1.02,
      bodyWidth: 0.94,
      skinColor: '#C78A5E',
      secondaryFurColor: '#E5B28A',
      eyeStyle: 'wide-cute',
      eyeColor: '#171315',
      expression: 'surprised',
      blushEnabled: false,
      hairStyle: 'spiky-tuft',
      hairColor: '#18151C',
      outfitStyle: 'khmer-funeral-white',
      outfitPrimaryColor: '#F3F2EE',
      outfitSecondaryColor: '#252630',
      shoeColor: '#1E1D24',
      hatStyle: 'mourning-band',
      hatColor: '#F7F6F2',
      glassesStyle: 'none',
      hasBackpack: false,
      hasMustache: false,
    },
    profile: {
      ageAppearance: 'Young Cambodian village man',
      personality: 'Observant, nervous yet courageous, loyal to his village',
      bodyShape: 'Stylized 3D cel-shaded Khmer cartoon human with bold black ink outlines, oval head, slim neck, expressive large wide white eyes',
      colorPalette: ['#C78A5E', '#F3F2EE', '#252630', '#18151C'],
      colorDescription: 'warm Cambodian tan skin (#C78A5E), jet-black short hair (#18151C), crisp white funeral shirt (#F3F2EE), dark charcoal trousers (#252630)',
      clothing: 'traditional crisp white button-up funeral shirt with dark trousers and dark sandals',
      accessories: 'white mourning headband tied around forehead',
      facialFeatures: 'huge bright white circular eyes with crisp dark pupils, expressive worried brows, bold black toon ink outlines',
      voiceDescription: 'Tense, clear young Khmer storyteller/dialogue voice',
      backstory: 'Samnang is a young villager attending a night funeral when the village loudspeaker begins calling out names on its own.',
      description: 'Stylized 3D ink-outlined Cambodian young man with oval head, big wide white eyes, white funeral button shirt, dark trousers, and white mourning headband.',
      masterPrompt: '',
      isLocked: true,
    },
    createdAt: now - 3800,
    updatedAt: now - 3800,
  };
  if (samnang.profile) {
    samnang.profile.masterPrompt = buildCharacterMasterPrompt(samnang, KHMER_TOON_3D_STYLE);
  }

  const pouVanna: CharacterAsset = {
    id: KHMER_POU_VANNA_ID,
    name: 'ពូវណ្ណា (Pou Vanna)',
    role: 'ពូអ្នកភូមិ · ក្រមាខ្មែរ',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'human',
      headScale: 1.04,
      bodyHeight: 1.06,
      bodyWidth: 1.02,
      skinColor: '#B5784E',
      secondaryFurColor: '#D49B72',
      eyeStyle: 'wide-cute',
      eyeColor: '#161214',
      expression: 'surprised',
      blushEnabled: false,
      hairStyle: 'side-sweep',
      hairColor: '#1D1B22',
      outfitStyle: 'khmer-krama',
      outfitPrimaryColor: '#EFECE6',
      outfitSecondaryColor: '#2B303D',
      shoeColor: '#221E1D',
      hatStyle: 'none',
      hatColor: '#FFFFFF',
      glassesStyle: 'none',
      hasBackpack: false,
      hasMustache: true,
    },
    profile: {
      ageAppearance: 'Middle-aged Cambodian village uncle with mustache',
      personality: 'Serious, superstitious, protective village elder',
      bodyShape: 'Stylized 3D cel-shaded Khmer toon human with crisp dark outlines, oval face, dark mustache, broad shoulders',
      colorPalette: ['#B5784E', '#EFECE6', '#2B5EA7', '#2B303D'],
      colorDescription: 'deep tan skin (#B5784E), black combed hair and mustache, white village shirt with blue-and-white checkered krama scarf draped over shoulder',
      clothing: 'white village shirt with traditional blue-and-white checkered Khmer krama scarf and dark trousers',
      accessories: 'blue-and-white checkered Cambodian krama scarf',
      facialFeatures: 'large wide white expressive eyes, thick dark mustache, tense furrowed expression, bold black ink outlines',
      voiceDescription: 'Deep, gravelly Cambodian village uncle voice',
      backstory: 'Pou Vanna knows every old village legend and is the first to recognize the voice echoing through the funeral horn.',
      description: 'Stylized 3D ink-outlined Khmer village uncle with mustache, big expressive eyes, white shirt, blue-and-white checkered krama scarf, and dark pants.',
      masterPrompt: '',
      isLocked: true,
    },
    createdAt: now - 3600,
    updatedAt: now - 3600,
  };
  if (pouVanna.profile) {
    pouVanna.profile.masterPrompt = buildCharacterMasterPrompt(pouVanna, KHMER_TOON_3D_STYLE);
  }

  const sreyNeang: CharacterAsset = {
    id: KHMER_SREY_NEANG_ID,
    name: 'ស្រីនាង (Srey Neang)',
    role: 'អ្នកភូមិស្រី · សំពត់ខ្មែរ',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'human',
      headScale: 1.04,
      bodyHeight: 0.96,
      bodyWidth: 0.9,
      skinColor: '#CE956B',
      secondaryFurColor: '#E8B894',
      eyeStyle: 'wide-cute',
      eyeColor: '#161214',
      expression: 'sad',
      blushEnabled: false,
      hairStyle: 'bob-puff',
      hairColor: '#17141B',
      outfitStyle: 'khmer-sampot',
      outfitPrimaryColor: '#F4F3EE',
      outfitSecondaryColor: '#25212C',
      shoeColor: '#1D1B22',
      hatStyle: 'none',
      hatColor: '#FFFFFF',
      glassesStyle: 'none',
      hasBackpack: false,
      hasMustache: false,
    },
    profile: {
      ageAppearance: 'Young Cambodian village woman',
      personality: 'Gentle, fearful of spirits, caring neighbor',
      bodyShape: 'Stylized 3D cel-shaded Khmer cartoon woman with bold black outlines, oval face, slim neck, long dark sampot skirt',
      colorPalette: ['#CE956B', '#F4F3EE', '#25212C', '#17141B'],
      colorDescription: 'warm light-tan skin (#CE956B), dark shoulder-length hair (#17141B), white funeral blouse (#F4F3EE), long dark purple-black traditional sampot skirt (#25212C)',
      clothing: 'modest white Khmer funeral blouse paired with a long traditional dark sampot skirt',
      accessories: 'none',
      facialFeatures: 'large expressive white eyes with dark pupils, gentle worried expression, bold black ink outlines',
      voiceDescription: 'Soft, emotional young Khmer woman voice',
      backstory: 'Srey Neang hears someone whispering her name near the village well at night.',
      description: 'Stylized 3D ink-outlined Khmer village woman wearing a white funeral blouse and long traditional dark sampot skirt.',
      masterPrompt: '',
      isLocked: true,
    },
    createdAt: now - 3400,
    updatedAt: now - 3400,
  };
  if (sreyNeang.profile) {
    sreyNeang.profile.masterPrompt = buildCharacterMasterPrompt(sreyNeang, KHMER_TOON_3D_STYLE);
  }

  return [samnang, pouVanna, sreyNeang];
}

export function createStarterCharacters(): CharacterAsset[] {
  const now = Date.now();
  const kiki = createBraveGreenParrotAsset(now);
  const khmerCast = createKhmerToonCharacters(now);

  const bobo: CharacterAsset = {
    id: 'starter-bobo',
    name: 'បូបូ (Bobo)',
    role: 'មិត្តភក្តិ · កូនទន្សាយឆ្លាត',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'bunny',
      headScale: 1.12,
      bodyHeight: 0.92,
      bodyWidth: 1.05,
      skinColor: '#FFF5E8',
      secondaryFurColor: '#FFC4CF',
      eyeStyle: 'wide-cute',
      eyeColor: '#2B2118',
      hairStyle: 'none',
      outfitStyle: 'overalls',
      outfitPrimaryColor: '#48A9FF',
      outfitSecondaryColor: '#FFE066',
      shoeColor: '#FF6B4A',
      hatStyle: 'none',
      glassesStyle: 'round',
      expression: 'excited',
    },
    profile: {
      ageAppearance: 'Young playful bunny kid',
      personality: 'Clever, gentle, loyal, sometimes cautious but always supportive',
      bodyShape: 'Cute small chubby 3D cartoon bunny with tall upright soft ears and fluffy round tail',
      colorPalette: ['#FFF5E8', '#FFC4CF', '#48A9FF', '#FFE066'],
      colorDescription: 'creamy white soft fur (#FFF5E8) with soft pink inner ears (#FFC4CF)',
      clothing: 'sky blue shirt (#48A9FF) with sunny yellow overalls (#FFE066) and coral red sneakers',
      accessories: 'cute round dark-framed glasses',
      facialFeatures: 'large expressive dark brown eyes, pink button nose, rosy cheeks, cheerful smile',
      voiceDescription: 'Gentle, slightly playful friendly cartoon kid voice',
      backstory: 'Bobo is Kiki’s clever best friend in the meadow who loves maps, nature facts, and helping friends.',
      description:
        'A cute creamy-white 3D cartoon bunny with tall pink-lined ears, round glasses, sky-blue shirt, and sunny-yellow overalls.',
      masterPrompt: '',
      isLocked: true,
    },
    createdAt: now - 3000,
    updatedAt: now - 3000,
  };
  if (bobo.profile) {
    bobo.profile.masterPrompt = buildCharacterMasterPrompt(bobo, DEFAULT_CARTOON_STYLE);
  }

  const mali: CharacterAsset = {
    id: 'starter-mali',
    name: 'ម៉ាលី (Mali)',
    role: 'ក្មេងស្រីផ្សងព្រេង',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'human',
      headScale: 1.08,
      bodyHeight: 0.98,
      bodyWidth: 0.98,
      skinColor: '#E5AE87',
      hairStyle: 'twin-puffs',
      hairColor: '#2E211B',
      outfitStyle: 'explorer-vest',
      outfitPrimaryColor: '#FF785A',
      outfitSecondaryColor: '#2E9CA6',
      shoeColor: '#F5A623',
      hatStyle: 'sun-hat',
      hatColor: '#F5D76E',
      hasBackpack: true,
      expression: 'happy',
    },
    profile: {
      ageAppearance: '8-year-old cartoon girl',
      personality: 'Kind, imaginative, resourceful, loves animals',
      bodyShape: 'Cute stylized 3D cartoon child proportions',
      colorPalette: ['#E5AE87', '#FF785A', '#2E9CA6', '#F5D76E'],
      colorDescription: 'warm tan skin (#E5AE87), dark brown hair in twin puffs (#2E211B)',
      clothing: 'coral shirt (#FF785A), teal explorer vest (#2E9CA6), amber sneakers',
      accessories: 'golden straw sun-hat (#F5D76E) and explorer backpack',
      facialFeatures: 'sparkling warm brown eyes, rosy cheeks, cheerful open smile',
      voiceDescription: 'Sweet, enthusiastic young storyteller voice',
      backstory: 'Mali explores the countryside sketching wildlife and helping lost animals find home.',
      description:
        'A cheerful 3D cartoon girl with twin-puff dark hair, coral shirt, teal explorer vest, golden sun-hat, and backpack.',
      masterPrompt: '',
      isLocked: false,
    },
    createdAt: now - 2000,
    updatedAt: now - 2000,
  };
  if (mali.profile) {
    mali.profile.masterPrompt = buildCharacterMasterPrompt(mali, DEFAULT_CARTOON_STYLE);
  }

  const pipi: CharacterAsset = {
    id: 'starter-pipi',
    name: 'ភីភី (Pipi)',
    role: 'មនុស្សយន្តមិត្តភក្តិ',
    sourceType: 'procedural',
    procedural: {
      ...DEFAULT_CHARACTER_CONFIG,
      species: 'robot',
      headScale: 1.06,
      bodyHeight: 0.95,
      bodyWidth: 1.02,
      skinColor: '#D8EFFF',
      secondaryFurColor: '#2589F5',
      eyeStyle: 'sparkle',
      eyeColor: '#1B3358',
      hairStyle: 'none',
      outfitStyle: 'hoodie',
      outfitPrimaryColor: '#22B573',
      outfitSecondaryColor: '#2D3648',
      shoeColor: '#F5A623',
      hatStyle: 'crown-star',
      hatColor: '#FFD257',
      expression: 'happy',
    },
    profile: {
      ageAppearance: 'Cute little helper bot',
      personality: 'Playful, helpful, curious, funny',
      bodyShape: 'Rounded friendly 3D toy-like robot',
      colorPalette: ['#D8EFFF', '#2589F5', '#22B573', '#FFD257'],
      colorDescription: 'ice-blue smooth shell (#D8EFFF) with royal blue accents and glowing golden antenna bulb',
      clothing: 'emerald green hoodie (#22B573) and dark navy pants',
      accessories: 'golden star crown and glowing antenna',
      facialFeatures: 'bright sparkling screen eyes, friendly curved smile',
      voiceDescription: 'Playful slightly melodic friendly robot voice',
      backstory: 'Pipi is a cheerful helper robot built to make friends smile.',
      description: 'A friendly rounded ice-blue 3D cartoon robot wearing an emerald hoodie and golden star crown.',
      masterPrompt: '',
      isLocked: false,
    },
    createdAt: now - 1000,
    updatedAt: now - 1000,
  };
  if (pipi.profile) {
    pipi.profile.masterPrompt = buildCharacterMasterPrompt(pipi, DEFAULT_CARTOON_STYLE);
  }

  return [kiki, ...khmerCast, bobo, mali, pipi];
}

export function generateRandomCharacterConfig(): ProceduralCharacterConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const species = pick([
    'human',
    'parrot',
    'bird',
    'cat',
    'dog',
    'bunny',
    'bear',
    'fantasy',
    'robot',
  ] as const);

  const skinColor =
    species === 'parrot'
      ? '#22B573'
      : species === 'human'
        ? pick(SKIN_PALETTE.slice(2, 7))
        : pick(SKIN_PALETTE);

  return {
    species,
    headScale: Number((0.98 + Math.random() * 0.2).toFixed(2)),
    bodyHeight: Number((0.88 + Math.random() * 0.22).toFixed(2)),
    bodyWidth: Number((0.92 + Math.random() * 0.18).toFixed(2)),
    skinColor,
    secondaryFurColor:
      species === 'parrot'
        ? '#FFD24C'
        : pick(['#FFE8D6', '#FFC4CF', '#FFFFFF', '#FFD24C', '#BEE3FF']),
    eyeStyle: pick(['sparkle', 'happy-arc', 'wide-cute', 'chill'] as const),
    eyeColor: pick(['#231C18', '#25569B', '#1F6B4E', '#5E3824']),
    expression: pick(['happy', 'excited', 'surprised', 'shy'] as const),
    blushEnabled: true,
    hairStyle:
      species === 'human'
        ? pick(['bob-puff', 'spiky-tuft', 'twin-puffs', 'curly-cloud', 'side-sweep'] as const)
        : 'none',
    hairColor: pick(['#2E211B', '#6B4226', '#D98C36', '#E85D9E', '#2589F5']),
    outfitStyle: pick(['tshirt-shorts', 'overalls', 'dress-tunic', 'hoodie', 'explorer-vest'] as const),
    outfitPrimaryColor:
      species === 'parrot' || species === 'bird'
        ? '#FF8A2B'
        : pick(COLOR_SWATCHES.slice(0, 7)),
    outfitSecondaryColor: pick(COLOR_SWATCHES),
    shoeColor: pick(['#FF8A2B', '#FFFFFF', '#FF6B4A', '#F5A623', '#2D3648']),
    hatStyle:
      species === 'parrot'
        ? 'none'
        : pick(['none', 'none', 'sun-hat', 'beanie', 'crown-star', 'ribbon-bow'] as const),
    hatColor: pick(COLOR_SWATCHES.slice(0, 6)),
    glassesStyle: pick(['none', 'none', 'none', 'round', 'star-shades'] as const),
    hasBackpack: species !== 'parrot' && Math.random() > 0.6,
  };
}
