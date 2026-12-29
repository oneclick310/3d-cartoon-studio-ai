import type {
  BilingualText,
  ProjectStoryData,
  StoryGenre,
  StoryOutputLanguage,
  StorySectionKey,
  StoryStructure,
  StudioSettings,
  TargetAudience,
} from '../../types/project';
import type { CharacterAsset } from '../../types/character';
import {
  generateDemoCompleteStory,
  generateDemoSection,
  generateDemoStoryTitle,
} from '../../engine/story/storyEngine';

export type IntegrationStatus = 'connected' | 'demo' | 'unavailable';

export interface IntegrationDescriptor {
  id: 'story-ai' | 'image-ai' | 'video-ai' | 'khmer-tts';
  nameKm: string;
  nameEn: string;
  status: IntegrationStatus;
  providerLabel: string;
  detailKm: string;
  detailEn: string;
}

export interface StoryGenerationRequest {
  idea: string;
  genre: StoryGenre;
  targetAudience: TargetAudience;
  outputLanguage: StoryOutputLanguage;
  durationMinutes: number;
  structure: StoryStructure;
  cast: CharacterAsset[];
}

export interface StoryAiAdapter {
  readonly id: 'demo' | 'gemini' | 'openai-compatible';
  readonly isRealAi: boolean;
  generateTitle: (req: StoryGenerationRequest) => Promise<BilingualText>;
  generateCompleteStory: (req: StoryGenerationRequest) => Promise<ProjectStoryData>;
  regenerateSection: (
    req: StoryGenerationRequest,
    sectionKey: StorySectionKey,
    currentStory: ProjectStoryData
  ) => Promise<BilingualText>;
  testConnection?: () => Promise<{ ok: boolean; message: string }>;
}

/**
 * Safely reads optional environment variables without ever hardcoding API secrets.
 */
export function getEnvGeminiKey(): string {
  try {
    const val = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GEMINI_API_KEY;
    return typeof val === 'string' ? val.trim() : '';
  } catch {
    return '';
  }
}

export function resolveEffectiveGeminiKey(settings: StudioSettings): string {
  return settings.geminiApiKey.trim() || getEnvGeminiKey();
}

export function getIntegrationStatuses(settings: StudioSettings): IntegrationDescriptor[] {
  const hasGemini =
    settings.aiProvider === 'gemini' && Boolean(resolveEffectiveGeminiKey(settings));
  const hasCustom =
    settings.aiProvider === 'openai-compatible' &&
    Boolean(settings.customApiBaseUrl.trim() && settings.customApiKey.trim());

  const storyStatus: IntegrationStatus = hasGemini || hasCustom ? 'connected' : 'demo';

  return [
    {
      id: 'story-ai',
      nameKm: 'AI សរសេរសាច់រឿង (Story & Script AI)',
      nameEn: 'Story & Script AI',
      status: storyStatus,
      providerLabel: hasGemini
        ? `Gemini (${settings.geminiModel || 'gemini-2.5-flash'})`
        : hasCustom
          ? `Custom OpenAI-Compatible (${settings.customApiModel || 'custom'})`
          : 'Demo Mode (Local Engine)',
      detailKm: hasGemini || hasCustom
        ? 'បានភ្ជាប់ API ពិតប្រាកដ — បង្កើតសាច់រឿងផ្ទាល់ពី AI'
        : 'កំពុងប្រើ Demo Mode ឥតគិតថ្លៃ (គ្មាន API Key)។ អ្នកអាចដាក់ Gemini Free Tier API Key ក្នុង Settings ពេលណាក៏បាន។',
      detailEn: hasGemini || hasCustom
        ? 'Connected to live AI API — generating stories directly from the configured provider.'
        : 'Running in clearly labeled free Demo Mode (local story engine). Configure a Gemini API key or compatible endpoint in Settings anytime.',
    },
    {
      id: 'image-ai',
      nameKm: 'បង្កើតរូបភាព 3D (Image Generation)',
      nameEn: '3D Image Generation',
      status: 'unavailable',
      providerLabel: 'Prompt Export + Manual Upload',
      detailKm:
        'មិនទាន់ភ្ជាប់ Image API ទេ — កម្មវិធីបង្កើត Image Prompt ស្វ័យប្រវត្តិ (មាន Character Consistency) ដើម្បីចម្លងទៅប្រើឧបករណ៍ហ្វ្រី រួច Upload រូបមកវិញ។',
      detailEn:
        'No image-generation API connected — the studio generates consistent Image Prompts to copy into free external tools and upload images back into your storyboard.',
    },
    {
      id: 'video-ai',
      nameKm: 'បង្កើតវីដេអូ AI (Image-to-Video)',
      nameEn: 'Image-to-Video Animation AI',
      status: 'unavailable',
      providerLabel: 'Prompt Export + 3D Stage Recorder',
      detailKm:
        'មិនទាន់ភ្ជាប់ Video API ទេ — បង្កើត Image-to-Video Prompts សម្រាប់ឧបករណ៍ខាងក្រៅ + មានម៉ាស៊ីនថតវីដេអូ 3D WebGL ផ្ទាល់ក្នុងកម្មវិធី។',
      detailEn:
        'No external video API connected — generates Image-to-Video prompts for external services, plus includes an on-device 3D WebGL stage recorder.',
    },
    {
      id: 'khmer-tts',
      nameKm: 'សំឡេងនិយាយខ្មែរ AI (Khmer TTS)',
      nameEn: 'Khmer Neural Voice (TTS)',
      status: 'unavailable',
      providerLabel: 'Mic Recording + Audio Upload',
      detailKm:
        'មិនទាន់ភ្ជាប់ Khmer TTS API ទេ — គាំទ្រការថតសំឡេងខ្មែរផ្ទាល់ពីមីក្រូហ្វូន (ជាមួយ Auto Lip-Sync), Upload MP3/WAV និងចម្លងអត្ថបទសំឡេង។',
      detailEn:
        'No Khmer TTS provider configured — supports live microphone voice recording (with Auto Lip-Sync), MP3/WAV uploads, and copyable Khmer voice scripts.',
    },
  ];
}

