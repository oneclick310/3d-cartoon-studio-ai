import type { CharacterAsset, CharacterConsistencyProfile, CharacterSpecies } from '../../types/character';
import type {
  AspectRatio,
  CameraMotionPreset,
  CameraShotPreset,
  CartoonProject,
  EnvironmentPresetId,
  SceneItem,
  TimeOfDay,
} from '../../types/project';

export const DEFAULT_CARTOON_STYLE =
  'Cute cinematic high-quality 3D cartoon animation, expressive characters, detailed environments, beautiful lighting, appealing colors, cinematic composition, polished 3D rendering, consistent character design';

export const KHMER_TOON_3D_STYLE =
  'Stylized 3D cel-shaded Khmer cartoon animation with bold dark ink outlines, expressive oval faces with large wide white eyes, traditional Cambodian wooden stilt houses and funeral tent canopy, dark starry night sky with faint crimson-purple horizon, warm hanging string bulbs, subtle dark cinematic vignette and film grain, consistent character design';

export const DEFAULT_IMAGE_NEGATIVE_PROMPT =
  'photorealistic human skin, distorted anatomy, extra limbs, extra wings, missing beak, altered character colors, changed outfit, blurry, low quality, text watermark, logo, inconsistent proportions';

export const DEFAULT_VIDEO_NEGATIVE_PROMPT =
  'character morphing, color drift, outfit changing between frames, extra limbs, flickering background, jittery camera, sudden teleportation, distorted face, text watermark, low frame rate';

const SPECIES_LABELS_EN: Record<CharacterSpecies, string> = {
  human: 'cute stylized 3D cartoon human child',
  parrot: 'small adorable 3D cartoon parrot with soft layered feathers, curved beak, wings, and tail feathers',
  bird: 'cute stylized 3D cartoon little bird with fluffy feathers, small beak, and expressive wings',
  cat: 'adorable 3D cartoon kitten with soft fur, triangular ears, tiny nose, and playful tail',
  dog: 'friendly 3D cartoon puppy with floppy ears, soft fur, cute snout, and wagging tail',
  bunny: 'adorable 3D cartoon bunny with tall soft ears and fluffy tail',
  bear: 'cute chubby 3D cartoon bear cub with round ears and warm fur',
  fantasy: 'magical cute 3D cartoon fantasy creature with tiny sparkly horns, little wings, and glowing star accents',
  robot: 'friendly rounded 3D cartoon companion robot with glowing eyes and small antenna',
};

