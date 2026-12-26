import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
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

function formatTotalRuntime(totalSec: number, isKm: boolean): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return isKm ? `${h} ម៉ោង ${m} នាទី` : `${h}h ${m}m`;
  }
  return `${m}m ${s}s`;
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
  const isLongMovie = totalMovieSec > 900; // > 15 minutes

  // Auto-split long movies (15m – 3h) into safe ~10-minute chapters for iPhone Safari RAM
  const chapters = useMemo(() => {
    const result: { index: number; startIdx: number; endIdx: number; durationSec: number }[] = [];
    let currentStart = 0;
    let accum = 0;

    for (let i = 0; i < project.scenes.length; i++) {
      const dur = project.scenes[i].durationSec;
      if (accum > 0 && accum + dur > 600) {
        result.push({
          index: result.length + 1,
          startIdx: currentStart,
          endIdx: i - 1,
          durationSec: accum,
        });
        currentStart = i;
        accum = dur;
      } else {
        accum += dur;
      }
    }
    if (project.scenes.length > 0 && accum > 0) {
      result.push({
        index: result.length + 1,
        startIdx: currentStart,
        endIdx: project.scenes.length - 1,
        durationSec: accum,
      });
    }
    return result;
  }, [project.scenes]);

  const cancelExport = () => {
    cancelFlagRef.current = true;
    studioAudioEngine.stopAll();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  /**
   * Renders a single scene, a safe ~10-minute Chapter, or all scenes continuously
   * into an MP4/WebM file using MediaRecorder + Web Audio mixing.
   */
  const runExport = async (
    scenesToRender: SceneItem[],
    exportLabel: string,
    recordKeySuffix: string
  ) => {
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

    const totalDuration = scenesToRender.reduce((acc, s) => acc + s.durationSec, 0);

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

    const videoStream = compCanvas.captureStream(30);
    const audioDest = studioAudioEngine.createCaptureDestination();
    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const chunks: Blob[] = [];
    const recorder = codec.mimeType
      ? new MediaRecorder(combinedStream, {
          mimeType: codec.mimeType,
          videoBitsPerSecond: project.resolution === '1080p' ? 4_500_000 : 2_400_000,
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
      id: `${project.id}:${recordKeySuffix}-${Date.now()}`,
      projectId: project.id,
      sceneId: recordKeySuffix,
      label: exportLabel,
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
              ? `សរុប ${project.scenes.length} ឈុត (${formatTotalRuntime(totalMovieSec, true)})`
              : `${project.scenes.length} scenes (${formatTotalRuntime(totalMovieSec, false)})`}
          </p>
        </div>
      </div>

      {/* Honest iPhone RAM Safety Warning for >15 min (1–3 hour) movies */}
      {isLongMovie && (
        <div
          className="surface-inline-box"
          style={{
            background: 'var(--accent-amber-soft)',
            borderColor: 'rgba(230, 149, 22, 0.35)',
            fontSize: 12,
            color: '#7a4b00',
            display: 'flex',
            gap: 8,
            alignItems: 'flex-start',
          }}
        >
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {isKm
              ? `រឿងនេះវែង (${formatTotalRuntime(totalMovieSec, true)})! ដើម្បីកុំឱ្យ Safari លើ iPhone អស់ RAM សូមថតចេញតាម "ភាគ (១០ នាទី/ភាគ)" ខាងក្រោម រួចផ្គុំភាគទាំងអស់ដោយឥតគិតថ្លៃក្នុង Apple iMovie លើ iPhone។`
              : `Long movie (${formatTotalRuntime(totalMovieSec, false)})! To avoid iPhone Safari RAM limits, export in safe 10-min Chapters below and join them for free in iMovie on iPhone.`}
          </span>
        </div>
      )}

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              id="export-single-scene-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                void runExport([activeScene], activeScene.title, activeScene.id)
              }
            >
              <Film size={15} />
              <span>
                {isKm
                  ? `ថតឈុតនេះ (${activeScene.durationSec}s)`
                  : `Render Scene (${activeScene.durationSec}s)`}
              </span>
            </button>

            {!isLongMovie && (
              <button
                id="export-full-movie-btn"
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  void runExport(
                    project.scenes,
                    `${project.title} (${isKm ? 'រឿងពេញ' : 'Full Movie'})`,
                    'full-movie'
                  )
                }
              >
                <Layers size={15} />
                <span>
                  {isKm
                    ? `ថត & ផ្គុំរឿងទាំងអស់ (${project.scenes.length} ឈុត)`
                    : `Render & Combine All (${project.scenes.length} scenes)`}
                </span>
              </button>
            )}
          </div>

          {/* Safe 10-Min Chapter Export Buttons for Long Movies (15m – 3h) */}
          {chapters.length > 1 && (
            <div className="control-row">
              <span className="control-label">
                {isKm
                  ? `ថតតាមភាគសុវត្ថិភាពសម្រាប់ iPhone (${chapters.length} ភាគ · ~១០ នាទី/ភាគ)`
                  : `Safe iPhone Chapter Export (${chapters.length} parts · ~10m each)`}
              </span>
              <div className="track-strip">
                {chapters.map((ch) => (
                  <button
                    key={ch.index}
                    type="button"
                    className="option-chip"
                    onClick={() => {
                      const slice = project.scenes.slice(ch.startIdx, ch.endIdx + 1);
                      void runExport(
                        slice,
                        `${project.title} — ${isKm ? `ភាគ ${ch.index}` : `Part ${ch.index}`}`,
                        `chapter-${ch.index}`
                      );
                    }}
                  >
                    <Layers size={12} />
                    <span>
                      {isKm ? `ភាគ ${ch.index}` : `Part ${ch.index}`} (#{ch.startIdx + 1}–
                      {ch.endIdx + 1} · {Math.round(ch.durationSec / 60)}m)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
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
                    {rec.aspectRatio} · {rec.resolution} · {formatTotalRuntime(rec.durationSec, isKm)} ·{' '}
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
