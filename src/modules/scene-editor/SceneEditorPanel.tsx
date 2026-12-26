import { useState } from 'react';
import { Camera, Move, Plus, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import type { CharacterAsset } from '../../types/character';
import type {
  CameraMotionPreset,
  CameraShotPreset,
  CartoonProject,
  SceneItem,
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
    updateActiveScene,
    updateActorInActiveScene,
    showToast,
  } = useProjectStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'scenes' | 'actors' | 'camera'>('scenes');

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
          <div className="section-header">
            <input
              type="text"
              className="field-input creator-name-input"
              value={scene.title}
              maxLength={60}
              onChange={(e) => void updateActiveScene({ title: e.target.value })}
              aria-label={isKm ? 'ឈ្មោះឈុត' : 'Scene Title'}
            />
            <button
              id="add-scene-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                await addSceneToActiveProject();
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
                    minWidth: 158,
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
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {s.title}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {s.environmentPreset}
                    </span>
                  </button>

                  {project.scenes.length > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        style={{ minHeight: 26, padding: '0 7px' }}
                        onClick={() => void deleteSceneFromActiveProject(s.id)}
                        aria-label="Delete scene"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="control-row">
            <span className="control-label">
              {isKm ? 'ប៉ារ៉ូល / អត្ថបទឈុតនេះ (គ្មានដែនកំណត់)' : 'Scene Script / Subtitles (Unlimited)'}
            </span>
            <textarea
              className="field-textarea"
              style={{ minHeight: 62, fontSize: 13 }}
              value={scene.notes}
              placeholder={
                isKm
                  ? 'សរសេរ ឬ Paste ប៉ារ៉ូលសម្រាប់ឈុតនេះ (នឹងបង្ហាញជាអក្សររត់ពេលថតវីដេអូ)...'
                  : 'Write or paste narration/dialogue for this scene...'
              }
              onChange={(e) => void updateActiveScene({ notes: e.target.value })}
            />
          </div>
        </>
      )}

      {subTab === 'actors' && (
        <div className="creator-controls">
          {castCharacters.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {isKm
                ? 'សូមចូលផ្ទាំង "ឃ្លាំង" ដើម្បីដាក់តួអង្គចូលក្នុងរឿងជាមុនសិន។'
                : 'Open the Library tab to add characters into your project cast first.'}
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
            <span className="control-label">{isKm ? 'មុំកាមេរ៉ា (Camera Shot)' : 'Camera Framing'}</span>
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
            <span className="control-label">{isKm ? 'ចលនាកាមេរ៉ាពេលចាក់' : 'Camera Motion (During Playback)'}</span>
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
        </div>
      )}
    </div>
  );
}