const ENV_DESCRIPTIONS: Record<EnvironmentPresetId, { location: string; background: string; envMotion: string }> = {
  'sunny-meadow': {
    location: 'Sunlit Flower Meadow',
    background: 'lush green rolling hills, colorful blooming wildflowers, soft wooden fence, fluffy white clouds in a clear sky',
    envMotion: 'gentle breeze swaying wildflowers and tall grass, drifting dandelion seeds, slowly floating clouds',
  },
  'cozy-village': {
    location: 'Cozy Storybook Village',
    background: 'charming pastel cottages with curved roofs, cobblestone path, flower boxes, warm lanterns, lush garden trees',
    envMotion: 'soft chimney smoke curling upward, swaying tree leaves, warm lantern glow flickering gently',
  },
  'magic-forest': {
    location: 'Enchanted Emerald Forest',
    background: 'tall ancient sunlit trees, mossy stones, glowing forest mushrooms, dappled light beams, sparkling stream',
    envMotion: 'sunbeams shimmering through swaying canopy leaves, floating golden pollen motes, gently rippling stream',
  },
  'bedroom-studio': {
    location: 'Cozy Treehouse & Bedroom',
    background: 'warm wooden interior, soft pillows, fairy string lights, storybook shelves, round window looking outside',
    envMotion: 'twinkling warm fairy lights, curtains billowing softly near the window, floating dust motes in warm light',
  },
  'sunny-beach': {
    location: 'Golden Tropical Cove',
    background: 'warm sandy beach, turquoise crystal ocean waves, swaying palm trees, smooth coastal rocks, bright tropical horizon',
    envMotion: 'gentle ocean waves lapping the shore, palm fronds swaying in the sea breeze, sparkling sunlit water ripples',
  },
  classroom: {
    location: 'Bright Storybook Classroom',
    background: 'colorful wooden desks, illustrated chalkboard, bookshelves, art posters, large sunlit windows',
    envMotion: 'sunlight beams shifting gently across wooden desks, paper mobiles swaying softly overhead',
  },
  'khmer-funeral-village': {
    location: 'Cambodian Village Night Funeral Tent',
    background:
      'traditional Khmer black-and-white scalloped funeral canopy tent with glowing warm hanging bulbs, ornate red-brown and gold Khmer coffin altar with portrait and candles, tall bamboo pole with twin funnel loudspeakers, wooden Cambodian stilt houses, tamarind trees under a dark starry night sky with faint crimson-purple horizon',
    envMotion:
      'candle flames flickering gently on the altar, hanging funeral bulbs swaying slightly in the night breeze, subtle night mist drifting past the wooden stilt houses',
  },
  'khmer-night-well': {
    location: 'Old Cambodian Village Well at Night',
    background:
      'weathered circular stone Cambodian village well under a small wooden pitched roof with a single glowing warm bare light bulb, metal water bucket beside the well, dark gnarled tamarind tree, distant Khmer wooden stilt house under a deep starry night sky',
    envMotion:
      'bare hanging bulb swaying softly casting eerie shadows, night breeze rustling tamarind tree leaves, faint shimmer on dark well water',
  },
};

const TIME_LIGHTING_DESC: Record<TimeOfDay, string> = {
  morning: 'warm golden morning sunrise light, soft dewy mist, long gentle shadows, fresh pastel sky',
  day: 'bright crisp daylight, soft global illumination, vibrant natural colors, cheerful rim lighting',
  sunset: 'rich golden-hour amber sunset lighting, warm peach and coral sky, dramatic cinematic rim glow',
  night: 'magical twilight blue moonlight, glowing fireflies and warm lantern accents, soft cozy rim lighting',
};

const CAMERA_SHOT_DESC: Record<CameraShotPreset, string> = {
  wide: 'wide establishing cinematic shot showing the full character and rich surrounding environment',
  medium: 'medium cinematic framing from waist-up capturing expressive gestures and clear environmental depth',
  closeup: 'intimate close-up portrait framing highlighting expressive large eyes, facial details, and soft bokeh background',
  'low-angle': 'heroic low-angle cinematic shot looking slightly upward for wonder, courage, and grandeur',
};

const CAMERA_MOTION_DESC: Record<CameraMotionPreset, string> = {
  static: 'steady locked tripod camera with subtle organic breathing micro-motion',
  'zoom-in': 'smooth slow cinematic push-in toward the character to build emotional focus',
  'pan-right': 'gentle smooth horizontal pan from left to right revealing the lively 3D environment',
  'orbit-gentle': 'slow graceful semicircular orbit around the character with cinematic depth parallax',
};

export function getEnvironmentMeta(preset: EnvironmentPresetId) {
  return ENV_DESCRIPTIONS[preset] ?? ENV_DESCRIPTIONS['sunny-meadow'];
}

export function getLightingDescription(time: TimeOfDay): string {
  return TIME_LIGHTING_DESC[time] ?? TIME_LIGHTING_DESC.day;
}

