import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Move,
  Plus,
  RefreshCw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import type { CharacterAsset } from '../../types/character';
import type {
  AnimationSpeed,
  CameraMotionPreset,
  CameraShotPreset,
  CartoonProject,
  SceneItem,
  SceneTransitionType,
} from '../../types/project';

interface SceneEditorPanelProps {
  project: CartoonProject;
  scene: SceneItem;
  castCharacters: CharacterAsset[];
}

export function SceneEditorPanel({
  project,
  scene,
  castCharacters,
}: SceneEditorPanelProps) {
  const {
    language,
    selectedActorCharId,
    setSelectedActorCharId,
    selectScene,
    addSceneToActiveProject,
    deleteSceneFromActiveProject,
    reorderSceneInActiveProject,
    updateActiveScene,
    regenerateScenePrompts,
    updateActorInActiveScene,
    showToast,
  } = useProjectStore();
  const { characters: allCharacters } = useCharacterStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'scenes' | 'details' | 'actors' | 'camera'>('scenes');

  const activeActorId = selectedActorCharId ?? castCharacters[0]?.id ?? null;
  const activeActorPlacement = scene.actors.find((a) => a.characterId === activeActorId);
  const activeActorAsset = castCharacters.find((c) => c.id === activeActorId);

  const cameraShots: { id: CameraShotPreset; label: string }[] = [
    { id: 'wide', label: isKm ? 'មុំទូលាយ (Wide)' : 'Wide' },
    { id: 'medium', label: isKm ? 'មុំកណ្តាល (Medium)' : 'Medium' },
    { id: 'closeup', label: isKm ? 'មុំជិតមុខ (Close-Up)' : 'Close-Up' },
    { id: 'low-angle', label: isKm ? 'មុំទាប (Hero)' : 'Low Angle' },
  ];

  const cameraMotions: { id: CameraMotionPreset; label: string }[] = [
    { id: 'static', label: isKm ? 'នៅស្ងៀម' : 'Static' },
    { id: 'zoom-in', label: isKm ? 'ពង្រីកចូលយឺតៗ' : 'Slow Zoom In' },
    { id: 'pan-right', label: isKm ? 'រំកិលឆ្វេងទៅស្តាំ' : 'Pan Right' },
    { id: 'orbit-gentle', label: isKm ? 'បង្វិលស្រាលៗ' : 'Gentle Orbit' },
  ];

  const transitions: { id: SceneTransitionType; label: string }[] = [
    { id: 'cut', label: 'Cut' },
    { id: 'fade', label: 'Fade' },
    { id: 'dissolve', label: 'Dissolve' },
    { id: 'wipe', label: 'Wipe' },
    { id: 'zoom', label: 'Zoom' },
  ];

  return (
    <div className="creator-panel">
      <div className="pill-tabs" role="tablist">
        <button
          type="button"
          className={`pill-tab ${subTab === 'scenes' ? 'active' : ''}`}
          onClick={() => setSubTab('scenes')}
        >
          {isKm ? `ឈុត (${project.scenes.length})` : `Scenes (${project.scenes.length})`}
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'details' ? 'active' : ''}`}
          onClick={() => setSubTab('details')}
        >
          <Sliders size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'ព័ត៌មានឈុត' : 'Scene Details'}
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'actors' ? 'active' : ''}`}
          onClick={() => setSubTab('actors')}
        >
          <Move size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'ទីតាំងតួអង្គ' : 'Actors'}
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'camera' ? 'active' : ''}`}
          onClick={() => setSubTab('camera')}
        >
          <Camera size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'កាមេរ៉ា' : 'Camera'}
        </button>
      </div>

      {subTab === 'scenes' && (
        <>
          <div className="section-header" style={{ flexWrap: 'wrap' }}>
            <input
              type="text"
              className="field-input creator-name-input"
              value={scene.title}
              maxLength={90}
              onChange={(e) => void updateActiveScene({ title: e.target.value })}
              aria-label={isKm ? 'ឈ្មោះឈុត' : 'Scene Title'}
            />
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={async () => {
                await regenerateScenePrompts(scene.id, allCharacters);
                showToast(
                  isKm
                    ? 'បានបង្កើត Image & Video Prompt សម្រាប់ឈុតនេះឡើងវិញ!'
                    : 'Regenerated scene prompts with locked characters!'
                );
              }}
            >
              <RefreshCw size={13} />
              <span>{isKm ? 'បង្កើត Prompt ថ្មី' : 'Regen Prompts'}</span>
            </button>
            <button
              id="add-scene-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                await addSceneToActiveProject(allCharacters);
                showToast(isKm ? 'បានបន្ថែមឈុតថ្មីរួចរាល់' : 'New scene added');
              }}
            >
              <Plus size={15} />
              <span>{isKm ? 'បន្ថែមឈុត' : 'Add Scene'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
            {project.scenes.map((s, idx) => {
              const isSelected = s.id === scene.id;
              return (
                <div
                  key={s.id}
                  style={{
                    flex: '0 0 auto',
                    width: 192,
                    padding: 10,
                    borderRadius: 'var(--radius-md)',
                    border: isSelected
                      ? '1.5px solid var(--accent-coral)'
                      : '1px solid var(--border-subtle)',
                    background: isSelected ? 'var(--accent-coral-soft)' : 'var(--bg-canvas)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => selectScene(s.id)}
                    style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 2 }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-coral-hover)' }}>
                      #{idx + 1} · {s.durationSec}s · {s.timeOfDay}
                    </span>
                    <span
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {s.title}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {s.location || s.environmentPreset}
                    </span>
                  </button>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ minHeight: 26, padding: '0 6px' }}
                        disabled={idx === 0}
                        onClick={() => void reorderSceneInActiveProject(s.id, 'up')}
                        aria-label="Move scene earlier"
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ minHeight: 26, padding: '0 6px' }}
                        disabled={idx === project.scenes.length - 1}
                        onClick={() => void reorderSceneInActiveProject(s.id, 'down')}
                        aria-label="Move scene later"
                      >
                        <ArrowRight size={12} />
                      </button>
                    </div>

                    {project.scenes.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        style={{ minHeight: 26, padding: '0 7px' }}
                        onClick={() => void deleteSceneFromActiveProject(s.id)}
                        aria-label="Delete scene"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="control-row">
            <span className="control-label">
              {isKm ? 'ប៉ារ៉ូល / អក្សររត់ឈុតនេះ (Subtitles)' : 'Scene Subtitle / Narration'}
            </span>
            <textarea
              className="field-textarea"
              style={{ minHeight: 58, fontSize: 13 }}
              value={scene.notes}
              placeholder={
                isKm
                  ? 'សរសេរ ឬ Paste ប៉ារ៉ូលសម្រាប់ឈុតនេះ...'
                  : 'Write or paste narration/dialogue for this scene...'
              }
              onChange={(e) =>
                void updateActiveScene({
                  notes: e.target.value,
                  subtitleText: e.target.value,
                })
              }
            />
          </div>
        </>
      )}

      {subTab === 'details' && (
        <div className="creator-controls">
          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">{isKm ? 'ទីតាំង (Location)' : 'Location'}</span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={scene.location}
                onChange={(e) => void updateActiveScene({ location: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'អារម្មណ៍ឈុត (Mood)' : 'Mood'}</span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={scene.mood}
                onChange={(e) => void updateActiveScene({ mood: e.target.value })}
              />
            </label>
          </div>

          <label className="control-row">
            <span className="control-label">{isKm ? 'សកម្មភាពតួអង្គ (Character Actions)' : 'Character Actions'}</span>
            <textarea
              className="field-textarea"
              style={{ minHeight: 52, fontSize: 12.5 }}
              value={scene.characterActions}
              onChange={(e) => void updateActiveScene({ characterActions: e.target.value })}
            />
          </label>

          <label className="control-row">
            <span className="control-label">{isKm ? 'ទឹកមុខតួអង្គ (Facial Expressions)' : 'Facial Expressions'}</span>
            <input
              type="text"
              className="field-input"
              style={{ minHeight: 36, fontSize: 13 }}
              value={scene.facialExpressions}
              onChange={(e) => void updateActiveScene({ facialExpressions: e.target.value })}
            />
          </label>

          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">{isKm ? 'ពន្លឺ (Lighting)' : 'Lighting'}</span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 36, fontSize: 12.5 }}
                value={scene.lighting}
                onChange={(e) => void updateActiveScene({ lighting: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'ផ្ទៃខាងក្រោយ (Background)' : 'Background'}</span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 36, fontSize: 12.5 }}
                value={scene.background}
                onChange={(e) => void updateActiveScene({ background: e.target.value })}
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">{isKm ? 'រយៈពេលឈុត (វិនាទី)' : 'Duration (sec)'}</span>
              <input
                type="number"
                min={5}
                max={120}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={scene.durationSec}
                onChange={(e) =>
                  void updateActiveScene({
                    durationSec: Math.min(120, Math.max(5, Number(e.target.value) || 15)),
                  })
                }
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'ល្បឿនចលនា (Speed)' : 'Animation Speed'}</span>
              <select
                className="mini-select"
                value={scene.animationSpeed}
                onChange={(e) =>
                  void updateActiveScene({ animationSpeed: e.target.value as AnimationSpeed })
                }
              >
                <option value="slow">{isKm ? 'យឺតៗទន់ភ្លន់ (Slow)' : 'Slow & Gentle'}</option>
                <option value="normal">{isKm ? 'ធម្មតារលូន (Normal)' : 'Normal Smooth'}</option>
                <option value="dynamic">{isKm ? 'រហ័សរស់រវើក (Dynamic)' : 'Dynamic Energetic'}</option>
              </select>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                await regenerateScenePrompts(scene.id, allCharacters);
                showToast(
                  isKm
                    ? 'បានធ្វើបច្ចុប្បន្នភាព Image & Video Prompts តាមការកែសម្រួលថ្មី!'
                    : 'Updated Image & Video Prompts from scene details!'
                );
              }}
            >
              <RefreshCw size={13} />
              <span>{isKm ? 'អាប់ដេត Prompts ឈុតនេះ' : 'Sync to Scene Prompts'}</span>
            </button>
          </div>
        </div>
      )}

      {subTab === 'actors' && (
        <div className="creator-controls">
          {castCharacters.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {isKm
                ? 'សូមចូលផ្ទាំង "ឃ្លាំងតួអង្គ" ដើម្បីដាក់តួអង្គចូលក្នុងរឿងជាមុនសិន។'
                : 'Open the Cast Library tab to add characters into your project cast first.'}
            </p>
          ) : (
            <>
              <div className="chip-grid">
                {castCharacters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`option-chip ${activeActorId === c.id ? 'active' : ''}`}
                    onClick={() => setSelectedActorCharId(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {activeActorId && (
                <div className="surface-inline-box">
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                    {isKm
                      ? `ទីតាំងរបស់ ${activeActorAsset?.name ?? ''}`
                      : `Transform: ${activeActorAsset?.name ?? ''}`}
                  </div>
                  <div className="slider-grid">
                    <label className="slider-item">
                      <span>{isKm ? 'ឆ្វេង-ស្តាំ' : 'Left-Right'} (X)</span>
                      <input
                        type="range"
                        min={-3.0}
                        max={3.0}
                        step={0.1}
                        value={activeActorPlacement?.x ?? 0}
                        onChange={(e) =>
                          void updateActorInActiveScene(activeActorId, {
                            x: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label className="slider-item">
                      <span>{isKm ? 'មុខ-ក្រោយ' : 'Depth'} (Z)</span>
                      <input
                        type="range"
                        min={-2.5}
                        max={2.2}
                        step={0.1}
                        value={activeActorPlacement?.z ?? 0}
                        onChange={(e) =>
                          void updateActorInActiveScene(activeActorId, {
                            z: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label className="slider-item">
                      <span>{isKm ? 'បង្វិលខ្លួន' : 'Rotate'}</span>
                      <input
                        type="range"
                        min={-3.14}
                        max={3.14}
                        step={0.1}
                        value={activeActorPlacement?.rotY ?? 0}
                        onChange={(e) =>
                          void updateActorInActiveScene(activeActorId, {
                            rotY: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {subTab === 'camera' && (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">{isKm ? 'មុំកាមេរ៉ា (Camera Framing)' : 'Camera Framing'}</span>
            <div className="chip-grid">
              {cameraShots.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  className={`option-chip ${scene.cameraShot === shot.id ? 'active' : ''}`}
                  onClick={() => void updateActiveScene({ cameraShot: shot.id })}
                >
                  {shot.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-row">
            <span className="control-label">{isKm ? 'ចលនាកាមេរ៉ា (Camera Movement)' : 'Camera Movement'}</span>
            <div className="chip-grid">
              {cameraMotions.map((motion) => (
                <button
                  key={motion.id}
                  type="button"
                  className={`option-chip ${scene.cameraMotion === motion.id ? 'active' : ''}`}
                  onClick={() => void updateActiveScene({ cameraMotion: motion.id })}
                >
                  {motion.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-row">
            <span className="control-label">{isKm ? 'ការផ្លាស់ប្តូរឈុត (Scene Transition)' : 'Scene Transition'}</span>
            <div className="chip-grid">
              {transitions.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  className={`option-chip ${scene.transition === tr.id ? 'active' : ''}`}
                  onClick={() => void updateActiveScene({ transition: tr.id })}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
