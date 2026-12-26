import { Diamond, Pause, Play } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import type { CharacterAsset, CharacterExpression } from '../../types/character';
import type { ActorActionId, SceneItem } from '../../types/project';

interface AnimationStudioPanelProps {
  scene: SceneItem;
  castCharacters: CharacterAsset[];
}

export function AnimationStudioPanel({
  scene,
  castCharacters,
}: AnimationStudioPanelProps) {
  const {
    language,
    selectedActorCharId,
    setSelectedActorCharId,
    updateActorInActiveScene,
    addKeyframeForActor,
    showToast,
  } = useProjectStore();
  const { currentTimeSec, isPlaying, togglePlaying } = useTimelineStore();

  const isKm = language === 'km';
  const activeActorId = selectedActorCharId ?? castCharacters[0]?.id ?? null;
  const placement = scene.actors.find((a) => a.characterId === activeActorId);

  const actions: { id: ActorActionId; label: string }[] = [
    { id: 'idle', label: isKm ? '🧍 ឈរធម្មតា' : '🧍 Idle' },
    { id: 'walk', label: isKm ? '🚶 ដើរ' : '🚶 Walk' },
    { id: 'run', label: isKm ? '🏃 រត់' : '🏃 Run' },
    { id: 'jump', label: isKm ? '⬆️ លោត' : '⬆️ Jump' },
    { id: 'wave', label: isKm ? '👋 បក់ដៃ' : '👋 Wave' },
    { id: 'dance', label: isKm ? '💃 រាំ' : '💃 Dance' },
    { id: 'sit', label: isKm ? '🪑 អង្គុយ' : '🪑 Sit' },
    { id: 'talk', label: isKm ? '🗣️ និយាយ' : '🗣️ Talk' },
    { id: 'celebrate', label: isKm ? '🎉 អបអរ' : '🎉 Celebrate' },
  ];

  const expressions: { id: CharacterExpression; label: string }[] = [
    { id: 'happy', label: isKm ? '😊 ញញឹម' : '😊 Happy' },
    { id: 'excited', label: isKm ? '😄 រីករាយ' : '😄 Excited' },
    { id: 'surprised', label: isKm ? '😮 ភ្ញាក់ផ្អើល' : '😮 Surprised' },
    { id: 'shy', label: isKm ? '☺️ អៀន' : '☺️ Shy' },
    { id: 'sad', label: isKm ? '😢 ក្រៀមក្រំ' : '😢 Sad' },
    { id: 'angry', label: isKm ? '😠 ខឹង' : '😠 Angry' },
  ];

  if (castCharacters.length === 0) {
    return (
      <div className="creator-panel">
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          {isKm
            ? 'សូមដាក់តួអង្គចូលរឿងពីផ្ទាំង "ឃ្លាំង" ជាមុនសិន ដើម្បីកំណត់ចលនា។'
            : 'Add at least one character from the Library tab to animate.'}
        </p>
      </div>
    );
  }

  return (
    <div className="creator-panel">
      {/* Actor Selector + Play/Keyframe Controls */}
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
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

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={togglePlaying}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? (isKm ? 'ផ្អាក' : 'Pause') : isKm ? 'ចាក់មើល' : 'Play'}</span>
          </button>

          {activeActorId && (
            <button
              id="add-keyframe-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                await addKeyframeForActor(activeActorId, currentTimeSec);
                showToast(
                  isKm
                    ? `បានរក្សា Keyframe នៅវិនាទី ${currentTimeSec.toFixed(1)}s`
                    : `Keyframe saved at ${currentTimeSec.toFixed(1)}s`
                );
              }}
            >
              <Diamond size={13} />
              <span>+ Keyframe ({currentTimeSec.toFixed(1)}s)</span>
            </button>
          )}
        </div>
      </div>

      {activeActorId && (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">{isKm ? 'ចលនារាងកាយ (Animation)' : 'Body Animation'}</span>
            <div className="chip-grid">
              {actions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className={`option-chip ${(placement?.action ?? 'idle') === act.id ? 'active' : ''}`}
                  onClick={() => void updateActorInActiveScene(activeActorId, { action: act.id })}
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-row">
            <span className="control-label">{isKm ? 'ទឹកមុខក្នុងឈុតនេះ' : 'Scene Expression'}</span>
            <div className="chip-grid">
              {expressions.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  className={`option-chip ${(placement?.expression ?? 'happy') === exp.id ? 'active' : ''}`}
                  onClick={() =>
                    void updateActorInActiveScene(activeActorId, { expression: exp.id })
                  }
                >
                  {exp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