export function ensureCharacterProfile(char: CharacterAsset): CharacterConsistencyProfile {
  if (char.profile) {
    return char.profile;
  }

  const p = char.procedural;
  const species = p?.species ?? 'human';
  const speciesText = SPECIES_LABELS_EN[species];
  const palette = p
    ? Array.from(
        new Set([
          p.skinColor,
          p.secondaryFurColor,
          p.outfitPrimaryColor,
          p.outfitSecondaryColor,
        ].filter(Boolean))
      )
    : ['#22B573', '#FFD24C', '#FF8A2B'];

  const isBird = species === 'parrot' || species === 'bird';
  const colorDescription = isBird
    ? `primary feather color ${p?.skinColor ?? '#22B573'}, chest accent ${p?.secondaryFurColor ?? '#FFD24C'}, beak/trim ${p?.outfitPrimaryColor ?? '#FF8A2B'}`
    : `skin/fur tone ${p?.skinColor ?? '#F6C6A5'}, secondary accent ${p?.secondaryFurColor ?? '#FFE8D6'}, outfit colors ${p?.outfitPrimaryColor ?? '#FF785A'} and ${p?.outfitSecondaryColor ?? '#3B82F6'}`;

  const clothing = isBird
    ? p?.hatStyle && p.hatStyle !== 'none'
      ? `natural bright plumage with ${p.hatStyle} accent`
      : 'natural sleek colorful feathers (no bulky clothes)'
    : `${p?.outfitStyle ?? 'overalls'} in ${p?.outfitPrimaryColor ?? '#FF785A'} and ${p?.outfitSecondaryColor ?? '#3B82F6'} with ${p?.shoeColor ?? '#FFFFFF'} shoes`;

  const accessoryParts: string[] = [];
  if (p?.hatStyle && p.hatStyle !== 'none') accessoryParts.push(`${p.hatStyle} (${p.hatColor})`);
  if (p?.glassesStyle && p.glassesStyle !== 'none') accessoryParts.push(`${p.glassesStyle} glasses`);
  if (p?.hasBackpack) accessoryParts.push('small adventure backpack');
  const accessories = accessoryParts.length > 0 ? accessoryParts.join(', ') : 'none';

  const facialFeatures = `expressive large ${p?.eyeStyle ?? 'sparkle'} eyes (${p?.eyeColor ?? '#2B2118'}), ${p?.expression ?? 'happy'} expression${p?.blushEnabled ? ', soft rosy cheek blush' : ''}`;
  const bodyShape = `cute compact 3D cartoon proportions (head scale ${Math.round((p?.headScale ?? 1.05) * 100)}%, height ${Math.round((p?.bodyHeight ?? 1) * 100)}%)`;

  const profile: CharacterConsistencyProfile = {
    ageAppearance: 'Young / Cute Juvenile',
    personality: 'Friendly, curious, kind-hearted, and brave',
    bodyShape,
    colorPalette: palette,
    colorDescription,
    clothing,
    accessories,
    facialFeatures,
    voiceDescription: 'Warm, cheerful, expressive cartoon voice',
    backstory: `${char.name} is a ${char.role || 'beloved 3D cartoon hero'} ready for heartwarming adventures.`,
    description: `${char.name} (${speciesText}), ${bodyShape}, ${colorDescription}, wearing ${clothing}, accessories: ${accessories}, facial features: ${facialFeatures}.`,
    masterPrompt: '',
    isLocked: false,
  };

  profile.masterPrompt = buildCharacterMasterPrompt({ ...char, profile });
  return profile;
}

export function buildCharacterMasterPrompt(
  char: CharacterAsset,
  visualStyle: string = DEFAULT_CARTOON_STYLE
): string {
  const prof = char.profile ?? ensureCharacterProfile(char);
  const species = char.procedural?.species ?? 'human';
  const speciesText = SPECIES_LABELS_EN[species];

  return [
    `[CHARACTER MASTER DESIGN · ID: ${char.id}]`,
    `${char.name}: ${speciesText}.`,
    `Age appearance: ${prof.ageAppearance}.`,
    `Body & proportions: ${prof.bodyShape}.`,
    `Signature colors: ${prof.colorDescription}.`,
    `Facial features: ${prof.facialFeatures}.`,
    `Clothing: ${prof.clothing}.`,
    `Accessories: ${prof.accessories}.`,
    `Personality vibe: ${prof.personality}.`,
    `Character turnaround reference sheet, clean studio lighting, full body and close-up face view, exact consistent markings and proportions.`,
    `Style: ${visualStyle}.`,
  ].join(' ');
}

