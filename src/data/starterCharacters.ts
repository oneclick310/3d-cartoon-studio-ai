import type { CharacterAsset, ProceduralCharacterConfig } from '../types/character';

export const DEFAULT_CHARACTER_CONFIG: ProceduralCharacterConfig = {
  species: 'human',
  headScale: 1.05,
  bodyHeight: 1.0,
  bodyWidth: 1.0,
  skinColor: '#F6C6A5',
  secondaryFurColor: '#FFE8D6',
  eyeStyle: 'sparkle',
  eyeColor: '#2B2118',
  expression: 'happy',
  blushEnabled: true,
  hairStyle: 'bob-puff',
  hairColor: '#3A2820',
  outfitStyle: 'overalls',
  outfitPrimaryColor: '#FF785A',
  outfitSecondaryColor: '#3B82F6',
  shoeColor: '#FFFFFF',
  hatStyle: 'none',
  hatColor: '#F5B841',
  glassesStyle: 'none',
  hasBackpack: false,
};

export const SKIN_PALETTE = [
  '#FCE1CB',
  '#F6C6A5',
  '#E0A376',
  '#B87B50',
  '#7D4E32',
  '#FFF2D6',
  '#FFD4DC',
  '#D8EFFF',
  '#DFF5DF',
  '#E6D6C3',
];

export const COLOR_SWATCHES = [
  '#FF6B4A',
  '#F5A623',
  '#22B573',
  '#2589F5',
  '#E85D9E',
  '#2EA6B8',
  '#3A2820',
  '#7A5438',
  '#F5D76E',
  '#FFFFFF',
  '#2D3648',
];

export function createStarterCharacters(): CharacterAsset[] {
  const now = Date.now();
  return [
    {
      id: 'starter-mali',
      name: 'ម៉ាលី (Mali)',
      role: 'តួឯកផ្សងព្រេង',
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
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: 'starter-bobo',
      name: 'បូបូ (Bobo)',
      role: 'កូនទន្សាយឆ្លាត',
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
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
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
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
  ];
}

export function generateRandomCharacterConfig(): ProceduralCharacterConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const species = pick(['human', 'bunny', 'bear', 'cat', 'robot'] as const);
  const skinColor =
    species === 'human'
      ? pick(SKIN_PALETTE.slice(0, 5))
      : pick(SKIN_PALETTE.slice(5));

  return {
    species,
    headScale: Number((0.95 + Math.random() * 0.22).toFixed(2)),
    bodyHeight: Number((0.88 + Math.random() * 0.24).toFixed(2)),
    bodyWidth: Number((0.9 + Math.random() * 0.22).toFixed(2)),
    skinColor,
    secondaryFurColor: pick(['#FFE8D6', '#FFC4CF', '#FFFFFF', '#F5D76E', '#BEE3FF']),
    eyeStyle: pick(['sparkle', 'happy-arc', 'wide-cute', 'chill'] as const),
    eyeColor: pick(['#231C18', '#25569B', '#1F6B4E', '#5E3824']),
    expression: pick(['happy', 'excited', 'surprised', 'shy'] as const),
    blushEnabled: true,
    hairStyle:
      species === 'human'
        ? pick(['bob-puff', 'spiky-tuft', 'twin-puffs', 'curly-cloud', 'side-sweep'] as const)
        : pick(['none', 'none', 'spiky-tuft', 'curly-cloud'] as const),
    hairColor: pick(['#2E211B', '#6B4226', '#D98C36', '#E85D9E', '#2589F5']),
    outfitStyle: pick(['tshirt-shorts', 'overalls', 'dress-tunic', 'hoodie', 'explorer-vest'] as const),
    outfitPrimaryColor: pick(COLOR_SWATCHES.slice(0, 6)),
    outfitSecondaryColor: pick(COLOR_SWATCHES),
    shoeColor: pick(['#FFFFFF', '#FF6B4A', '#F5A623', '#2D3648']),
    hatStyle: pick(['none', 'none', 'sun-hat', 'beanie', 'crown-star', 'ribbon-bow'] as const),
    hatColor: pick(COLOR_SWATCHES.slice(0, 6)),
    glassesStyle: pick(['none', 'none', 'none', 'round', 'star-shades'] as const),
    hasBackpack: Math.random() > 0.6,
  };
}
