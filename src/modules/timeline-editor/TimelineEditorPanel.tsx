import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Diamond,
  Download,
  FileAudio,
  Film,
  Image as ImageIcon,
  Info,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Subtitles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { getMediaObjectUrl, useMediaAssetStore } from '../../store/useMediaAssetStore';
import { triggerBlobDownload } from '../../engine/export/videoExporter';
import type { CharacterAsset } from '../../types/character';
import type {
  BgmTrackId,
  CartoonProject,
  SceneAudioClipMeta,
  SceneItem,
  SceneTransitionType,
  UploadedMediaKind,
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
    setActiveModule,
    showToast,
  } = useProjectStore();

  const { currentTimeSec, isPlaying, loop, setCurrentTime, toggleLoop, resetPlayhead } =
    useTimelineStore();

  const { assets, uploadSceneMedia, deleteMediaAsset } = useMediaAssetStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'workspace' | 'timeline'>('workspace');
  const [uploadKind, setUploadKind] = useState<UploadedMediaKind>('image');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalMovieSec = project.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const activeActorId = selectedActorCharId ?? castCharacters[0]?.id ?? null;
  const activeActor = scene.actors.find((a) => a.characterId === activeActorId);

  const projectAssets = useMemo(
    () => assets.filter((a) => a.projectId === project.id),
    [assets, project.id]
  );

  const sceneAssets = useMemo(
    () => projectAssets.filter((a) => a.sceneId === scene.id),
    [projectAssets, scene.id]
  );

  const sceneImageAsset = sceneAssets.find((a) => a.kind === 'image') ?? null;
  const sceneVideoAsset = sceneAssets.find((a) => a.kind === 'video') ?? null;
  const sceneVoiceAsset = sceneAssets.find((a) => a.kind === 'audio') ?? null;

  const previewUrls = {
    image: sceneImageAsset ? getMediaObjectUrl(sceneImageAsset) : null,
    video: sceneVideoAsset ? getMediaObjectUrl(sceneVideoAsset) : null,
    audio: sceneVoiceAsset ? getMediaObjectUrl(sceneVoiceAsset) : null,
  };

  // Calculate production progress across all scenes
  const readiness = useMemo(() => {
    const total = Math.max(1, project.scenes.length);
    let readyCount = 0;
    for (const sc of project.scenes) {
      const hasVisual =
        projectAssets.some((a) => a.sceneId === sc.id && (a.kind === 'image' || a.kind === 'video')) ||
        Boolean(sc.snapshotDataUrl);
      const hasScript = Boolean(sc.subtitleText || sc.notes || sc.dialogue.length > 0);
      if (hasVisual && hasScript) readyCount += 1;
    }
    return {
      readyCount,
      total: project.scenes.length,
      percent: Math.round((readyCount / total) * 100),
    };
  }, [project.scenes, projectAssets]);

  const triggerUpload = (kind: UploadedMediaKind) => {
    setUploadKind(kind);
    if (!fileInputRef.current) return;
    fileInputRef.current.accept =
      kind === 'image' ? 'image/*' : kind === 'video' ? 'video/*' : 'audio/*';
    fileInputRef.current.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await uploadSceneMedia({
        projectId: project.id,
        sceneId: scene.id,
        kind: uploadKind,
        file,
      });
      showToast(
        isKm
          ? `បាន Upload ឯកសារ "${file.name}" ចូលឈុតទី ${scene.order}!`
          : `Uploaded "${file.name}" to Scene ${scene.order}!`
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'FILE_TOO_LARGE') {
        showToast(isKm ? 'ឯកសារធំពេកលើសដែនកំណត់សុវត្ថិភាព' : 'File exceeds safe size limit');
      } else {
        showToast(isKm ? 'ប្រភេទឯកសារមិនត្រឹមត្រូវទេ' : 'Unsupported file type');
      }
    }
  };

  return (
    <div className="creator-panel">
      <div className="pill-tabs" role="tablist">
        <button
          id="prod-tab-workspace"
          type="button"
          className={`pill-tab ${subTab === 'workspace' ? 'active' : ''}`}
          onClick={() => setSubTab('workspace')}
        >
          <Film size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'Production Planner & Uploads' : 'Production Workspace'}
        </button>
        <button
          id="prod-tab-timeline"
          type="button"
          className={`pill-tab ${subTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setSubTab('timeline')}
        >
          <SlidersHorizontal size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? '3D Timeline & Keyframes' : '3D Timeline & Keyframes'}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={(e) => void handleFileChange(e)}
      />

      {subTab === 'workspace' ? (
        <div className="creator-controls">
          {/* Honest Production Planner Label */}
          <div
            className="surface-inline-box"
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
              background: 'var(--accent-amber-soft)',
              borderColor: 'rgba(230,149,22,0.35)',
              fontSize: 11.5,
              color: '#7a4b00',
            }}
          >
            <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {isKm
                ? 'Production Planner & Asset Workspace៖ Upload រូបភាព វីដេអូ និងសំឡេងដែលអ្នកបានបង្កើតតាមឈុតនីមួយៗ រួចនាំចេញឯកសារទាំងអស់ទៅផ្គុំជាវីដេអូ ៥–១០ នាទីក្នុង CapCut / iMovie (ឬប្រើផ្ទាំង "នាំចេញ" ដើម្បីថតឆាក 3D WebGL ផ្ទាល់)។'
                : 'Honest Production Planner: Organize and upload your generated images, video clips, voice-overs, and subtitles per scene, then export all assets for final assembly in CapCut / iMovie / DaVinci Resolve (or record the 3D WebGL stage in Export).'}
            </span>
          </div>

          {/* Production Progress */}
          <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="section-header">
              <strong style={{ fontSize: 12.5 }}>
                {isKm
                  ? `វឌ្ឍនភាពឈុតរួចរាល់៖ ${readiness.readyCount}/${readiness.total} ឈុត (${readiness.percent}%)`
                  : `Production Readiness: ${readiness.readyCount}/${readiness.total} scenes (${readiness.percent}%)`}
              </strong>
              <span className="badge badge-sky">
                {Math.floor(totalMovieSec / 60)}m {totalMovieSec % 60}s · {project.aspectRatio}
              </span>
            </div>
            <div className="storage-bar-track" style={{ height: 7 }}>
              <div className="storage-bar-fill" style={{ width: `${readiness.percent}%` }} />
            </div>
          </div>

          {/* Scene Strip Selector */}
          <div className="timeline-track">
            <span className="track-label">
              {isKm ? 'ជ្រើសឈុតដើម្បីគ្រប់គ្រង Assets' : 'Select Scene to Manage Assets'}
            </span>
            <div className="track-strip">
              {project.scenes.map((sc, idx) => {
                const count = projectAssets.filter((a) => a.sceneId === sc.id).length;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    className={`track-block ${sc.id === scene.id ? 'active' : ''}`}
                    onClick={() => selectScene(sc.id)}
                  >
                    #{idx + 1} · {sc.durationSec}s {count > 0 ? `(${count})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Scene Duration & Transition */}
          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">
                {isKm ? `រយៈពេលឈុត #${scene.order} (វិនាទី)` : `Scene #${scene.order} Duration (s)`}
              </span>
              <input
                type="number"
                min={5}
                max={120}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={scene.durationSec}
                onChange={(e) =>
                  void updateActiveScene({
                    durationSec: Math.min(120, Math.max(5, Number(e.target.value) || 20)),
                  })
                }
              />
            </label>

            <label className="control-row">
              <span className="control-label">
                {isKm ? 'ការផ្លាស់ប្តូរឈុត (Transition)' : 'Scene Transition'}
              </span>
              <select
                className="mini-select"
                value={scene.transition}
                onChange={(e) =>
                  void updateActiveScene({
                    transition: e.target.value as SceneTransitionType,
                  })
                }
              >
                <option value="cut">Cut</option>
                <option value="fade">Fade</option>
                <option value="dissolve">Dissolve</option>
                <option value="wipe">Wipe</option>
                <option value="zoom">Zoom</option>
              </select>
            </label>
          </div>

          {/* Real Uploaded Asset Slots (Image, Video, Voice-over, Subtitles, BGM) */}
          <div className="asset-slot-grid">
            {/* Image Asset Slot */}
            <div className="surface-inline-box asset-slot-card">
              <div className="section-header">
                <strong style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ImageIcon size={14} color="var(--accent-coral)" />
                  {isKm ? 'រូបភាពឈុត (Image)' : 'Image Asset'}
                </strong>
                <button
                  id="upload-scene-image-btn"
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={() => triggerUpload('image')}
                >
                  <Upload size={12} />
                  <span>{isKm ? 'Upload' : 'Upload'}</span>
                </button>
              </div>
              {sceneImageAsset && previewUrls.image ? (
                <>
                  <img
                    src={previewUrls.image}
                    alt={sceneImageAsset.fileName}
                    style={{ width: '100%', height: 105, objectFit: 'cover', borderRadius: 8 }}
                  />
                  <div className="section-header" style={{ fontSize: 11 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sceneImageAsset.fileName}
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() =>
                          triggerBlobDownload(sceneImageAsset.blob, sceneImageAsset.fileName)
                        }
                        aria-label="Download image"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() => void deleteMediaAsset(sceneImageAsset.id)}
                        aria-label="Remove image"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {isKm ? 'មិនទាន់មានរូបភាព Upload ទេ (PNG/JPG/WebP)' : 'No image uploaded yet (PNG/JPG/WebP)'}
                </p>
              )}
            </div>

            {/* Video Asset Slot */}
            <div className="surface-inline-box asset-slot-card">
              <div className="section-header">
                <strong style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Film size={14} color="var(--accent-sky)" />
                  {isKm ? 'វីដេអូឈុត (Video Clip)' : 'Video Asset'}
                </strong>
                <button
                  id="upload-scene-video-btn"
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={() => triggerUpload('video')}
                >
                  <Upload size={12} />
                  <span>{isKm ? 'Upload' : 'Upload'}</span>
                </button>
              </div>
              {sceneVideoAsset && previewUrls.video ? (
                <>
                  <video
                    src={previewUrls.video}
                    controls
                    playsInline
                    style={{ width: '100%', height: 105, borderRadius: 8, background: '#111' }}
                  />
                  <div className="section-header" style={{ fontSize: 11 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sceneVideoAsset.fileName}
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() =>
                          triggerBlobDownload(sceneVideoAsset.blob, sceneVideoAsset.fileName)
                        }
                        aria-label="Download video"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() => void deleteMediaAsset(sceneVideoAsset.id)}
                        aria-label="Remove video"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {isKm ? 'មិនទាន់មានវីដេអូ Upload ទេ (MP4/WebM/MOV)' : 'No video clip uploaded yet (MP4/WebM/MOV)'}
                </p>
              )}
            </div>

            {/* Voice-Over Asset Slot */}
            <div className="surface-inline-box asset-slot-card">
              <div className="section-header">
                <strong style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <FileAudio size={14} color="var(--accent-leaf)" />
                  {isKm ? 'សំឡេងនិយាយ (Voice-Over)' : 'Voice-Over Asset'}
                </strong>
                <button
                  id="upload-scene-audio-btn"
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={() => triggerUpload('audio')}
                >
                  <Upload size={12} />
                  <span>{isKm ? 'Upload' : 'Upload'}</span>
                </button>
              </div>
              {sceneVoiceAsset && previewUrls.audio ? (
                <>
                  <audio src={previewUrls.audio} controls style={{ width: '100%', height: 34 }} />
                  <div className="section-header" style={{ fontSize: 11 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sceneVoiceAsset.fileName}
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() =>
                          triggerBlobDownload(sceneVoiceAsset.blob, sceneVoiceAsset.fileName)
                        }
                        aria-label="Download audio"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-icon"
                        style={{ width: 26, height: 26 }}
                        onClick={() => void deleteMediaAsset(sceneVoiceAsset.id)}
                        aria-label="Remove audio"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {sceneAudioClips.length > 0
                    ? isKm
                      ? `មានសំឡេងថតផ្ទាល់ ${sceneAudioClips.length} ឈុតក្នុង Voice Studio!`
                      : `${sceneAudioClips.length} recorded voice clip(s) attached in Voice Studio!`
                    : isKm
                      ? 'Upload MP3/WAV ឬថតសំឡេងក្នុងផ្ទាំង "សំឡេងខ្មែរ"'
                      : 'Upload MP3/WAV or record live in Voice Studio'}
                </p>
              )}
            </div>

            {/* Subtitles & BGM Slot */}
            <div className="surface-inline-box asset-slot-card">
              <div className="section-header">
                <strong style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Subtitles size={14} color="var(--accent-amber)" />
                  {isKm ? 'អក្សររត់ & ភ្លេងផ្ទៃក្រោយ' : 'Subtitles & BGM'}
                </strong>
                <CheckCircle2
                  size={14}
                  color={scene.subtitleText || scene.notes ? 'var(--accent-leaf)' : 'var(--text-muted)'}
                />
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {scene.subtitleText || scene.notes || (isKm ? '(មិនទាន់មានអក្សររត់)' : '(No subtitle text yet)')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Music size={13} color="var(--text-muted)" />
                <select
                  className="mini-select"
                  style={{ flex: 1, minHeight: 30 }}
                  value={scene.bgmTrack}
                  onChange={(e) =>
                    void updateActiveScene({ bgmTrack: e.target.value as BgmTrackId })
                  }
                >
                  <option value="none">{isKm ? 'គ្មានភ្លេង (BGM Placeholder)' : 'No BGM (Placeholder)'}</option>
                  <option value="happy-day">☀️ Happy Day BGM</option>
                  <option value="gentle-lullaby">🌙 Gentle Lullaby BGM</option>
                  <option value="adventure">🚀 Adventure BGM</option>
                  <option value="playful-mystery">🔍 Playful Mystery BGM</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setActiveModule('export')}
            >
              <Download size={14} />
              <span>{isKm ? 'ទៅកាន់ Export Center' : 'Go to Export Center'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Preserved 3D Stage Timeline & Keyframe Editor */
        <div className="creator-controls">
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
                {isKm ? 'ប្រវែងឈុតនេះ៖' : 'Scene:'} <strong>{scene.durationSec}s</strong>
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
              </div>
              <span>
                {isKm ? 'សរុប៖' : 'Total:'}{' '}
                <strong>
                  {Math.floor(totalMovieSec / 60)}m {totalMovieSec % 60}s
                </strong>
              </span>
            </div>
          </div>

          <div className="timeline-track">
            <div className="section-header" style={{ marginBottom: 4 }}>
              <span className="track-label">{isKm ? 'Keyframes តួអង្គ 3D' : '3D Actor Keyframes'}</span>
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
                    ? 'មិនទាន់មាន Keyframe — អូស Playhead រួចចុច +'
                    : 'No keyframes yet — scrub time and tap +'}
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

          <div className="timeline-track">
            <span className="track-label">
              <Volume2 size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              {isKm
                ? `សំឡេង (${sceneAudioClips.length}) · ភ្លេង៖ ${scene.bgmTrack}`
                : `Audio (${sceneAudioClips.length}) · BGM: ${scene.bgmTrack}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