// ==================== ADAPTER 1: LOCAL DEMO ADAPTER ====================

export const localDemoStoryAdapter: StoryAiAdapter = {
  id: 'demo',
  isRealAi: false,
  async generateTitle(req) {
    return generateDemoStoryTitle(req);
  },
  async generateCompleteStory(req) {
    return generateDemoCompleteStory(req);
  },
  async regenerateSection(req, sectionKey) {
    return generateDemoSection(req, sectionKey);
  },
  async testConnection() {
    return {
      ok: true,
      message: 'Demo Mode active — 100% offline, zero API key required.',
    };
  },
};

// ==================== ADAPTER 2: GEMINI REST ADAPTER ====================

function parseJsonFromAiResponse(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function createGeminiStoryAdapter(apiKey: string, model: string): StoryAiAdapter {
  const effectiveModel = model.trim() || 'gemini-2.5-flash';

  async function callGemini(prompt: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      effectiveModel
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 160)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini API returned empty content.');
    return text;
  }

  return {
    id: 'gemini',
    isRealAi: true,
    async generateTitle(req) {
      const castNames = req.cast.map((c) => c.name).join(', ') || 'Cute 3D Hero';
      const raw = await callGemini(
        `Generate a catchy, heartwarming 3D cartoon story title in BOTH Khmer and English.
Idea: ${req.idea || 'A brave little cartoon adventure'}
Genre: ${req.genre}, Target Audience: ${req.targetAudience}, Characters: ${castNames}.
Return ONLY JSON: {"km": "...", "en": "..."}`
      );
      const parsed = parseJsonFromAiResponse(raw);
      return {
        km: String(parsed.km || 'ដំណើរផ្សងព្រេងថ្មី'),
        en: String(parsed.en || 'A New 3D Cartoon Adventure'),
      };
    },
    async generateCompleteStory(req) {
      const castNames = req.cast.map((c) => c.name).join(', ') || 'Hero';
      const raw = await callGemini(
        `Write a complete ${req.durationMinutes}-minute 3D cartoon animation story outline in BOTH Khmer (natural, warm, beginner-friendly Khmer) and English.
Idea: ${req.idea || 'A brave and heartwarming cartoon adventure'}
Genre: ${req.genre}
Target Audience: ${req.targetAudience}
Structure: ${req.structure}
Characters: ${castNames}

Return ONLY valid JSON with this exact shape:
{
  "titleKm": "...",
  "titleEn": "...",
  "sections": {
    "openingHook": { "km": "...", "en": "..." },
    "introduction": { "km": "...", "en": "..." },
    "mainConflict": { "km": "...", "en": "..." },
    "excitingEvents": { "km": "...", "en": "..." },
    "climax": { "km": "...", "en": "..." },
    "ending": { "km": "...", "en": "..." },
    "moralLesson": { "km": "...", "en": "..." }
  }
}`
      );
      const parsed = parseJsonFromAiResponse(raw);
      const sections = (parsed.sections ?? {}) as Record<string, Partial<BilingualText>>;
      const fallback = generateDemoCompleteStory(req);

      const pickSec = (k: StorySectionKey): BilingualText => ({
        km: String(sections[k]?.km || fallback.sections[k].km),
        en: String(sections[k]?.en || fallback.sections[k].en),
      });

      return {
        idea: req.idea,
        titleKm: String(parsed.titleKm || fallback.titleKm),
        titleEn: String(parsed.titleEn || fallback.titleEn),
        genre: req.genre,
        targetAudience: req.targetAudience,
        outputLanguage: req.outputLanguage,
        durationMinutes: req.durationMinutes,
        structure: req.structure,
        generatedBy: 'gemini',
        sections: {
          openingHook: pickSec('openingHook'),
          introduction: pickSec('introduction'),
          mainConflict: pickSec('mainConflict'),
          excitingEvents: pickSec('excitingEvents'),
          climax: pickSec('climax'),
          ending: pickSec('ending'),
          moralLesson: pickSec('moralLesson'),
        },
        updatedAt: Date.now(),
      };
    },
    async regenerateSection(req, sectionKey, currentStory) {
      const raw = await callGemini(
        `Rewrite ONLY the "${sectionKey}" section of this 3D cartoon story so it feels fresh, vivid, and engaging in both Khmer and English.
Title: ${currentStory.titleEn} / ${currentStory.titleKm}
Genre: ${req.genre}, Audience: ${req.targetAudience}, Idea: ${req.idea}.
Return ONLY JSON: {"km": "...", "en": "..."}`
      );
      const parsed = parseJsonFromAiResponse(raw);
      return {
        km: String(parsed.km || currentStory.sections[sectionKey].km),
        en: String(parsed.en || currentStory.sections[sectionKey].en),
      };
    },
    async testConnection() {
      try {
        await callGemini('Return JSON {"ok": true}');
        return { ok: true, message: `Connected to Gemini (${effectiveModel})!` };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Connection failed.',
        };
      }
    },
  };
}