/**
 * Concise, immutable visual anchor block injected into EVERY scene prompt
 * whenever this character appears so their appearance never changes across scenes.
 */
export function buildCharacterConsistencyBlock(char: CharacterAsset): string {
  const prof = ensureCharacterProfile(char);
  const species = char.procedural?.species ?? 'human';
  const lockTag = prof.isLocked ? 'LOCKED DESIGN' : 'CONSISTENT DESIGN';
  return `${char.name} [${lockTag} · ${char.id}]: ${SPECIES_LABELS_EN[species]}, ${prof.bodyShape}, exact colors (${prof.colorDescription}), facial features (${prof.facialFeatures}), clothing (${prof.clothing}), accessories (${prof.accessories})`;
}

export function getSceneCharacters(
  scene: SceneItem,
  allCharacters: CharacterAsset[],
  projectCharacterIds: string[]
): CharacterAsset[] {
  const actorIds = scene.actors.map((a) => a.characterId);
  const ids = actorIds.length > 0 ? actorIds : projectCharacterIds;
  return ids
    .map((id) => allCharacters.find((c) => c.id === id))
    .filter((c): c is CharacterAsset => Boolean(c));
}

export function buildSceneImagePrompt(params: {
  scene: SceneItem;
  characters: CharacterAsset[];
  aspectRatio: AspectRatio;
  visualStyle?: string;
}): { prompt: string; negativePrompt: string } {
  const { scene, characters, aspectRatio, visualStyle = DEFAULT_CARTOON_STYLE } = params;
  const envMeta = getEnvironmentMeta(scene.environmentPreset);
  const locationText = scene.location || envMeta.location;
  const backgroundText = scene.background || envMeta.background;
  const lightingText = scene.lighting || getLightingDescription(scene.timeOfDay);
  const cameraText = CAMERA_SHOT_DESC[scene.cameraShot] ?? CAMERA_SHOT_DESC.wide;

  const charBlocks =
    characters.length > 0
      ? characters.map((c) => buildCharacterConsistencyBlock(c)).join(' | ')
      : 'Original cute 3D cartoon character';

  const actionText =
    scene.characterActions ||
    scene.actors
      .map((a) => {
        const cName = characters.find((c) => c.id === a.characterId)?.name ?? 'Character';
        return `${cName} performing ${a.action} with ${a.expression} expression`;
      })
      .join(', ') ||
    'standing expressively in the scene';

  const exprText = scene.facialExpressions || 'expressive warm cartoon emotion matching the story beat';
  const moodText = scene.mood || 'heartwarming, vivid, family-friendly cinematic atmosphere';

  const prompt = [
    `${visualStyle}.`,
    `Scene ${scene.order}: ${scene.title}.`,
    `Characters (maintain exact consistent design, colors, proportions, clothes, and accessories): ${charBlocks}.`,
    `Action & Pose: ${actionText}.`,
    `Facial Expressions: ${exprText}.`,
    `Environment & Background: ${locationText} — ${backgroundText}.`,
    `Camera Framing: ${cameraText}.`,
    `Lighting & Mood: ${lightingText}; mood: ${moodText}.`,
    `Composition: cinematic depth of field, ultra-clean stylized 3D textures, Pixar/Illumination-inspired appeal, aspect ratio ${aspectRatio} (--ar ${aspectRatio}).`,
  ].join(' ');

  return {
    prompt,
    negativePrompt: DEFAULT_IMAGE_NEGATIVE_PROMPT,
  };
}

