import { Diamond, Pause, Play, Repeat, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import type { CharacterAsset } from '../../types/character';
import type {
  CartoonProject,
  SceneAudioClipMeta,
  SceneItem,
} from '../../types/project';

interface TimelineEditorPanelProps {
  project: CartoonProject;
  scene: SceneItem;
  castCharacters: CharacterAsset[];
  sceneAudioClips: SceneAudioClipMeta[];
  onPlayWithAudio: () => void;
  onStopAudio: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function TimelineEditorPanel({
  project,
  scene,
  castCharacters,
  sceneAudioClips,
  onPlayWithAudio,
  onStopAudio,
}: TimelineEditorPanelProps) {
  const {
    language,
    selectedActorCharId,
    setSelectedActorCharId,
    selectScene,
    updateActiveScene,
    addKeyframeForActor,
    deleteKeyframeForActor,
    showToast,
  } = useProjectStore();

  const { currentTimeSec, isPlaying, loop, setCurrentTime, toggleLoop, resetPlayhead } =
    useTimelineStore();

  const isKm = language === 'km';
  const totalMovieSec = project.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const activeActorId = selectedActorCharId ?? castCharacters[0]?.id ?? null;
  const activeActor = scene.actors.find((a) => a.characterId === activeActorId);

  return (
    <div className="creator-panel">
      {/* Transport Bar */}
      <div className="timeline-transport">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            id="timeline-play-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (isPlaying) onStopAudio();
              else onPlayWithAudio();
            }}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>{isPlaying ? (isKm ? 'ផ្អាក' : 'Pause') : isKm ? 'ចាក់' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="btn btn-soft btn-icon"
            style={{ width: 34, height: 34 }}
            onClick={() => {
              onStopAudio();
              resetPlayhead();
            }}
            aria-label="Rewind"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            className={`btn btn-sm ${loop ? 'btn-secondary' : 'btn-soft'}`}
            style={{ minHeight: 34, padding: '0 9px' }}
            onClick={toggleLoop}
            title="Loop"
          >
            <Repeat size={13} />
          </button>
        </div>

        <div className="timeline-clock">
          <strong>{formatTime(currentTimeSec)}</strong> / {formatTime(scene.durationSec)}
        </div>
      </div>

      {/* Playhead Scrubber */}
      <div className="timeline-scrubber-box">
        <input
          id="timeline-scrubber"
          type="range"
          min={0}
          max={scene.durationSec}
          step={0.1}
          value={Math.min(currentTimeSec, scene.durationSec)}
          onChange={(e) => {
            onStopAudio();
            setCurrentTime(Number(e.target.value));
          }}
          style={{ width: '100%', accentColor: 'var(--accent-coral)' }}
        />
        <div className="section-header" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
          <span>
            {isKm ? 'ប្រវែងឈុតនេះ៖' : 'Scene Length:'}{' '}
            <strong>{scene.durationSec}s</strong>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ minHeight: 24, padding: '0 8px', fontSize: 11 }}
              onClick={() =>
                void updateActiveScene({ durationSec: Math.max(5, scene.durationSec - 5) })
              }
            >
              -5s
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ minHeight: 24, padding: '0 8px', fontSize: 11 }}
              onClick={() =>
                void updateActiveScene({ durationSec: Math.min(120, scene.durationSec + 5) })
              }
            >
              +5s
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ minHeight: 24, padding: '0 8px', fontSize: 11 }}
              onClick={() =>
                void updateActiveScene({ durationSec: Math.min(120, scene.durationSec + 15) })
              }
            >
              +15s
            </button>
          </div>
          <span>
            {isKm ? 'រឿងសរុប៖' : 'Movie:'}{' '}
            <strong>
              {totalMovieSec >= 3600
                ? `${Math.floor(totalMovieSec / 3600)}h ${Math.floor((totalMovieSec % 3600) / 60)}m`
                : `${Math.floor(totalMovieSec / 60)}m ${totalMovieSec % 60}s`}
            </strong>
          </span>
        </div>
      </div>

      {/* Track 1: Scene Sequence Strip */}
      <div className="timeline-track">
        <span className="track-label">{isKm ? '១. ឈុត' : '1. Scenes'}</span>
        <div className="track-strip">
          {project.scenes.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`track-block ${s.id === scene.id ? 'active' : ''}`}
              onClick={() => {
                onStopAudio();
                resetPlayhead();
                selectScene(s.id);
              }}
            >
              #{idx + 1} ({s.durationSec}s)
            </button>
          ))}
        </div>
      </div>

      {/* Track 2: Character Keyframes */}
      <div className="timeline-track">
        <div className="section-header" style={{ marginBottom: 4 }}>
          <span className="track-label">{isKm ? '២. Keyframes តួអង្គ' : '2. Keyframes'}</span>
          {activeActorId && (
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ minHeight: 26, padding: '0 8px', fontSize: 11.5 }}
              onClick={async () => {
                await addKeyframeForActor(activeActorId, currentTimeSec);
                showToast(
                  isKm
                    ? `បានដាក់ Keyframe នៅ ${currentTimeSec.toFixed(1)}s`
                    : `Added Keyframe at ${currentTimeSec.toFixed(1)}s`
                );
              }}
            >
              <Diamond size={11} />
              <span>+ {currentTimeSec.toFixed(1)}s</span>
            </button>
          )}
        </div>

        <div className="chip-grid" style={{ marginBottom: 6 }}>
          {castCharacters.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`option-chip ${activeActorId === c.id ? 'active' : ''}`}
              style={{ padding: '4px 9px', fontSize: 11.5 }}
              onClick={() => setSelectedActorCharId(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="track-strip">
          {(activeActor?.keyframes ?? []).length === 0 ? (
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {isKm
                ? 'មិនទាន់មាន Keyframe — អូស Playhead រួចចុច + ដើម្បីកំណត់ចលនាតាមពេលវេលា'
                : 'No keyframes yet — scrub time and tap + to animate position & pose'}
            </span>
          ) : (
            activeActor!.keyframes.map((kf) => (
              <div key={kf.id} className="track-block kf-pill">
                <button
                  type="button"
                  onClick={() => setCurrentTime(kf.timeSec)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <Diamond size={11} color="var(--accent-coral)" />
                  <span>
                    {kf.timeSec}s · {kf.action}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    activeActorId && void deleteKeyframeForActor(activeActorId, kf.id)
                  }
                  aria-label="Delete keyframe"
                  style={{ marginLeft: 6, color: 'var(--accent-danger)' }}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Track 3: Audio & Music */}
      <div className="timeline-track">
        <span className="track-label">
          <Volume2 size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm
            ? `៣. សំឡេង (${sceneAudioClips.length}) · ភ្លេង៖ ${scene.bgmTrack}`
            : `3. Audio (${sceneAudioClips.length}) · BGM: ${scene.bgmTrack}`}
        </span>
        {sceneAudioClips.length > 0 && (
          <div className="track-strip" style={{ marginTop: 4 }}>
            {sceneAudioClips.map((clip) => (
              <span key={clip.id} className="track-block audio-pill">
                🎙️ {clip.label} ({clip.startTimeSec.toFixed(1)}s–
                {(clip.startTimeSec + clip.durationSec).toFixed(1)}s)
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
