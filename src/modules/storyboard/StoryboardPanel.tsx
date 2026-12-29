import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Copy,
  ImagePlus,
  Lock,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import { getMediaObjectUrl, useMediaAssetStore } from '../../store/useMediaAssetStore';
import { getSceneCharacters } from '../../engine/prompts/promptEngine';
import type { CartoonProject, SceneItem } from '../../types/project';

interface StoryboardPanelProps {
  project: CartoonProject;
  activeScene: SceneItem;
  webglCanvas: HTMLCanvasElement | null;
}

export function StoryboardPanel({
  project,
  activeScene,
  webglCanvas,
}: StoryboardPanelProps) {
  const {
    language,
    selectScene,
    reorderSceneInActiveProject,
    updateSceneById,
    setActiveModule,
    showToast,
  } = useProjectStore();
  const { characters } = useCharacterStore();
  const { assets, uploadSceneMedia } = useMediaAssetStore();

  const isKm = language === 'km';
  const [sequencePreviewOpen, setSequencePreviewOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [uploadTargetSceneId, setUploadTargetSceneId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const imageUrlMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of assets) {
      if (a.projectId === project.id && a.kind === 'image' && !map[a.sceneId]) {
        map[a.sceneId] = getMediaObjectUrl(a);
      }
    }
    return map;
  }, [assets, project.id]);

  // Sequence preview auto-advance (4 seconds per card for quick review)
  useEffect(() => {
    if (!sequencePreviewOpen || !isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setPreviewIdx((prev) => {
        if (prev + 1 >= project.scenes.length) {
          setIsAutoPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [sequencePreviewOpen, isAutoPlaying, project.scenes.length]);

  const handleCapture3DToActiveScene = async () => {
    if (!webglCanvas) {
      showToast(isKm ? 'ឆាក 3D មិនទាន់រួចរាល់ទេ' : '3D stage canvas is not ready');
      return;
    }
    try {
      const dataUrl = webglCanvas.toDataURL('image/jpeg', 0.82);
      await updateSceneById(activeScene.id, { snapshotDataUrl: dataUrl });
      showToast(
        isKm
          ? `បានថតរូបឆាក 3D ដាក់ចូលឈុតទី ${activeScene.order}!`
          : `Captured 3D snapshot for Scene ${activeScene.order}!`
      );
    } catch {
      showToast(isKm ? 'មិនអាចថតរូបឆាក 3D បានទេ' : 'Could not capture snapshot');
    }
  };

  const handleImageFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTargetSceneId) return;
    try {
      await uploadSceneMedia({
        projectId: project.id,
        sceneId: uploadTargetSceneId,
        kind: 'image',
        file,
      });
      showToast(isKm ? 'បាន Upload រូបភាពចូល Storyboard!' : 'Storyboard image uploaded!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      showToast(
        msg === 'FILE_TOO_LARGE'
          ? isKm
            ? 'រូបភាពធំជាង 15MB'
            : 'Image exceeds 15MB limit'
          : isKm
            ? 'សូមជ្រើសឯកសាររូបភាព PNG/JPG/WebP'
            : 'Please select a valid image file'
      );
    }
  };

  const copyPrompt = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(isKm ? `បានចម្លង ${label}!` : `Copied ${label}!`);
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងបានទេ' : 'Clipboard blocked');
    }
  };

  const totalSec = project.scenes.reduce((s, sc) => s + sc.durationSec, 0);
  const currentPreviewScene = project.scenes[previewIdx] ?? project.scenes[0];

  return (
    <div className="creator-panel">
      {/* Header Row */}
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>
            {isKm
              ? `Storyboard ប្លង់រឿង (${project.scenes.length} ឈុត · ${Math.floor(totalSec / 60)}m ${totalSec % 60}s)`
              : `Visual Storyboard (${project.scenes.length} scenes · ${Math.floor(totalSec / 60)}m ${totalSec % 60}s)`}
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {isKm
              ? 'រៀបលំដាប់ឈុត, Upload រូបភាព ឬថត 3D Snapshot និង Preview រឿងទាំងមូល'
              : 'Reorder scenes, upload generated frames or capture 3D snapshots, and preview full sequence'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => void handleCapture3DToActiveScene()}
          >
            <Camera size={13} />
            <span>
              {isKm ? `ថត 3D → ឈុត #${activeScene.order}` : `Snap 3D → #${activeScene.order}`}
            </span>
          </button>

          <button
            id="storyboard-preview-sequence-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setPreviewIdx(0);
              setSequencePreviewOpen((v) => !v);
              setIsAutoPlaying(true);
            }}
          >
            {sequencePreviewOpen ? <Square size={13} /> : <Play size={13} />}
            <span>
              {sequencePreviewOpen
                ? isKm
                  ? 'បិទ Preview'
                  : 'Close Preview'
                : isKm
                  ? 'Preview លំដាប់រឿងពេញ'
                  : 'Preview Sequence'}
            </span>
          </button>
        </div>
      </div>

      {/* Hidden File Input for Per-Card Image Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => void handleImageFileSelected(e)}
      />

      {/* Full Story Sequence Preview Player */}
      {sequencePreviewOpen && currentPreviewScene && (
        <div
          className="surface-inline-box"
          style={{
            background: '#1c222e',
            color: '#fff',
            borderColor: 'var(--accent-coral)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div className="section-header">
            <span className="badge badge-coral">
              {isKm
                ? `ឈុត ${previewIdx + 1}/${project.scenes.length} · ${currentPreviewScene.durationSec}s`
                : `Scene ${previewIdx + 1}/${project.scenes.length} · ${currentPreviewScene.durationSec}s`}
            </span>
            <strong style={{ fontSize: 13 }}>{currentPreviewScene.title}</strong>
          </div>

          <div
            style={{
              width: '100%',
              minHeight: 150,
              maxHeight: 220,
              borderRadius: 10,
              overflow: 'hidden',
              background: 'linear-gradient(135deg, #273449, #1d2635)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {imageUrlMap[currentPreviewScene.id] || currentPreviewScene.snapshotDataUrl ? (
              <img
                src={imageUrlMap[currentPreviewScene.id] || currentPreviewScene.snapshotDataUrl}
                alt={currentPreviewScene.title}
                style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: 16 }}>
                <div style={{ fontSize: 12, opacity: 0.8 }}>{project.aspectRatio} Frame Placeholder</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>
                  {currentPreviewScene.location} · {currentPreviewScene.timeOfDay}
                </div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
                  {currentPreviewScene.characterActions}
                </div>
              </div>
            )}

            <div
              style={{
                position: 'absolute',
                left: 8,
                right: 8,
                bottom: 8,
                background: 'rgba(0,0,0,0.7)',
                padding: '6px 10px',
                borderRadius: 8,
                fontSize: 12.5,
                textAlign: 'center',
              }}
            >
              {currentPreviewScene.dialogue[0]
                ? `${currentPreviewScene.dialogue[0].characterName}: ${
                    isKm
                      ? currentPreviewScene.dialogue[0].textKm
                      : currentPreviewScene.dialogue[0].textEn
                  }`
                : currentPreviewScene.subtitleText || currentPreviewScene.notes}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
            >
              <SkipBack size={14} />
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsAutoPlaying((v) => !v)}
            >
              {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isAutoPlaying ? (isKm ? 'ផ្អាក' : 'Pause') : isKm ? 'ចាក់បន្ត' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setPreviewIdx((i) => Math.min(project.scenes.length - 1, i + 1))}
            >
              <SkipForward size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Storyboard Cards Grid */}
      <div className="storyboard-grid">
        {project.scenes.map((sc, idx) => {
          const isSelected = sc.id === activeScene.id;
          const scChars = getSceneCharacters(sc, characters, project.characterIds);
          const previewSrc = imageUrlMap[sc.id] || sc.snapshotDataUrl || null;

          return (
            <article
              key={sc.id}
              className={`storyboard-card ${isSelected ? 'selected' : ''}`}
            >
              <div className="section-header">
                <span className="badge badge-coral">
                  #{idx + 1} · {sc.durationSec}s
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ minHeight: 24, padding: '0 6px' }}
                    disabled={idx === 0}
                    onClick={() => void reorderSceneInActiveProject(sc.id, 'up')}
                    aria-label="Move earlier"
                  >
                    <ArrowLeft size={11} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ minHeight: 24, padding: '0 6px' }}
                    disabled={idx === project.scenes.length - 1}
                    onClick={() => void reorderSceneInActiveProject(sc.id, 'down')}
                    aria-label="Move later"
                  >
                    <ArrowRight size={11} />
                  </button>
                </div>
              </div>

              {/* Image Preview or Honest Placeholder */}
              <div
                className="storyboard-frame"
                onClick={() => selectScene(sc.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') selectScene(sc.id);
                }}
              >
                {previewSrc ? (
                  <img src={previewSrc} alt={sc.title} />
                ) : (
                  <div className="storyboard-placeholder">
                    <span className="badge badge-sky">{project.aspectRatio}</span>
                    <strong>{sc.location}</strong>
                    <small>
                      {sc.timeOfDay} · {sc.cameraShot}
                    </small>
                  </div>
                )}
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                {sc.title}
              </div>

              {/* Characters in Scene */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {scChars.map((c) => (
                  <span
                    key={`${sc.id}-${c.id}`}
                    className="badge badge-leaf"
                    style={{ fontSize: 10.5, padding: '2px 7px' }}
                  >
                    {c.profile?.isLocked && <Lock size={9} />}
                    {c.name}
                  </span>
                ))}
              </div>

              {/* Scene Description & Dialogue */}
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>
                {sc.characterActions || sc.background}
              </p>

              {(sc.dialogue[0] || sc.notes) && (
                <div
                  style={{
                    fontSize: 11.5,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 8,
                    padding: '6px 8px',
                  }}
                >
                  <strong>
                    {sc.dialogue[0]?.characterName || (isKm ? 'អត្ថបទ' : 'Dialogue')}:
                  </strong>{' '}
                  {sc.dialogue[0]
                    ? isKm
                      ? sc.dialogue[0].textKm
                      : sc.dialogue[0].textEn
                    : sc.notes}
                </div>
              )}

              {/* Card Actions: Upload Image, Copy Image Prompt, Copy Video Prompt, Edit */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11 }}
                  onClick={() => {
                    setUploadTargetSceneId(sc.id);
                    fileInputRef.current?.click();
                  }}
                >
                  <ImagePlus size={12} />
                  <span>{isKm ? 'Upload រូប' : 'Image'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11 }}
                  onClick={() =>
                    void copyPrompt(sc.imagePrompt || sc.title, 'Image Prompt')
                  }
                >
                  <Copy size={11} />
                  <span>Img Prompt</span>
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11 }}
                  onClick={() =>
                    void copyPrompt(sc.videoPrompt || sc.title, 'Video Prompt')
                  }
                >
                  <Copy size={11} />
                  <span>Vid Prompt</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11 }}
                  onClick={() => {
                    selectScene(sc.id);
                    setActiveModule('stage');
                  }}
                >
                  {isKm ? 'កែឈុត' : 'Edit'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