export function buildSceneVideoPrompt(params: {
  scene: SceneItem;
  characters: CharacterAsset[];
}): { prompt: string; negativePrompt: string } {
  const { scene, characters } = params;
  const envMeta = getEnvironmentMeta(scene.environmentPreset);
  const cameraMotionText = CAMERA_MOTION_DESC[scene.cameraMotion] ?? CAMERA_MOTION_DESC.static;
  const envMotionText = scene.environmentalMovement || envMeta.envMotion;
  const speedText =
    scene.animationSpeed === 'slow'
      ? 'gentle slow soothing animation pacing'
      : scene.animationSpeed === 'dynamic'
        ? 'lively energetic cartoon animation pacing with snappy anticipation and follow-through'
        : 'smooth natural 24fps 3D cartoon animation pacing';

  const charSummary =
    characters.length > 0
      ? characters
          .map((c) => {
            const prof = ensureCharacterProfile(c);
            return `${c.name} (strictly keep ${prof.colorDescription}, ${prof.clothing}, ${prof.accessories})`;
          })
          .join('; ')
      : 'Main 3D cartoon character';

  const bodyMotion =
    scene.characterActions ||
    scene.actors
      .map((a) => {
        const cName = characters.find((c) => c.id === a.characterId)?.name ?? 'Character';
        return `${cName} smoothly performs ${a.action}`;
      })
      .join(', ') ||
    'gentle expressive breathing and gesturing';

  const facialMotion =
    scene.facialExpressions ||
    'natural eye blinks, expressive eyebrow movements, subtle lip movement matching speech, lively joyful emotion';

  const prompt = [
    `[IMAGE-TO-VIDEO ANIMATION · Scene ${scene.order} · ${scene.durationSec}s]`,
    `Animate from the reference frame while strictly preserving character identity: ${charSummary}.`,
    `Subject & Body Movement: ${bodyMotion}.`,
    `Facial Expressions: ${facialMotion}.`,
    `Camera Movement: ${cameraMotionText}.`,
    `Environmental & Background Animation: ${envMotionText}.`,
    `Animation Speed: ${speedText}.`,
    `Scene Transition Out: smooth ${scene.transition || 'dissolve'} transition.`,
    `Duration: ${scene.durationSec} seconds. Consistent lighting (${scene.lighting || getLightingDescription(scene.timeOfDay)}), zero morphing, stable character proportions.`,
  ].join(' ');

  return {
    prompt,
    negativePrompt: DEFAULT_VIDEO_NEGATIVE_PROMPT,
  };
}

// ==================== EXPORT FORMATTERS ====================

