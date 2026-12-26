export type CharacterSpecies = 'human' | 'bunny' | 'bear' | 'cat' | 'robot';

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
  | 'explorer-vest';

export type HatStyle = 'none' | 'sun-hat' | 'beanie' | 'crown-star' | 'ribbon-bow';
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
}

export interface CharacterAsset {
  id: string;
  name: string;
  role: string;
  sourceType: 'procedural' | 'glb';
  procedural?: ProceduralCharacterConfig;
  /** Stored only when sourceType === 'glb' (kept lightweight for iPhone RAM) */
  glbFileName?: string;
  glbSizeBytes?: number;
  glbBuffer?: ArrayBuffer;
  glbScale?: number;
  createdAt: number;
  updatedAt: number;
}
