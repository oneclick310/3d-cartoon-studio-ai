export type CharacterSpecies =
  | 'human'
  | 'parrot'
  | 'bird'
  | 'cat'
  | 'dog'
  | 'bunny'
  | 'bear'
  | 'fantasy'
  | 'robot';

export type CharacterExpression =
  | 'happy'
  | 'excited'
  | 'surprised'
  | 'sad'
  | 'angry'
  | 'shy';

export type EyeStyle = 'sparkle' | 'happy-arc' | 'wide-cute' | 'chill';

export type HairStyle =
  | 'none'
  | 'bob-puff'
  | 'spiky-tuft'
  | 'twin-puffs'
  | 'curly-cloud'
  | 'side-sweep';

export type OutfitStyle =
  | 'tshirt-shorts'
  | 'overalls'
  | 'dress-tunic'
  | 'hoodie'
  | 'explorer-vest'
  | 'khmer-funeral-white'
  | 'khmer-krama'
  | 'khmer-sampot';

export type HatStyle = 'none' | 'sun-hat' | 'beanie' | 'crown-star' | 'ribbon-bow' | 'mourning-band';
export type GlassesStyle = 'none' | 'round' | 'star-shades';

export interface ProceduralCharacterConfig {
  species: CharacterSpecies;
  headScale: number; // 0.85 to 1.3
  bodyHeight: number; // 0.8 to 1.25
  bodyWidth: number; // 0.85 to 1.25
  skinColor: string;
  secondaryFurColor: string;
  eyeStyle: EyeStyle;
  eyeColor: string;
  expression: CharacterExpression;
  blushEnabled: boolean;
  hairStyle: HairStyle;
  hairColor: string;
  outfitStyle: OutfitStyle;
  outfitPrimaryColor: string;
  outfitSecondaryColor: string;
  shoeColor: string;
  hatStyle: HatStyle;
  hatColor: string;
  glassesStyle: GlassesStyle;
  hasBackpack: boolean;
  hasMustache?: boolean;
}

/**
 * Character Consistency Profile stored alongside the 3D config so every
 * generated scene image prompt and image-to-video prompt keeps the exact same
 * appearance, palette, clothing, proportions, and accessories across scenes.
 */
export interface CharacterConsistencyProfile {
  ageAppearance: string;
  personality: string;
  bodyShape: string;
  colorPalette: string[];
  colorDescription: string;
  clothing: string;
  accessories: string;
  facialFeatures: string;
  voiceDescription: string;
  backstory: string;
  description: string;
  masterPrompt: string;
  referenceImageDataUrl?: string;
  isLocked: boolean;
}

export interface CharacterAsset {
  id: string;
  name: string;
  role: string;
  sourceType: 'procedural' | 'glb';
  procedural?: ProceduralCharacterConfig;
  profile?: CharacterConsistencyProfile;
  /** Stored only when sourceType === 'glb' (kept lightweight for iPhone RAM) */
  glbFileName?: string;
  glbSizeBytes?: number;
  glbBuffer?: ArrayBuffer;
  glbScale?: number;
  createdAt: number;
  updatedAt: number;
}
