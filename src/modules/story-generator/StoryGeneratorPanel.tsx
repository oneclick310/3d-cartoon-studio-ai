import { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Layers,
  RefreshCw,
  Save,
  Settings,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import {
  buildExternalAiPrompt,
  convertStoryToRichScenes,
  parseExternalStoryJson,
  splitLongStoryIntoScenes,
} from '../../engine/story/storyEngine';
import { resolveStoryAdapter } from '../../services/ai/providerAdapter';
import type { CharacterAsset } from '../../types/character';
import type {
  CartoonProject,
  ProjectStoryData,
  SceneItem,
  StoryGenre,
  StoryOutputLanguage,
  StorySectionKey,
  StoryStructure,
  TargetAudience,
} from '../../types/project';

interface StoryGeneratorPanelProps {
  project: CartoonProject;
  castCharacters: CharacterAsset[];
}

const GENRE_OPTIONS: { id: StoryGenre; km: string; en: string }[] = [
  { id: 'adventure', km: '🧭 ផ្សងព្រេង', en: '🧭 Adventure' },
  { id: 'comedy', km: '😂 កំប្លែង', en: '😂 Comedy' },
  { id: 'fantasy', km: '✨ វេទមន្ត', en: '✨ Fantasy' },
  { id: 'family', km: '🏡 គ្រួសារ', en: '🏡 Family' },
  { id: 'educational', km: '📚 អប់រំ', en: '📚 Educational' },
  { id: 'animal-stories', km: '🦜 រឿងសត្វ', en: '🦜 Animal Stories' },
  { id: 'friendship', km: '💛 មិត្តភាព', en: '💛 Friendship' },
  { id: 'moral-stories', km: '🌟 អប់រំសីលធម៌', en: '🌟 Moral Stories' },
  { id: 'khmer-horror', km: '🕯️ រឿងរន្ធត់ខ្មែរ', en: '🕯️ Khmer Horror' },
];

const AUDIENCE_OPTIONS: { id: TargetAudience; km: string; en: string }[] = [
  { id: 'kids-3-6', km: 'កុមារតូច (3–6 ឆ្នាំ)', en: 'Kids (3–6)' },
  { id: 'kids-7-10', km: 'កុមារ (7–10 ឆ្នាំ)', en: 'Kids (7–10)' },
  { id: 'family', km: 'គ្រួសារ / គ្រប់វ័យ', en: 'Family / All Ages' },
  { id: 'youth', km: 'យុវវ័យ', en: 'Youth' },
];

const STRUCTURE_OPTIONS: { id: StoryStructure; km: string; en: string }[] = [
  { id: 'three-act', km: '3-Act Classic', en: 'Classic 3-Act' },
  { id: 'heros-journey', km: 'ដំណើរវីរបុរស', en: "Hero's Journey" },
  { id: 'fable-moral', km: 'រឿងនិទានមានគតិ', en: 'Fable / Moral' },
  { id: 'episodic', km: 'ដំណើរផ្សងព្រេងជាវគ្គ', en: 'Episodic' },
];

const SECTION_META: { key: StorySectionKey; km: string; en: string }[] = [
  { key: 'openingHook', km: '១. ការបើកឆាកដ៏ទាក់ទាញ (Opening Hook)', en: '1. Opening Hook' },
  { key: 'introduction', km: '២. ការណែនាំតួអង្គ (Introduction)', en: '2. Introduction' },
  { key: 'mainConflict', km: '៣. បញ្ហាចម្បង (Main Conflict)', en: '3. Main Conflict' },
  { key: 'excitingEvents', km: '៤. ព្រឹត្តិការណ៍រំភើប (Exciting Events)', en: '4. Exciting Events' },
  { key: 'climax', km: '៥. ឈុតកំពូល (Climax)', en: '5. Climax' },
  { key: 'ending', km: '៦. បញ្ចប់រឿង (Ending)', en: '6. Ending' },
  { key: 'moralLesson', km: '៧. មេរៀនជីវិត (Moral Lesson)', en: '7. Moral Lesson' },
];

export function StoryGeneratorPanel({
  project,
  castCharacters,
}: StoryGeneratorPanelProps) {
  const {
    language,
    updateProjectStory,
    replaceActiveProjectScenes,
    setActiveModule,
    showToast,
  } = useProjectStore();
  const { settings, openSettings } = useSettingsStore();

  const isKm = language === 'km';
  const adapter = resolveStoryAdapter(settings);

  const [mode, setMode] = useState<'writer' | 'script' | 'ai-bridge'>('writer');
  const [idea, setIdea] = useState(project.story?.idea || project.description || '');
  const [genre, setGenre] = useState<StoryGenre>(project.story?.genre || 'animal-stories');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>(
    project.story?.targetAudience || 'family'
  );
  const [outputLanguage, setOutputLanguage] = useState<StoryOutputLanguage>(
    project.story?.outputLanguage || 'bilingual'
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    project.story?.durationMinutes || Math.min(10, Math.max(5, project.targetMinutes || 6))
  );
  const [structure, setStructure] = useState<StoryStructure>(
    project.story?.structure || 'heros-journey'
  );

  const [draftStory, setDraftStory] = useState<ProjectStoryData | null>(project.story ?? null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regenSectionKey, setRegenSectionKey] = useState<StorySectionKey | null>(null);

  // Unlimited script splitter & AI bridge state (preserved working features)
  const [longScript, setLongScript] = useState(project.description || '');
  const [secPerScene, setSecPerScene] = useState(30);
  const [previewScenes, setPreviewScenes] = useState<SceneItem[]>([]);
  const [pastedJson, setPastedJson] = useState('');

  const buildRequest = () => ({
    idea: idea.trim() || (isKm ? 'សេកបៃតងតូចដ៏ក្លាហានជួយមិត្តក្នុងព្រៃ' : 'A brave little green parrot helping a lost friend'),
    genre,
    targetAudience,
    outputLanguage,
    durationMinutes,
    structure,
    cast: castCharacters,
  });

  const handleGenerateTitle = async () => {
    setIsGenerating(true);
    try {
      const title = await adapter.generateTitle(buildRequest());
      const base: ProjectStoryData = draftStory ?? {
        idea,
        titleKm: title.km,
        titleEn: title.en,
        genre,
        targetAudience,
        outputLanguage,
        durationMinutes,
        structure,
        generatedBy: adapter.id,
        sections: {
          openingHook: { km: '', en: '' },
          introduction: { km: '', en: '' },
          mainConflict: { km: '', en: '' },
          excitingEvents: { km: '', en: '' },
          climax: { km: '', en: '' },
          ending: { km: '', en: '' },
          moralLesson: { km: '', en: '' },
        },
        updatedAt: Date.now(),
      };
      const updated = { ...base, titleKm: title.km, titleEn: title.en, updatedAt: Date.now() };
      setDraftStory(updated);
      await updateProjectStory(updated);
      showToast(
        adapter.isRealAi
          ? isKm
            ? 'បានបង្កើតចំណងជើងដោយ AI!'
            : 'Title generated with connected AI!'
          : isKm
            ? 'បានបង្កើតចំណងជើង (Demo Mode)'
            : 'Title generated (Demo Mode)'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Generation error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCompleteStory = async () => {
    setIsGenerating(true);
    try {
      const generated = await adapter.generateCompleteStory(buildRequest());
      setDraftStory(generated);
      await updateProjectStory(generated);
      showToast(
        adapter.isRealAi
          ? isKm
            ? 'បានបង្កើតសាច់រឿង ៧ ផ្នែកដោយ AI ពិតប្រាកដ!'
            : 'Complete 7-part story generated via connected AI!'
          : isKm
            ? 'បានបង្កើតសាច់រឿង ៧ ផ្នែក (Demo Mode — ឥតគិតថ្លៃ)!'
            : 'Generated complete 7-part story (Demo Mode)!'
      );
    } catch (err) {
      showToast(
        isKm
          ? `បរាជ័យការហៅ AI៖ ${err instanceof Error ? err.message : 'Error'}`
          : `AI call failed: ${err instanceof Error ? err.message : 'Error'}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateSection = async (key: StorySectionKey) => {
    if (!draftStory) return;
    setRegenSectionKey(key);
    try {
      const nextText = await adapter.regenerateSection(buildRequest(), key, draftStory);
      const updated: ProjectStoryData = {
        ...draftStory,
        sections: {
          ...draftStory.sections,
          [key]: nextText,
        },
        updatedAt: Date.now(),
      };
      setDraftStory(updated);
      await updateProjectStory(updated);
      showToast(isKm ? 'បានបង្កើតផ្នែកនេះឡើងវិញ!' : 'Section regenerated!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to regenerate section');
    } finally {
      setRegenSectionKey(null);
    }
  };

  const handleSaveStory = async () => {
    if (!draftStory) return;
    const saved: ProjectStoryData = {
      ...draftStory,
      idea,
      genre,
      targetAudience,
      outputLanguage,
      durationMinutes,
      structure,
      updatedAt: Date.now(),
    };
    setDraftStory(saved);
    await updateProjectStory(saved);
    showToast(isKm ? 'បានរក្សាទុកសាច់រឿងក្នុងគម្រោងរួចរាល់!' : 'Story saved to project!');
  };

  const handleConvertStoryToScenes = async () => {
    if (!draftStory) return;
    await handleSaveStory();
    const generatedScenes = convertStoryToRichScenes({
      story: draftStory,
      cast: castCharacters,
      aspectRatio: project.aspectRatio,
      visualStyle: project.visualStyle,
      language,
    });
    await replaceActiveProjectScenes(
      generatedScenes,
      castCharacters.map((c) => c.id)
    );
    showToast(
      isKm
        ? `បានបំបែកសាច់រឿងជា ${generatedScenes.length} ឈុត + Image & Video Prompts រួចរាល់!`
        : `Divided story into ${generatedScenes.length} scenes with consistent Image & Video prompts!`
    );
    setActiveModule('prompts');
  };

  const handleSplitLongScript = () => {
    const generated = splitLongStoryIntoScenes({
      fullText: longScript,
      secPerScene,
      cast: castCharacters,
      language,
      aspectRatio: project.aspectRatio,
    });
    if (generated.length === 0) {
      showToast(isKm ? 'សូមបញ្ចូលអត្ថបទសាច់រឿងជាមុនសិន' : 'Please paste your story text first');
      return;
    }
    setPreviewScenes(generated);
    showToast(
      isKm
        ? `បានបំបែកសាច់រឿងជា ${generated.length} ឈុត!`
        : `Split story into ${generated.length} scenes!`
    );
  };

  const handleApplyScenes = async (scenesToApply: SceneItem[]) => {
    if (scenesToApply.length === 0) return;
    await replaceActiveProjectScenes(
      scenesToApply,
      castCharacters.map((c) => c.id)
    );
    setActiveModule('stage');
    showToast(
      isKm
        ? `បានដាក់ឈុតទាំង ${scenesToApply.length} ចូលក្នុងគម្រោង!`
        : `Applied ${scenesToApply.length} scenes to project!`
    );
  };

  const handleCopyPrompt = async () => {
    const prompt = buildExternalAiPrompt({
      idea: idea || longScript.slice(0, 600),
      targetMinutes: durationMinutes,
      castNames: castCharacters.map((c) => c.name),
      language,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      showToast(
        isKm
          ? 'បានចម្លង Prompt! យកទៅដាក់ក្នុង Gemini / ChatGPT ឥតគិតថ្លៃ រួច Paste JSON មកវិញ'
          : 'Prompt copied! Paste into any free AI chat, then paste JSON back here'
      );
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ' : 'Clipboard blocked');
    }
  };

  const handleImportJson = async () => {
    try {
      const scenes = parseExternalStoryJson(pastedJson, castCharacters, project.aspectRatio);
      await handleApplyScenes(scenes);
    } catch {
      showToast(
        isKm
          ? 'ទម្រង់ JSON មិនត្រឹមត្រូវទេ — សូមពិនិត្យថាមាន {"scenes": [...]}'
          : 'Invalid JSON format — make sure it contains {"scenes": [...]}'
      );
    }
  };

  return (
    <div className="creator-panel">
      {/* Mode Switcher */}
      <div className="pill-tabs" role="tablist">
        <button
          id="story-tab-writer"
          type="button"
          className={`pill-tab ${mode === 'writer' ? 'active' : ''}`}
          onClick={() => setMode('writer')}
        >
          <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'AI Story Generator (៧ ផ្នែក)' : 'AI Story Writer (7 Parts)'}
        </button>
        <button
          id="story-tab-script"
          type="button"
          className={`pill-tab ${mode === 'script' ? 'active' : ''}`}
          onClick={() => setMode('script')}
        >
          <FileText size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'បំបែកអត្ថបទវែង' : 'Split Long Script'}
        </button>
        <button
          id="story-tab-bridge"
          type="button"
          className={`pill-tab ${mode === 'ai-bridge' ? 'active' : ''}`}
          onClick={() => setMode('ai-bridge')}
        >
          {isKm ? 'AI JSON Bridge' : 'AI JSON Bridge'}
        </button>
      </div>

      {mode === 'writer' && (
        <div className="creator-controls">
          {/* Honest Provider Mode Indicator */}
          <div
            className="surface-inline-box"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              background: adapter.isRealAi ? 'var(--accent-leaf-soft)' : 'var(--accent-amber-soft)',
              borderColor: adapter.isRealAi ? 'rgba(30,166,109,0.3)' : 'rgba(230,149,22,0.35)',
            }}
          >
            <div style={{ fontSize: 12 }}>
              <strong>
                {adapter.isRealAi
                  ? isKm
                    ? `🟢 AI ពិតប្រាកដ (${adapter.id})`
                    : `🟢 Connected AI (${adapter.id})`
                  : isKm
                    ? '🟡 Demo Mode (ម៉ាស៊ីនសាច់រឿងក្នុងម៉ាស៊ីន ឥតគិតថ្លៃ)'
                    : '🟡 Demo Mode (Local Template Engine — No AI API Configured)'}
              </strong>
              <div style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>
                {adapter.isRealAi
                  ? isKm
                    ? 'លទ្ធផលបង្កើតផ្ទាល់ពី AI Provider ដែលអ្នកបានភ្ជាប់។'
                    : 'Results are generated by your configured AI provider.'
                  : isKm
                    ? 'ដំណើរការ 100% ហ្វ្រីដោយគ្មាន API Key។ ចុច Settings ដើម្បីភ្ជាប់ Gemini Free Tier ពេលណាក៏បាន។'
                    : '100% usable offline with zero API keys. Never pretends to be a cloud AI — configure Gemini in Settings anytime.'}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={openSettings}
              style={{ flexShrink: 0 }}
            >
              <Settings size={13} />
              <span>{isKm ? 'AI Settings' : 'Providers'}</span>
            </button>
          </div>

          {/* Story Idea */}
          <div className="control-row">
            <span className="control-label">
              {isKm ? 'គំនិតសាច់រឿង (Story Idea)' : 'Story Idea'}
            </span>
            <textarea
              id="story-idea-input"
              className="field-textarea"
              style={{ minHeight: 62, fontSize: 13.5 }}
              placeholder={
                isKm
                  ? 'ឧ. សេកបៃតងតូចដ៏ក្លាហានជួយកូនទន្សាយវង្វេងក្នុងព្រៃវេទមន្តមុនពេលថ្ងៃលិច...'
                  : 'e.g. A small adorable green parrot braves the misty forest to guide a lost friend home...'
              }
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
          </div>

          {/* 8 Genres */}
          <div className="control-row">
            <span className="control-label">
              {isKm ? 'ប្រភេទរឿង (៨ ប្រភេទ)' : 'Genre (8 Genres)'}
            </span>
            <div className="chip-grid">
              {GENRE_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`option-chip ${genre === g.id ? 'active' : ''}`}
                  onClick={() => setGenre(g.id)}
                >
                  {isKm ? g.km : g.en}
                </button>
              ))}
            </div>
          </div>

          {/* Audience, Language, Duration (5–10m), Structure */}
          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">{isKm ? 'ទស្សនិកជនគោលដៅ' : 'Target Audience'}</span>
              <select
                className="mini-select"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
              >
                {AUDIENCE_OPTIONS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {isKm ? a.km : a.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'ភាសាលទ្ធផល' : 'Output Language'}</span>
              <select
                className="mini-select"
                value={outputLanguage}
                onChange={(e) => setOutputLanguage(e.target.value as StoryOutputLanguage)}
              >
                <option value="bilingual">{isKm ? 'ខ្មែរ + English (ទាំងពីរ)' : 'Bilingual (Khmer + English)'}</option>
                <option value="km">{isKm ? 'ភាសាខ្មែរ (Khmer)' : 'Khmer (ភាសាខ្មែរ)'}</option>
                <option value="en">English</option>
              </select>
            </label>

            <label className="control-row">
              <span className="control-label">
                {isKm ? 'ប្រវែងរឿង (៥–១០ នាទី)' : 'Duration (5–10 min)'}
              </span>
              <select
                className="mini-select"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              >
                {[5, 6, 7, 8, 9, 10, 15, 30].map((m) => (
                  <option key={m} value={m}>
                    {m} {isKm ? 'នាទី' : 'minutes'}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'រចនាសម្ព័ន្ធរឿង' : 'Story Structure'}</span>
              <select
                className="mini-select"
                value={structure}
                onChange={(e) => setStructure(e.target.value as StoryStructure)}
              >
                {STRUCTURE_OPTIONS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {isKm ? st.km : st.en}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Primary Actions: Generate Title, Generate Complete Story, Save, Convert to Scenes */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              id="generate-title-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={isGenerating}
              onClick={() => void handleGenerateTitle()}
            >
              <Sparkles size={14} />
              <span>{isKm ? 'បង្កើតចំណងជើង' : 'Generate Title'}</span>
            </button>

            <button
              id="generate-complete-story-btn"
              type="button"
              className="btn btn-primary btn-sm"
              disabled={isGenerating}
              onClick={() => void handleGenerateCompleteStory()}
            >
              <Wand2 size={14} />
              <span>
                {isGenerating
                  ? isKm
                    ? 'កំពុងសរសេរ...'
                    : 'Generating...'
                  : isKm
                    ? 'បង្កើតសាច់រឿងពេញ (៧ ផ្នែក)'
                    : 'Generate Complete Story'}
              </span>
            </button>

            {draftStory && (
              <>
                <button
                  id="save-story-btn"
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => void handleSaveStory()}
                >
                  <Save size={14} />
                  <span>{isKm ? 'រក្សាទុក' : 'Save Story'}</span>
                </button>

                <button
                  id="convert-story-to-scenes-btn"
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ background: 'var(--accent-leaf)' }}
                  onClick={() => void handleConvertStoryToScenes()}
                >
                  <Layers size={14} />
                  <span>
                    {isKm ? 'បំបែកជាឈុត & Prompts' : 'Auto-Build Scenes & Prompts'}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Editable 7-Section Bilingual Story Editor */}
          {draftStory && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="section-header">
                  <span className="control-label">
                    {isKm ? 'ចំណងជើងសាច់រឿង (អាចកែបាន)' : 'Story Titles (Editable)'}
                  </span>
                  <span className="badge badge-neutral">
                    {draftStory.generatedBy === 'demo' ? 'Demo Mode' : draftStory.generatedBy}
                  </span>
                </div>
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 36, fontSize: 13.5, fontWeight: 700 }}
                  placeholder="ចំណងជើងជាភាសាខ្មែរ..."
                  value={draftStory.titleKm}
                  onChange={(e) =>
                    setDraftStory({ ...draftStory, titleKm: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 34, fontSize: 13 }}
                  placeholder="English Story Title..."
                  value={draftStory.titleEn}
                  onChange={(e) =>
                    setDraftStory({ ...draftStory, titleEn: e.target.value })
                  }
                />
              </div>

              {SECTION_META.map((sec) => {
                const content = draftStory.sections[sec.key];
                const isRegenerating = regenSectionKey === sec.key;

                return (
                  <div key={sec.key} className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="section-header">
                      <strong style={{ fontSize: 12.5 }}>{isKm ? sec.km : sec.en}</strong>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                        disabled={isRegenerating}
                        onClick={() => void handleRegenerateSection(sec.key)}
                      >
                        <RefreshCw size={12} />
                        <span>
                          {isRegenerating
                            ? '...'
                            : isKm
                              ? 'បង្កើតផ្នែកនេះថ្មី'
                              : 'Regenerate'}
                        </span>
                      </button>
                    </div>

                    {(outputLanguage === 'km' || outputLanguage === 'bilingual') && (
                      <textarea
                        className="field-textarea"
                        style={{ minHeight: 54, fontSize: 13 }}
                        placeholder="ភាសាខ្មែរ..."
                        value={content.km}
                        onChange={(e) =>
                          setDraftStory({
                            ...draftStory,
                            sections: {
                              ...draftStory.sections,
                              [sec.key]: { ...content, km: e.target.value },
                            },
                          })
                        }
                      />
                    )}

                    {(outputLanguage === 'en' || outputLanguage === 'bilingual') && (
                      <textarea
                        className="field-textarea"
                        style={{ minHeight: 50, fontSize: 12.5, color: 'var(--text-secondary)' }}
                        placeholder="English..."
                        value={content.en}
                        onChange={(e) =>
                          setDraftStory({
                            ...draftStory,
                            sections: {
                              ...draftStory.sections,
                              [sec.key]: { ...content, en: e.target.value },
                            },
                          })
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {mode === 'script' && (
        <div className="creator-controls">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="control-label">
              {isKm
                ? 'ដាក់អត្ថបទរឿង (គ្មានដែនកំណត់តួអក្សរ)'
                : 'Paste Full Story Text (Unlimited Length)'}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {longScript.length.toLocaleString()} {isKm ? 'តួអក្សរ' : 'chars'}
            </span>
          </div>

          <textarea
            id="long-story-script-input"
            className="field-textarea"
            style={{ minHeight: 95, maxHeight: 200, fontSize: 13.5 }}
            placeholder={
              isKm
                ? 'Paste សាច់រឿងទាំងស្រុងនៅទីនេះ... កម្មវិធីនឹងបំបែកជាឈុត + Image & Video Prompts ដោយស្វ័យប្រវត្តិ!'
                : 'Paste your entire story here... Auto-splits into scenes with matching environments & prompts!'
            }
            value={longScript}
            onChange={(e) => setLongScript(e.target.value)}
          />

          <div className="creator-top-row">
            <select
              className="mini-select"
              value={secPerScene}
              onChange={(e) => setSecPerScene(Number(e.target.value))}
              aria-label="Seconds per scene"
            >
              {[15, 25, 30, 45, 60].map((s) => (
                <option key={s} value={s}>
                  {s}s / {isKm ? 'ឈុត' : 'scene'}
                </option>
              ))}
            </select>

            <button
              id="split-long-script-btn"
              type="button"
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
              onClick={handleSplitLongScript}
            >
              <Wand2 size={14} />
              <span>{isKm ? 'បំបែកសាច់រឿងជាឈុត' : 'Split into Scenes'}</span>
            </button>
          </div>

          {previewScenes.length > 0 && (
            <div className="surface-inline-box">
              <div className="section-header" style={{ marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>
                  {isKm
                    ? `បានបំបែកជា ${previewScenes.length} ឈុត`
                    : `Ready: ${previewScenes.length} scenes`}
                </strong>
                <button
                  id="apply-story-scenes-btn"
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void handleApplyScenes(previewScenes)}
                >
                  <Check size={14} />
                  <span>{isKm ? 'អនុវត្តចូលគម្រោង' : 'Apply to Project'}</span>
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {previewScenes.slice(0, 6).map((sc) => (
                  <div key={sc.id} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>{sc.title}:</strong> {sc.notes}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'ai-bridge' && (
        <div className="creator-controls">
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {isKm
              ? '១. ចុចចម្លង Prompt → ២. ដាក់ក្នុង Gemini ឬ ChatGPT ឥតគិតថ្លៃ → ៣. Paste JSON ត្រឡប់មកទីនេះ ដើម្បីបង្កើតឈុតស្វ័យប្រវត្តិ!'
              : '1. Copy Prompt → 2. Paste into any free AI chat → 3. Paste JSON back here to auto-build all scenes!'}
          </p>

          <div className="creator-top-row">
            <input
              type="text"
              className="field-input creator-name-input"
              value={idea}
              placeholder={isKm ? 'គំនិតសាច់រឿងរបស់អ្នក...' : 'Your cartoon story idea...'}
              onChange={(e) => setIdea(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void handleCopyPrompt()}
            >
              <Copy size={14} />
              <span>{isKm ? 'ចម្លង Prompt' : 'Copy Prompt'}</span>
            </button>
          </div>

          <textarea
            className="field-textarea"
            style={{ minHeight: 74, fontSize: 12, fontFamily: 'var(--font-mono)' }}
            placeholder='{"scenes": [{"title": "ឈុតទី ១", "durationSec": 30, "environmentPreset": "sunny-meadow", ...}]}'
            value={pastedJson}
            onChange={(e) => setPastedJson(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!pastedJson.trim()}
              onClick={() => void handleImportJson()}
            >
              <Check size={14} />
              <span>{isKm ? 'បំប្លែង JSON ទៅជាឈុត' : 'Build Scenes from JSON'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
