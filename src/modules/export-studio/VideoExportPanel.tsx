import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Film,
  Layers,
  Square,
  Subtitles,
  Trash2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { studioAudioEngine } from '../../engine/audio/AudioEngine';
import {
  drawCompositedVideoFrame,
  getExportDimensions,
  pickSupportedVideoMimeType,
  triggerBlobDownload,
  type ExportFormatPreference,
} from '../../engine/export/videoExporter';
import {
  deleteRenderedSceneById,
  getRenderedScenesForProject,
  saveRenderedScene,
} from '../../storage/db';
import type {
  CartoonProject,
  RenderedSceneRecord,
  SceneItem,
  StoredAudioClip,
} from '../../types/project';

interface VideoExportPanelProps {
  project: CartoonProject;
  activeScene: SceneItem;
  allAudioClips: StoredAudioClip[];
  webglCanvas: HTMLCanvasElement | null;
}

export function VideoExportPanel({
  project,
  activeScene,
  allAudioClips,
  webglCanvas,
}: VideoExportPanelProps) {
  const { language, selectScene, showToast } = useProjectStore();
  const { setCurrentTime, setPlaying, setExporting } = useTimelineStore();

  const isKm = language === 'km';
  const [formatPref, setFormatPref] = useState<ExportFormatPreference>('auto');
  const [burnSubtitles, setBurnSubtitles] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [renders, setRenders] = useState<RenderedSceneRecord[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewRecordId, setPreviewRecordId] = useState<string | null>(null);

  const cancelFlagRef = useRef(false);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const loadRenders = useCallback(async () => {
    try {
      const list = await getRenderedScenesForProject(project.id);
      setRenders(list);
    } catch {
      setRenders([]);
    }
  }, [project.id]);

  useEffect(() => {
    void loadRenders();
  }, [loadRenders]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const dims = getExportDimensions(project.aspectRatio, project.resolution);
  const detectedCodec = pickSupportedVideoMimeType(formatPref);
  const totalMovieSec = project.scenes.reduce((sum, s) => sum + s.durationSec, 0);

  const cancelExport = () => {
    cancelFlagRef.current = true;
    studioAudioEngine.stopAll();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  /**
   * Renders either the active scene OR sequences through ALL scenes continuously
   * into one combined MP4/WebM file using MediaRecorder + Web Audio mixing
   * (zero FFmpeg RAM crashes on iPhone!).
   */
  const runExport = async (mode: 'single' | 'full') => {
    if (!webglCanvas) {
      showToast(isKm ? 'ឆាក 3D កំពុងផ្ទុក សូមរង់ចាំបន្តិច' : '3D stage canvas is still loading');
      return;
    }
    const codec = pickSupportedVideoMimeType(formatPref);
    if (!codec) {
      showToast(
        isKm
          ? 'Browser នេះមិនគាំទ្រ MediaRecorder ទេ'
          : 'MediaRecorder is not available in this browser'
      );
      return;
    }

    const scenesToRender = mode === 'single' ? [activeScene] : project.scenes;
    const totalDuration = scenesToRender.reduce((acc, s) => acc + s.durationSec, 0);

    // Prepare offscreen compositing canvas at exact target aspect ratio & resolution
    const compCanvas = document.createElement('canvas');
    compCanvas.width = dims.width;
    compCanvas.height = dims.height;
    const compCtx = compCanvas.getContext('2d');
    if (!compCtx) return;

    cancelFlagRef.current = false;
    setIsRecording(true);
    setProgressPct(0);
    setExporting(true);
    setPlaying(false);

    // Build combined Video + Web Audio stream
    const videoStream = compCanvas.captureStream(30);
    const audioDest = studioAudioEngine.createCaptureDestination();
    const combinedTracks = [
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ];
    const combinedStream = new MediaStream(combinedTracks);

    const chunks: Blob[] = [];
    const recorder = codec.mimeType
      ? new MediaRecorder(combinedStream, {
          mimeType: codec.mimeType,
          videoBitsPerSecond: project.resolution === '1080p' ? 5_000_000 : 2_800_000,
        })
      : new MediaRecorder(combinedStream);

    recorderRef.current = recorder;
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const stoppedPromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: recorder.mimeType || codec.mimeType || 'video/webm' }));
      };
    });

    recorder.start(500);

    let elapsedGlobal = 0;

    try {
      for (let sIdx = 0; sIdx < scenesToRender.length; sIdx++) {
        if (cancelFlagRef.current) break;
        const sc = scenesToRender[sIdx];
        selectScene(sc.id);
        setCurrentTime(0);
        setStatusLabel(
          isKm
            ? `កំពុងថត ${sc.title} (${sIdx + 1}/${scenesToRender.length})...`
            : `Rendering ${sc.title} (${sIdx + 1}/${scenesToRender.length})...`
        );

        // Give React/Three.js 180ms to mount the switched scene cleanly
        await new Promise((r) => setTimeout(r, 180));

        const clipsForScene = allAudioClips.filter((c) => c.sceneId === sc.id);
        await studioAudioEngine.scheduleScenePlayback(
          clipsForScene,
          sc.bgmTrack,
          sc.bgmVolume,
          0,
          sc.durationSec,
          audioDest
        );

        const sceneStartPerf = performance.now();
        await new Promise<void>((resolve) => {
          const tick = () => {
            if (cancelFlagRef.current) {
              resolve();
              return;
            }
            const localSec = (performance.now() - sceneStartPerf) / 1000;
            setCurrentTime(Math.min(localSec, sc.durationSec));
            drawCompositedVideoFrame(
              compCtx,
              webglCanvas,
              dims.width,
              dims.height,
              burnSubtitles ? sc.notes : undefined
            );

            const globalNow = elapsedGlobal + Math.min(localSec, sc.durationSec);
            setProgressPct(Math.min(99, Math.round((globalNow / Math.max(1, totalDuration)) * 100)));

            if (localSec >= sc.durationSec) {
              resolve();
            } else {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
        });

        studioAudioEngine.stopAll();
        elapsedGlobal += sc.durationSec;
      }
    } finally {
      studioAudioEngine.stopAll();
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      videoStream.getTracks().forEach((tr) => tr.stop());
    }

    const finalBlob = await stoppedPromise;
    setExporting(false);
    setIsRecording(false);
    setStatusLabel('');
    setCurrentTime(0);

    if (cancelFlagRef.current || finalBlob.size === 0) {
      showToast(isKm ? 'បានបោះបង់ការថតវីដេអូ' : 'Video export cancelled');
      return;
    }

    setProgressPct(100);
    const record: RenderedSceneRecord = {
      id: `${project.id}:${mode === 'single' ? activeScene.id : 'full-movie'}-${Date.now()}`,
      projectId: project.id,
      sceneId: mode === 'single' ? activeScene.id : 'full',
      label:
        mode === 'single'
          ? activeScene.title
          : `${project.title} (${isKm ? 'រឿងពេញ' : 'Full Movie'})`,
      mimeType: finalBlob.type || codec.mimeType || 'video/webm',
      resolution: project.resolution,
      aspectRatio: project.aspectRatio,
      durationSec: totalDuration,
      sizeBytes: finalBlob.size,
      blob: finalBlob,
      createdAt: Date.now(),
    };

    await saveRenderedScene(record);
    await loadRenders();

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(finalBlob));
    setPreviewRecordId(record.id);

    showToast(
      isKm
        ? `ថតវីដេអូជោគជ័យ! (${(finalBlob.size / (1024 * 1024)).toFixed(2)} MB)`
        : `Video exported! (${(finalBlob.size / (1024 * 1024)).toFixed(2)} MB)`
    );
  };

  return (
    <div className="creator-panel">
      {/* Export Specs Summary */}
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>
            {isKm ? 'ស្ទូឌីយោនាំចេញវីដេអូ (MP4 / WebM)' : 'Video Export Studio'}
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {project.aspectRatio} · {dims.width}×{dims.height} ({project.resolution}) ·{' '}
            {detectedCodec ? detectedCodec.ext.toUpperCase() : 'N/A'} ·{' '}
            {isKm
              ? `សរុប ${project.scenes.length} ឈុត (${Math.floor(totalMovieSec / 60)}m ${totalMovieSec % 60}s)`
              : `${project.scenes.length} scenes (${Math.floor(totalMovieSec / 60)}m ${totalMovieSec % 60}s)`}
          </p>
        </div>
      </div>

      {/* Format & Subtitle Options */}
      <div className="chip-grid">
        {(
          [
            { id: 'auto', label: isKm ? 'ស្វ័យប្រវត្តិ (iPhone MP4)' : 'Auto (Best)' },
            { id: 'mp4', label: 'MP4 (H.264)' },
            { id: 'webm', label: 'WebM' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={isRecording}
            className={`option-chip ${formatPref === opt.id ? 'active' : ''}`}
            onClick={() => setFormatPref(opt.id)}
          >
            {opt.label}
          </button>
        ))}

        <button
          type="button"
          disabled={isRecording}
          className={`option-chip ${burnSubtitles ? 'active' : ''}`}
          onClick={() => setBurnSubtitles((v) => !v)}
        >
          <Subtitles size={13} />
          <span>{isKm ? 'អក្សររត់ (Subtitles)' : 'Subtitles'}</span>
        </button>
      </div>

      {/* Export Action Buttons or Live Progress */}
      {isRecording ? (
        <div className="surface-inline-box">
          <div className="section-header" style={{ marginBottom: 6 }}>
            <strong style={{ fontSize: 12.5 }}>{statusLabel}</strong>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent-coral)' }}>
              {progressPct}%
            </span>
          </div>
          <div className="storage-bar-track" style={{ marginBottom: 8 }}>
            <div
              className="storage-bar-fill"
              style={{ width: `${progressPct}%`, background: 'var(--accent-coral)' }}
            />
          </div>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={cancelExport}
          >
            <Square size={13} />
            <span>{isKm ? 'បញ្ឈប់ការថត' : 'Cancel Render'}</span>
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            id="export-single-scene-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => void runExport('single')}
          >
            <Film size={15} />
            <span>
              {isKm
                ? `ថតឈុតនេះ (${activeScene.durationSec}s)`
                : `Render Scene (${activeScene.durationSec}s)`}
            </span>
          </button>

          <button
            id="export-full-movie-btn"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void runExport('full')}
          >
            <Layers size={15} />
            <span>
              {isKm
                ? `ថត & ផ្គុំរឿងទាំងអស់ (${project.scenes.length} ឈុត)`
                : `Render & Combine All (${project.scenes.length} scenes)`}
            </span>
          </button>
        </div>
      )}

      {/* Inline Video Player for latest/selected render */}
      {previewUrl && (
        <div className="surface-inline-box">
          <video
            src={previewUrl}
            controls
            playsInline
            style={{
              width: '100%',
              maxHeight: 190,
              borderRadius: 10,
              background: '#111',
              display: 'block',
            }}
          />
        </div>
      )}

      {/* Saved Renders Library (IndexedDB) */}
      {renders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="control-label">
            {isKm ? `វីដេអូដែលបានថតទុក (${renders.length})` : `Saved Exports (${renders.length})`}
          </span>
          {renders.map((rec) => {
            const ext = rec.mimeType.includes('mp4') ? 'mp4' : 'webm';
            return (
              <div
                key={rec.id}
                className="surface-inline-box audio-clip-row"
                style={{
                  borderColor:
                    previewRecordId === rec.id ? 'var(--accent-coral)' : undefined,
                }}
              >
                <button
                  type="button"
                  style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                  onClick={() => {
                    if (previewUrl) URL.revokeObjectURL(previewUrl);
                    setPreviewUrl(URL.createObjectURL(rec.blob));
                    setPreviewRecordId(rec.id);
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{rec.label}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {rec.aspectRatio} · {rec.resolution} · {rec.durationSec}s ·{' '}
                    {(rec.sizeBytes / (1024 * 1024)).toFixed(2)} MB ({ext.toUpperCase()})
                  </div>
                </button>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: 32, padding: '0 10px' }}
                  onClick={() =>
                    triggerBlobDownload(rec.blob, `${rec.label.replace(/\s+/g, '-')}.${ext}`)
                  }
                >
                  <Download size={13} />
                  <span>{isKm ? 'ទាញយក' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-danger-soft btn-icon"
                  style={{ width: 32, height: 32 }}
                  onClick={async () => {
                    await deleteRenderedSceneById(rec.id);
                    if (previewRecordId === rec.id) {
                      setPreviewRecordId(null);
                      setPreviewUrl(null);
                    }
                    await loadRenders();
                  }}
                  aria-label="Delete render"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