// ==================== ADAPTER 3: OPENAI-COMPATIBLE ADAPTER ====================

function createOpenAiCompatibleAdapter(
  baseUrl: string,
  apiKey: string,
  model: string
): StoryAiAdapter {
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const effectiveModel = model.trim() || 'gpt-4o-mini';

  async function callChat(prompt: string): Promise<string> {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: effectiveModel,
        messages: [
          {
            role: 'system',
            content: 'You are a 3D cartoon story writer. Always reply with valid JSON only.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Endpoint HTTP ${res.status}: ${errText.slice(0, 160)}`);
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Provider returned empty content.');
    return text;
  }

  return {
    id: 'openai-compatible',
    isRealAi: true,
    async generateTitle(req) {
      const raw = await callChat(
        `Create a cute 3D cartoon story title in Khmer and English for idea "${req.idea}" (genre: ${req.genre}). Return ONLY JSON {"km":"...","en":"..."}`
      );
      const parsed = parseJsonFromAiResponse(raw);
      return {
        km: String(parsed.km || 'ដំណើរផ្សងព្រេងថ្មី'),
        en: String(parsed.en || 'New 3D Cartoon Adventure'),
      };
    },
    async generateCompleteStory(req) {
      const raw = await callChat(
        `Write a ${req.durationMinutes}-minute 3D cartoon story in Khmer and English for idea "${req.idea}" (genre: ${req.genre}, audience: ${req.targetAudience}, structure: ${req.structure}). Return ONLY JSON with keys titleKm, titleEn, sections: { openingHook, introduction, mainConflict, excitingEvents, climax, ending, moralLesson } where each section has {km, en}.`
      );
      const parsed = parseJsonFromAiResponse(raw);
      const sections = (parsed.sections ?? {}) as Record<string, Partial<BilingualText>>;
      const fallback = generateDemoCompleteStory(req);
      const pickSec = (k: StorySectionKey): BilingualText => ({
        km: String(sections[k]?.km || fallback.sections[k].km),
        en: String(sections[k]?.en || fallback.sections[k].en),
      });
      return {
        idea: req.idea,
        titleKm: String(parsed.titleKm || fallback.titleKm),
        titleEn: String(parsed.titleEn || fallback.titleEn),
        genre: req.genre,
        targetAudience: req.targetAudience,
        outputLanguage: req.outputLanguage,
        durationMinutes: req.durationMinutes,
        structure: req.structure,
        generatedBy: 'openai-compatible',
        sections: {
          openingHook: pickSec('openingHook'),
          introduction: pickSec('introduction'),
          mainConflict: pickSec('mainConflict'),
          excitingEvents: pickSec('excitingEvents'),
          climax: pickSec('climax'),
          ending: pickSec('ending'),
          moralLesson: pickSec('moralLesson'),
        },
        updatedAt: Date.now(),
      };
    },
    async regenerateSection(req, sectionKey, currentStory) {
      const raw = await callChat(
        `Rewrite the "${sectionKey}" section for "${currentStory.titleEn}" (${req.genre}). Return ONLY JSON {"km":"...","en":"..."}`
      );
      const parsed = parseJsonFromAiResponse(raw);
      return {
        km: String(parsed.km || currentStory.sections[sectionKey].km),
        en: String(parsed.en || currentStory.sections[sectionKey].en),
      };
    },
    async testConnection() {
      try {
        await callChat('Return JSON {"ok": true}');
        return { ok: true, message: `Connected to ${effectiveModel}!` };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Connection failed.',
        };
      }
    },
  };
}

export function resolveStoryAdapter(settings: StudioSettings): StoryAiAdapter {
  if (settings.aiProvider === 'gemini') {
    const key = resolveEffectiveGeminiKey(settings);
    if (key) {
      return createGeminiStoryAdapter(key, settings.geminiModel);
    }
  }
  if (
    settings.aiProvider === 'openai-compatible' &&
    settings.customApiBaseUrl.trim() &&
    settings.customApiKey.trim()
  ) {
    return createOpenAiCompatibleAdapter(
      settings.customApiBaseUrl.trim(),
      settings.customApiKey.trim(),
      settings.customApiModel
    );
  }
  return localDemoStoryAdapter;
}