function formatSrtTimestamp(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function buildProjectSrt(project: CartoonProject, lang: 'km' | 'en' | 'bilingual' = 'bilingual'): string {
  const blocks: string[] = [];
  let cursor = 0;
  let cueIndex = 1;

  for (const scene of project.scenes) {
    const dur = Math.max(3, scene.durationSec);
    const lines: string[] = [];

    if (scene.dialogue.length > 0) {
      const slotDur = dur / scene.dialogue.length;
      scene.dialogue.forEach((dl, idx) => {
        const start = cursor + idx * slotDur;
        const end = cursor + (idx + 1) * slotDur - 0.15;
        const content =
          lang === 'km'
            ? `${dl.characterName}: ${dl.textKm || dl.textEn}`
            : lang === 'en'
              ? `${dl.characterName}: ${dl.textEn || dl.textKm}`
              : `${dl.characterName}: ${dl.textKm}\n${dl.textEn}`;
        blocks.push(
          `${cueIndex++}\n${formatSrtTimestamp(start)} --> ${formatSrtTimestamp(Math.max(start + 0.5, end))}\n${content.trim()}`
        );
      });
    } else {
      const fallbackText =
        lang === 'km'
          ? scene.narrationKm || scene.subtitleText || scene.notes || scene.title
          : lang === 'en'
            ? scene.narrationEn || scene.subtitleText || scene.notes || scene.title
            : [scene.narrationKm || scene.notes, scene.narrationEn].filter(Boolean).join('\n') || scene.title;
      lines.push(fallbackText.trim());
      blocks.push(
        `${cueIndex++}\n${formatSrtTimestamp(cursor)} --> ${formatSrtTimestamp(cursor + dur - 0.15)}\n${lines.join('\n')}`
      );
    }

    cursor += dur;
  }

  return blocks.join('\n\n') + '\n';
}

export function buildStoryScriptTxt(project: CartoonProject, characters: CharacterAsset[]): string {
  const lines: string[] = [
    '============================================================',
    `3D CARTOON STUDIO AI — PRODUCTION SCRIPT`,
    `Project: ${project.title}`,
    `Aspect Ratio: ${project.aspectRatio} | Resolution: ${project.resolution} | Target: ${project.targetMinutes} min`,
    `Visual Style: ${project.visualStyle || DEFAULT_CARTOON_STYLE}`,
    '============================================================',
    '',
  ];

  if (project.story) {
    lines.push('--- STORY OVERVIEW ---');
    lines.push(`Title (KM): ${project.story.titleKm}`);
    lines.push(`Title (EN): ${project.story.titleEn}`);
    lines.push(`Genre: ${project.story.genre} | Audience: ${project.story.targetAudience} | Structure: ${project.story.structure}`);
    lines.push(`Source: ${project.story.generatedBy === 'demo' ? 'Demo Mode (Local Template Engine)' : project.story.generatedBy}`);
    lines.push('');

    const sectionOrder: { key: keyof typeof project.story.sections; label: string }[] = [
      { key: 'openingHook', label: '1. OPENING HOOK' },
      { key: 'introduction', label: '2. INTRODUCTION' },
      { key: 'mainConflict', label: '3. MAIN CONFLICT' },
      { key: 'excitingEvents', label: '4. EXCITING EVENTS' },
      { key: 'climax', label: '5. CLIMAX' },
      { key: 'ending', label: '6. ENDING' },
      { key: 'moralLesson', label: '7. MORAL LESSON' },
    ];

    for (const sec of sectionOrder) {
      const content = project.story.sections[sec.key];
      if (!content?.km && !content?.en) continue;
      lines.push(`[${sec.label}]`);
      if (content.km) lines.push(`KM: ${content.km}`);
      if (content.en) lines.push(`EN: ${content.en}`);
      lines.push('');
    }
  }

  if (characters.length > 0) {
    lines.push('--- CHARACTER CONSISTENCY BIBLE ---');
    for (const ch of characters) {
      const prof = ensureCharacterProfile(ch);
      lines.push(`• ${ch.name} (${ch.id}) ${prof.isLocked ? '[LOCKED]' : ''}`);
      lines.push(`  Colors: ${prof.colorDescription}`);
      lines.push(`  Clothing: ${prof.clothing} | Accessories: ${prof.accessories}`);
      lines.push(`  Voice: ${prof.voiceDescription}`);
      lines.push(`  Master Prompt: ${prof.masterPrompt || buildCharacterMasterPrompt(ch, project.visualStyle)}`);
      lines.push('');
    }
  }

  lines.push('--- SCENE-BY-SCENE VOICE & DIALOGUE SCRIPT ---');
  for (const sc of project.scenes) {
    lines.push(`\nSCENE ${sc.order}: ${sc.title} (${sc.durationSec}s | ${sc.location} | ${sc.timeOfDay})`);
    if (sc.narrationKm) lines.push(`  Narration (KM): ${sc.narrationKm}`);
    if (sc.narrationEn) lines.push(`  Narration (EN): ${sc.narrationEn}`);
    if (sc.dialogue.length > 0) {
      for (const dl of sc.dialogue) {
        lines.push(`  ${dl.characterName} (${dl.emotion}):`);
        if (dl.textKm) lines.push(`    KM: ${dl.textKm}`);
        if (dl.textEn) lines.push(`    EN: ${dl.textEn}`);
      }
    } else if (sc.notes) {
      lines.push(`  Notes/Subtitle: ${sc.notes}`);
    }
  }

  return lines.join('\n');
}

export function buildAllImagePromptsTxt(
  project: CartoonProject,
  characters: CharacterAsset[],
  includeNegative = true
): string {
  const header = [
    `3D CARTOON STUDIO AI — IMAGE PROMPTS PACK`,
    `Project: ${project.title} | Aspect Ratio: ${project.aspectRatio}`,
    `Visual Style: ${project.visualStyle || DEFAULT_CARTOON_STYLE}`,
    '============================================================\n',
  ];

  const body = project.scenes.map((sc) => {
    const scChars = getSceneCharacters(sc, characters, project.characterIds);
    const built = buildSceneImagePrompt({
      scene: sc,
      characters: scChars,
      aspectRatio: project.aspectRatio,
      visualStyle: project.visualStyle,
    });
    const prompt = sc.imagePrompt || built.prompt;
    const neg = sc.imageNegativePrompt || built.negativePrompt;
    return [
      `### SCENE ${sc.order}: ${sc.title} (${sc.durationSec}s | ${sc.location} | ${sc.timeOfDay})`,
      `PROMPT:`,
      prompt,
      ...(includeNegative ? [`NEGATIVE PROMPT:`, neg] : []),
      '',
    ].join('\n');
  });

  return [...header, ...body].join('\n');
}

export function buildAllVideoPromptsTxt(
  project: CartoonProject,
  characters: CharacterAsset[],
  includeNegative = true
): string {
  const header = [
    `3D CARTOON STUDIO AI — IMAGE-TO-VIDEO ANIMATION PROMPTS PACK`,
    `Project: ${project.title} | Aspect Ratio: ${project.aspectRatio}`,
    '============================================================\n',
  ];

  const body = project.scenes.map((sc) => {
    const scChars = getSceneCharacters(sc, characters, project.characterIds);
    const built = buildSceneVideoPrompt({ scene: sc, characters: scChars });
    const prompt = sc.videoPrompt || built.prompt;
    const neg = sc.videoNegativePrompt || built.negativePrompt;
    return [
      `### SCENE ${sc.order}: ${sc.title} (${sc.durationSec}s | Transition: ${sc.transition})`,
      `ANIMATION PROMPT:`,
      prompt,
      ...(includeNegative ? [`NEGATIVE INSTRUCTIONS:`, neg] : []),
      '',
    ].join('\n');
  });

  return [...header, ...body].join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableStoryboardHtml(
  project: CartoonProject,
  characters: CharacterAsset[],
  sceneImageUrls: Record<string, string>
): string {
  const totalSec = project.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  const cards = project.scenes
    .map((sc) => {
      const imgUrl = sceneImageUrls[sc.id] || sc.snapshotDataUrl || '';
      const dlg = sc.dialogue
        .map(
          (d) =>
            `<li><strong>${escapeHtml(d.characterName)}</strong>: ${escapeHtml(d.textKm)} ${d.textEn ? `<br/><span class="en">${escapeHtml(d.textEn)}</span>` : ''}</li>`
        )
        .join('');
      return `
      <article class="card">
        <div class="card-head">
          <span class="num">Scene ${sc.order}</span>
          <h3>${escapeHtml(sc.title)}</h3>
          <span class="meta">${sc.durationSec}s · ${escapeHtml(sc.location)} · ${escapeHtml(sc.timeOfDay)}</span>
        </div>
        <div class="card-body">
          <div class="frame">
            ${
              imgUrl
                ? `<img src="${imgUrl}" alt="Scene ${sc.order}" />`
                : `<div class="placeholder">Aspect ${escapeHtml(project.aspectRatio)}<br/>${escapeHtml(sc.location)} (${escapeHtml(sc.timeOfDay)})</div>`
            }
          </div>
          <div class="details">
            <p><strong>Camera:</strong> ${escapeHtml(sc.cameraShot)} / ${escapeHtml(sc.cameraMotion)} · <strong>Mood:</strong> ${escapeHtml(sc.mood)}</p>
            ${sc.narrationKm ? `<p><strong>Narration (KM):</strong> ${escapeHtml(sc.narrationKm)}</p>` : ''}
            ${sc.narrationEn ? `<p class="en"><strong>Narration (EN):</strong> ${escapeHtml(sc.narrationEn)}</p>` : ''}
            ${dlg ? `<ul class="dlg">${dlg}</ul>` : ''}
            <div class="prompt-box"><strong>Image Prompt:</strong> ${escapeHtml(sc.imagePrompt)}</div>
            <div class="prompt-box"><strong>Video Prompt:</strong> ${escapeHtml(sc.videoPrompt)}</div>
          </div>
        </div>
      </article>`;
    })
    .join('\n');

  const castList = characters
    .map((c) => {
      const prof = ensureCharacterProfile(c);
      return `<li><strong>${escapeHtml(c.name)}</strong> (${escapeHtml(c.id)}): ${escapeHtml(prof.colorDescription)} — ${escapeHtml(prof.clothing)}</li>`;
    })
    .join('');

  return `<!doctype html>
<html lang="km">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(project.title)} — Storyboard</title>
<link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&family=Plus+Jakarta+Sans:wght@500;700&display=swap" rel="stylesheet" />
<style>
  body { font-family: 'Kantumruy Pro', 'Plus Jakarta Sans', sans-serif; color: #1c222e; background: #faf8f4; margin: 0; padding: 24px; line-height: 1.55; }
  header { border-bottom: 2px solid #f06548; padding-bottom: 14px; margin-bottom: 20px; }
  h1 { margin: 0 0 6px; font-size: 24px; }
  .sub { color: #535d70; font-size: 13px; }
  .bible { background: #fff; border: 1px solid #e5e0d8; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; }
  .card { background: #fff; border: 1px solid #e5e0d8; border-radius: 14px; padding: 16px; margin-bottom: 16px; page-break-inside: avoid; }
  .card-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 12px; }
  .num { background: #f06548; color: #fff; padding: 2px 10px; border-radius: 999px; font-weight: 700; font-size: 12px; }
  .card-head h3 { margin: 0; font-size: 16px; flex: 1; }
  .meta { font-size: 12px; color: #535d70; }
  .card-body { display: grid; grid-template-columns: 220px 1fr; gap: 16px; }
  @media (max-width: 680px) { .card-body { grid-template-columns: 1fr; } }
  .frame img { width: 100%; border-radius: 10px; object-fit: cover; display: block; }
  .placeholder { background: #eaf4ff; color: #164f8a; border: 1px dashed #2589f5; border-radius: 10px; min-height: 140px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 12px; font-size: 12px; font-weight: 600; }
  .details p { margin: 0 0 6px; font-size: 13px; }
  .en { color: #535d70; font-size: 12.5px; }
  .dlg { margin: 6px 0; padding-left: 18px; font-size: 13px; }
  .prompt-box { background: #faf8f4; border: 1px solid #e7e1d6; border-radius: 8px; padding: 8px 10px; font-size: 11.5px; margin-top: 6px; color: #364152; }
  @media print { body { background: #fff; padding: 10px; } }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(project.title)} — 3D Cartoon Storyboard</h1>
    <div class="sub">Aspect Ratio: ${escapeHtml(project.aspectRatio)} · Resolution: ${escapeHtml(project.resolution)} · ${project.scenes.length} Scenes · Total ${Math.floor(totalSec / 60)}m ${totalSec % 60}s</div>
  </header>
  <section class="bible">
    <h2 style="margin:0 0 8px;font-size:15px;">Character Consistency Reference</h2>
    <ul style="margin:0;padding-left:18px;font-size:13px;">${castList || '<li>No cast assigned</li>'}</ul>
  </section>
  ${cards}
</body>
</html>`;
}
