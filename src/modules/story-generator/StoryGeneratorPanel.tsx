import { useState } from 'react';
import { Check, Copy, FileText, Sparkles, Wand2 } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import {
  buildExternalAiPrompt,
  generateOfflineStoryScenes,
  parseExternalStoryJson,
  splitLongStoryIntoScenes,
  type StoryThemeId,
} from '../../engine/story/storyEngine';
import type { CharacterAsset } from '../../types/character';
import type { CartoonProject, SceneItem } from '../../types/project';

interface StoryGeneratorPanelProps {
  project: CartoonProject;
  castCharacters: CharacterAsset[];
}

export function StoryGeneratorPanel({
  project,
  castCharacters,
}: StoryGeneratorPanelProps) {
  const { language, replaceActiveProjectScenes, setActiveModule, showToast } =
    useProjectStore();
  const isKm = language === 'km';

  const [mode, setMode] = useState<'script' | 'offline' | 'ai-bridge'>(
    project.description.length > 60 ? 'script' : 'offline'
  );
  const [longScript, setLongScript] = useState(project.description || '');
  const [secPerScene, setSecPerScene] = useState(25);
  const [theme, setTheme] = useState<StoryThemeId>('friendship');
  const [goalText, setGoalText] = useState('');
  const [targetMins, setTargetMins] = useState(project.targetMinutes || 10);
  const [previewScenes, setPreviewScenes] = useState<SceneItem[]>([]);
  const [pastedJson, setPastedJson] = useState('');

  const themes: { id: StoryThemeId; label: string }[] = [
    { id: 'friendship', label: isKm ? '💛 មិត្តភាព' : '💛 Friendship' },
    { id: 'forest-quest', label: isKm ? '🌲 ផ្សងព្រេងក្នុងព្រៃ' : '🌲 Forest Quest' },
    { id: 'bedtime-magic', label: isKm ? '🌙 សុបិនមុនគេង' : '🌙 Bedtime Magic' },
    { id: 'school-fun', label: isKm ? '🏫 រៀនសូត្រសប្បាយ' : '🏫 School Fun' },
    { id: 'beach-day', label: isKm ? '🏖️ កម្សាន្តឆ្នេរសមុទ្រ' : '🏖️ Beach Day' },
  ];

  const handleSplitLongScript = () => {
    const generated = splitLongStoryIntoScenes({
      fullText: longScript,
      secPerScene,
      cast: castCharacters,
      language,
    });
    if (generated.length === 0) {
      showToast(isKm ? 'សូមបញ្ចូលអត្ថបទសាច់រឿងជាមុនសិន' : 'Please paste your story text first');
      return;
    }
    setPreviewScenes(generated);
    showToast(
      isKm
        ? `បានបំបែកសាច់រឿងជា ${generated.length} ឈុត 3D!`
        : `Split your story into ${generated.length} 3D scenes!`
    );
  };

  const handleGenerateOffline = () => {
    const generated = generateOfflineStoryScenes({
      theme,
      targetMinutes: targetMins,
      goalText,
      cast: castCharacters,
      language,
    });
    setPreviewScenes(generated);
    showToast(
      isKm
        ? `បានបង្កើតសាច់រឿង ${generated.length} ឈុត!`
        : `Generated ${generated.length} scenes!`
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
        ? `បានដាក់ឈុត 3D ទាំង ${scenesToApply.length} ចូលក្នុងគម្រោងរួចរាល់!`
        : `Applied ${scenesToApply.length} 3D scenes to your project!`
    );
  };

  const handleCopyPrompt = async () => {
    const prompt = buildExternalAiPrompt({
      idea: goalText || longScript.slice(0, 600),
      targetMinutes: targetMins,
      castNames: castCharacters.map((c) => c.name),
      language,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      showToast(
        isKm
          ? 'បានចម្លង Prompt! យកទៅដាក់ក្នុង Gemini / ChatGPT ឥតគិតថ្លៃ រួច Paste JSON មកវិញ'
          : 'Prompt copied! Paste into any free AI chat, then paste the JSON back here'
      );
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ' : 'Clipboard access blocked');
    }
  };

  const handleImportJson = async () => {
    try {
      const scenes = parseExternalStoryJson(pastedJson, castCharacters);
      await handleApplyScenes(scenes);
    } catch {
      showToast(
        isKm
          ? 'ទម្រង់ JSON មិនត្រឹមត្រូវទេ — សូមពិនិត្យថាមាន {"scenes": [...]}'
          : 'Invalid JSON format — make sure it contains {"scenes": [...]}'
      );
    }
  };

  const formatPreviewSummary = () => {
    const totalSec = previewScenes.reduce((acc, sc) => acc + sc.durationSec, 0);
    const totalMin = Math.max(1, Math.round(totalSec / 60));
    const hrs = Math.floor(totalMin / 60);
    const rem = totalMin % 60;
    const durText =
      hrs > 0
        ? isKm
          ? `${hrs} ម៉ោង${rem > 0 ? ` ${rem} នាទី` : ''}`
          : `${hrs}h${rem > 0 ? ` ${rem}m` : ''}`
        : isKm
          ? `${totalMin} នាទី`
          : `${totalMin} min`;
    return isKm
      ? `លទ្ធផល៖ ${previewScenes.length} ឈុត (~${durText})`
      : `Generated ${previewScenes.length} scenes (~${durText})`;
  };

  return (
    <div className="creator-panel">
      <div className="pill-tabs" role="tablist">
        <button
          type="button"
          className={`pill-tab ${mode === 'script' ? 'active' : ''}`}
          onClick={() => setMode('script')}
        >
          <FileText size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'បំបែករឿងវែង (គ្មានដែនកំណត់)' : 'Split Long Script'}
        </button>
        <button
          type="button"
          className={`pill-tab ${mode === 'offline' ? 'active' : ''}`}
          onClick={() => setMode('offline')}
        >
          <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'គំរូ Offline' : 'Templates'}
        </button>
        <button
          type="button"
          className={`pill-tab ${mode === 'ai-bridge' ? 'active' : ''}`}
          onClick={() => setMode('ai-bridge')}
        >
          {isKm ? 'AI JSON' : 'AI JSON'}
        </button>
      </div>

      {mode === 'script' && (
        <div className="creator-controls">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="control-label">
              {isKm
                ? 'ដាក់អត្ថបទរឿង (រាប់ពាន់ ឬរាប់ម៉ឺនពាក្យក៏បាន)'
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
                ? 'Paste សាច់រឿងព្រេង ឬសាច់រឿងគំនូរជីវចលទាំងស្រុងនៅទីនេះ... កម្មវិធីនឹងបំបែកជាឈុត 3D និងជ្រើសបរិយាកាស/ពេលវេលាដោយស្វ័យប្រវត្តិ!'
                : 'Paste your entire story here... The studio automatically splits it into 3D scenes with matching environments & subtitles!'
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
              <span>{isKm ? 'បំបែកសាច់រឿងជាឈុត 3D' : 'Split into 3D Scenes'}</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'offline' && (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">{isKm ? 'ប្រធានបទរឿង' : 'Story Theme'}</span>
            <div className="chip-grid">
              {themes.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  className={`option-chip ${theme === th.id ? 'active' : ''}`}
                  onClick={() => setTheme(th.id)}
                >
                  {th.label}
                </button>
              ))}
            </div>
          </div>

          <div className="creator-top-row">
            <input
              type="text"
              className="field-input creator-name-input"
              value={goalText}
              placeholder={
                isKm
                  ? 'គោលដៅរឿង (ឧ. ស្វែងរកផ្កាវេទមន្ត)...'
                  : 'Story goal (e.g. find the magic flower)...'
              }
              onChange={(e) => setGoalText(e.target.value)}
            />
            <select
              className="mini-select"
              value={targetMins}
              onChange={(e) => setTargetMins(Number(e.target.value))}
              aria-label="Target minutes"
            >
              {[
                { val: 5, km: '5 នាទី', en: '5 min' },
                { val: 10, km: '10 នាទី', en: '10 min' },
                { val: 15, km: '15 នាទី', en: '15 min' },
                { val: 30, km: '30 នាទី', en: '30 min' },
                { val: 60, km: '1 ម៉ោង', en: '1 hour' },
                { val: 90, km: '1.5 ម៉ោង', en: '1.5 hours' },
                { val: 120, km: '2 ម៉ោង', en: '2 hours' },
                { val: 180, km: '3 ម៉ោង', en: '3 hours' },
              ].map((opt) => (
                <option key={opt.val} value={opt.val}>
                  {isKm ? opt.km : opt.en}
                </option>
              ))}
            </select>
            <button
              id="generate-story-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleGenerateOffline}
            >
              <Wand2 size={14} />
              <span>{isKm ? 'បង្កើត' : 'Generate'}</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'ai-bridge' && (
        <div className="creator-controls">
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {isKm
              ? '១. ចុចចម្លង Prompt → ២. ដាក់ក្នុង Gemini ឬ ChatGPT ឥតគិតថ្លៃលើ iPhone → ៣. Paste JSON ត្រឡប់មកទីនេះ ដើម្បីបង្កើតឈុត 3D ស្វ័យប្រវត្តិ!'
              : '1. Copy Prompt → 2. Paste into any free AI chat on iPhone → 3. Paste JSON back here to auto-build all 3D scenes!'}
          </p>

          <div className="creator-top-row">
            <input
              type="text"
              className="field-input creator-name-input"
              value={goalText}
              placeholder={isKm ? 'គំនិតសាច់រឿងរបស់អ្នក...' : 'Your cartoon story idea...'}
              onChange={(e) => setGoalText(e.target.value)}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleCopyPrompt()}>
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
              <span>{isKm ? 'បំប្លែង JSON ទៅជាឈុត 3D' : 'Build 3D Scenes from JSON'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Shared Storyboard Preview for Script Splitter & Offline Generator */}
      {previewScenes.length > 0 && mode !== 'ai-bridge' && (
        <div className="surface-inline-box">
          <div className="section-header" style={{ marginBottom: 8 }}>
            <strong style={{ fontSize: 13 }}>{formatPreviewSummary()}</strong>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 120, overflowY: 'auto' }}>
            {previewScenes.slice(0, 8).map((sc) => (
              <div key={sc.id} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                <strong>{sc.title}:</strong> {sc.notes}
              </div>
            ))}
            {previewScenes.length > 8 && (
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                +{previewScenes.length - 8} {isKm ? 'ឈុតទៀត...' : 'more scenes...'}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
