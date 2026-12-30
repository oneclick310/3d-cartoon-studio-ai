import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileCode2,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  Package,
  Printer,
  Square,
  Subtitles,
  Trash2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { useMediaAssetStore } from '../../store/useMediaAssetStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { studioAudioEngine } from '../../engine/audio/AudioEngine';
import {
  drawCompositedVideoFrame,
  getExportDimensions,
  pickSupportedVideoMimeType,
  triggerBlobDownload,
  type ExportFormatPreference,
} from '../../engine/export/videoExporter';
import {
  buildAllImagePromptsTxt,
  buildAllVideoPromptsTxt,
  buildPrintableStoryboardHtml,
  buildProjectSrt,
  buildStoryScriptTxt,
} from '../../engine/prompts/promptEngine';
import { exportProjectToJsonFile } from '../../storage/backup';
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

function safeFileSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\u1780-\u17ff]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || '3d-cartoon-project'
  );
}

export function VideoExportPanel({
  project,
  activeScene,
  allAudioClips,
  webglCanvas,
}: VideoExportPanelProps) {
  const { language, selectScene, showToast } = useProjectStore();
  const { characters } = useCharacterStore();
  const { setCurrentTime, setPlaying, setExporting } = useTimelineStore();
  const { assets, refreshRenderedCount } = useMediaAssetStore();
  const { settings } = useSettingsStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'center' | 'recorder'>('center');
  const [formatPref, setFormatPref] = useState<ExportFormatPreference>('auto');
  const [burnSubtitles, setBurnSubtitles] = useState(settings.exportIncludeSubtitles);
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
    let mounted = true;
    void getRenderedScenesForProject(project.id)
      .then((list) => {
        if (mounted) setRenders(list);
      })
      .catch(() => {
        if (mounted) setRenders([]);
      });
    return () => {
      mounted = false;
    };
  }, [project.id]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const projectChars = useMemo(
    () =>
      project.characterIds
        .map((id) => characters.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [project.characterIds, characters]
  );

  const projectUploadedAssets = useMemo(
    () => assets.filter((a) => a.projectId === project.id),
    [assets, project.id]
  );

  const dims = getExportDimensions(project.aspectRatio, project.resolution);
  const detectedCodec = pickSupportedVideoMimeType(formatPref);
  const totalMovieSec = project.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  const isLongMovie = totalMovieSec > 900;
  const slug = safeFileSlug(project.title);

  const downloadTextFile = (
    content: string,
    fileName: string,
    mime: string,
    successKm: string,
    successEn: string
  ) => {
    if (!content.trim()) {
      showToast(isKm ? 'មិនមានទិន្នន័យសម្រាប់នាំចេញទេ' : 'Nothing to export yet');
      return;
    }
    try {
      const blob = new Blob([content], { type: `${mime};charset=utf-8` });
      if (blob.size === 0) throw new Error('Empty blob');
      triggerBlobDownload(blob, fileName);
      showToast(isKm ? successKm : successEn);
    } catch {
      showToast(isKm ? 'បរាជ័យការបង្កើតឯកសារ' : 'Failed to create export file');
    }
  };

  const openPrintPdfWindow = (htmlDoc: string, labelKm: string, labelEn: string) => {
    const win = window.open('', '_blank', 'noopener,noreferrer');
    if (!win) {
      // Fallback: download HTML file directly if popup is blocked
      downloadTextFile(
        htmlDoc,
        `${slug}-printable.html`,
        'text/html',
        'Popup ត្រូវបានបិទ — បានទាញយកឯកសារ HTML ជំនួស (បើកហើយចុច Print → Save as PDF)',
        'Popup blocked — downloaded printable HTML instead (open and Print → Save as PDF)'
      );
      return;
    }
    win.document.open();
    win.document.write(htmlDoc);
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      win.print();
    }, 350);
    showToast(isKm ? labelKm : labelEn);
  };

  const handlePrintStoryboardPdf = async () => {
    // Convert uploaded image blobs into data URLs so printed storyboard embeds them reliably
    const sceneImageDataMap: Record<string, string> = {};
    for (const asset of projectUploadedAssets.filter((a) => a.kind === 'image')) {
      if (!sceneImageDataMap[asset.sceneId]) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => resolve('');
          reader.readAsDataURL(asset.blob);
        });
        if (dataUrl) sceneImageDataMap[asset.sceneId] = dataUrl;
      }
    }
    const html = buildPrintableStoryboardHtml(project, projectChars, sceneImageDataMap);
    openPrintPdfWindow(
      html,
      'បានបើកផ្ទាំង Storyboard PDF (ជ្រើស Save as PDF)',
      'Opened Storyboard print view (choose Save as PDF)'
    );
  };

  const handleDownloadStoryboardHtml = async () => {
    const sceneImageDataMap: Record<string, string> = {};
    for (const asset of projectUploadedAssets.filter((a) => a.kind === 'image')) {
      if (!sceneImageDataMap[asset.sceneId]) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => resolve('');
          reader.readAsDataURL(asset.blob);
        });
        if (dataUrl) sceneImageDataMap[asset.sceneId] = dataUrl;
      }
    }
    const html = buildPrintableStoryboardHtml(project, projectChars, sceneImageDataMap);
    downloadTextFile(
      html,
      `${slug}-storyboard.html`,
      'text/html',
      'បានទាញយក Storyboard (.html)!',
      'Downloaded Storyboard (.html)!'
    );
  };

  const handlePrintStoryScriptPdf = () => {
    const scriptText = buildStoryScriptTxt(project, projectChars);
    const escaped = scriptText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const html = `<!doctype html><html lang="km"><head><meta charset="UTF-8" /><title>${project.title} — Script</title>
<link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&display=swap" rel="stylesheet" />
<style>body{font-family:'Kantumruy Pro',sans-serif;padding:28px;color:#1c222e;line-height:1.65;}pre{white-space:pre-wrap;font-family:inherit;font-size:13.5px;}</style>
</head><body><pre>${escaped}</pre></body></html>`;
    openPrintPdfWindow(
      html,
      'បានបើកផ្ទាំង Script PDF (ជ្រើស Save as PDF)',
      'Opened Script print view (choose Save as PDF)'
    );
  };

  // Safe 10-min chapters for 3D Stage Recorder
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
          videoBitsPerSecond: project.resolution === '1080p' ? 10_000_000 : 6_000_000,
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
              burnSubtitles ? sc.subtitleText || sc.notes : undefined,
              {
                renderStyle: project.renderStyle ?? 'cute-3d',
                progress01: Math.min(1, localSec / Math.max(1, sc.durationSec)),
              }
            );

            const globalNow = elapsedGlobal + Math.min(localSec, sc.durationSec);
            setProgressPct(
              Math.min(99, Math.round((globalNow / Math.max(1, totalDuration)) * 100))
            );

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
    await refreshRenderedCount();

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(finalBlob));
    setPreviewRecordId(record.id);

    showToast(
      isKm
        ? `ថតវីដេអូ 3D ជោគជ័យ! (${(finalBlob.size / (1024 * 1024)).toFixed(2)} MB)`
        : `3D Stage video exported! (${(finalBlob.size / (1024 * 1024)).toFixed(2)} MB)`
    );
  };

  return (
    <div className="creator-panel">
      {/* Sub-Tabs */}
      <div className="pill-tabs" role="tablist">
        <button
          id="export-tab-center"
          type="button"
          className={`pill-tab ${subTab === 'center' ? 'active' : ''}`}
          onClick={() => setSubTab('center')}
        >
          <Package size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'Export Center (TXT, JSON, SRT, PDF)' : 'Export Center (Files & PDF)'}
        </button>
        <button
          id="export-tab-recorder"
          type="button"
          className={`pill-tab ${subTab === 'recorder' ? 'active' : ''}`}
          onClick={() => setSubTab('recorder')}
        >
          <Film size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'ថតឆាក 3D ជា MP4/WebM' : '3D Stage Video Recorder'}
        </button>
      </div>

      {subTab === 'center' ? (
        <div className="creator-controls">
          {/* Document & Prompt Export Grid */}
          <div className="export-grid">
            <button
              id="export-script-txt-btn"
              type="button"
              className="export-tile"
              onClick={() =>
                downloadTextFile(
                  buildStoryScriptTxt(project, projectChars),
                  `${slug}-story-script.txt`,
                  'text/plain',
                  'បានទាញយក Story Script (.txt)!',
                  'Downloaded Story Script (.txt)!'
                )
              }
            >
              <FileText size={18} color="var(--accent-coral)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Story Script (.TXT)' : 'Story Script (.TXT)'}</strong>
                <small>{isKm ? 'សាច់រឿង + តួអង្គ + ប៉ារ៉ូលខ្មែរ' : 'Full story, cast bible & dialogue'}</small>
              </div>
            </button>

            <button
              id="export-script-pdf-btn"
              type="button"
              className="export-tile"
              onClick={handlePrintStoryScriptPdf}
            >
              <Printer size={18} color="var(--accent-coral)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Story Script (PDF / Print)' : 'Story Script (PDF / Print)'}</strong>
                <small>{isKm ? 'គាំទ្រពុម្ពអក្សរខ្មែរ Kantumruy Pro' : 'Clean printable PDF with Khmer font'}</small>
              </div>
            </button>

            <button
              id="export-scenes-json-btn"
              type="button"
              className="export-tile"
              onClick={() =>
                downloadTextFile(
                  JSON.stringify(
                    {
                      projectTitle: project.title,
                      aspectRatio: project.aspectRatio,
                      visualStyle: project.visualStyle,
                      characters: projectChars.map((c) => ({
                        id: c.id,
                        name: c.name,
                        role: c.role,
                        profile: c.profile,
                      })),
                      scenes: project.scenes,
                    },
                    null,
                    2
                  ),
                  `${slug}-scenes.json`,
                  'application/json',
                  'បានទាញយក Scene List (.json)!',
                  'Downloaded Scene List (.json)!'
                )
              }
            >
              <FileCode2 size={18} color="var(--accent-sky)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Scene List (.JSON)' : 'Scene List (.JSON)'}</strong>
                <small>{isKm ? `ឈុតទាំង ${project.scenes.length} + Prompts` : `All ${project.scenes.length} structured scenes`}</small>
              </div>
            </button>

            <button
              id="export-image-prompts-btn"
              type="button"
              className="export-tile"
              onClick={() =>
                downloadTextFile(
                  buildAllImagePromptsTxt(
                    project,
                    characters,
                    settings.exportIncludeNegativePrompts
                  ),
                  `${slug}-image-prompts.txt`,
                  'text/plain',
                  'បានទាញយក Image Prompts (.txt)!',
                  'Downloaded Image Prompts (.txt)!'
                )
              }
            >
              <ImageIcon size={18} color="var(--accent-leaf)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Image Prompts (.TXT)' : 'Image Prompts (.TXT)'}</strong>
                <small>{isKm ? 'Prompt រូប 3D គ្រប់ឈុត (Consistent)' : 'All scene image prompts + negative'}</small>
              </div>
            </button>

            <button
              id="export-video-prompts-btn"
              type="button"
              className="export-tile"
              onClick={() =>
                downloadTextFile(
                  buildAllVideoPromptsTxt(
                    project,
                    characters,
                    settings.exportIncludeNegativePrompts
                  ),
                  `${slug}-video-prompts.txt`,
                  'text/plain',
                  'បានទាញយក Image-to-Video Prompts (.txt)!',
                  'Downloaded Image-to-Video Prompts (.txt)!'
                )
              }
            >
              <Film size={18} color="var(--accent-amber)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Video Prompts (.TXT)' : 'Video Prompts (.TXT)'}</strong>
                <small>{isKm ? 'Image-to-Video គ្រប់ឈុត' : 'All animation motion prompts'}</small>
              </div>
            </button>

            <button
              id="export-srt-btn"
              type="button"
              className="export-tile"
              onClick={() =>
                downloadTextFile(
                  buildProjectSrt(project, 'bilingual'),
                  `${slug}-subtitles.srt`,
                  'text/plain',
                  'បានទាញយកអក្សររត់ Subtitles (.srt)!',
                  'Downloaded Subtitles (.srt)!'
                )
              }
            >
              <Subtitles size={18} color="var(--accent-sky)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Subtitles (.SRT)' : 'Subtitles (.SRT)'}</strong>
                <small>{isKm ? 'ដាក់ផ្ទាល់ក្នុង CapCut / Premiere' : 'Ready for CapCut / iMovie / YouTube'}</small>
              </div>
            </button>

            <button
              id="export-storyboard-pdf-btn"
              type="button"
              className="export-tile"
              onClick={() => void handlePrintStoryboardPdf()}
            >
              <Printer size={18} color="var(--accent-leaf)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Storyboard (PDF / Print)' : 'Storyboard (PDF / Print)'}</strong>
                <small>{isKm ? 'ប្លង់រឿង + រូប + Prompts' : 'Visual storyboard sheet ready for PDF'}</small>
              </div>
            </button>

            <button
              id="export-storyboard-html-btn"
              type="button"
              className="export-tile"
              onClick={() => void handleDownloadStoryboardHtml()}
            >
              <Download size={18} color="var(--text-secondary)" />
              <div style={{ textAlign: 'left' }}>
                <strong>{isKm ? 'Storyboard (.HTML) & Backup' : 'Storyboard (.HTML)'}</strong>
                <small>{isKm ? 'ឯកសារបើកបាន Offline លើ iPhone' : 'Self-contained offline storyboard'}</small>
              </div>
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                exportProjectToJsonFile(project);
                showToast(isKm ? 'បានទាញយក Backup (.3dcs.json)!' : 'Downloaded backup (.3dcs.json)!');
              }}
            >
              <Download size={13} />
              <span>{isKm ? 'ទាញយក Backup គម្រោង (.3dcs.json)' : 'Download Full Project Backup (.3dcs.json)'}</span>
            </button>
          </div>

          {/* Uploaded Assets Download List */}
          <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong style={{ fontSize: 12.5 }}>
              {isKm
                ? `ឯកសារ Upload របស់អ្នក (${projectUploadedAssets.length})`
                : `Your Uploaded Production Assets (${projectUploadedAssets.length})`}
            </strong>
            {projectUploadedAssets.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {isKm
                  ? 'មិនទាន់មានឯកសារ Upload ទេ — អ្នកអាច Upload រូបភាព វីដេអូ ឬសំឡេងក្នុងផ្ទាំង "ផលិតកម្ម" រួចទាញយកវិញនៅទីនេះ។'
                  : 'No uploaded assets yet — upload images, video clips, or voice-overs in Production Workspace to download them here.'}
              </p>
            ) : (
              projectUploadedAssets.map((asset) => {
                const sc = project.scenes.find((s) => s.id === asset.sceneId);
                return (
                  <div key={asset.id} className="audio-clip-row" style={{ fontSize: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>{asset.fileName}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {asset.kind.toUpperCase()} · {sc ? `Scene #${sc.order}` : ''} ·{' '}
                        {(asset.sizeBytes / 1024).toFixed(0)} KB
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ minHeight: 28, padding: '0 9px', fontSize: 11.5 }}
                      onClick={() => {
                        triggerBlobDownload(asset.blob, asset.fileName);
                        showToast(isKm ? `បានទាញយក ${asset.fileName}` : `Downloaded ${asset.fileName}`);
                      }}
                    >
                      <Download size={12} />
                      <span>{isKm ? 'ទាញយក' : 'Download'}</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Honest 5–10 Minute External Video Editor Assembly Guide */}
          <div
            className="surface-inline-box"
            style={{
              background: 'var(--accent-sky-soft)',
              borderColor: 'rgba(37,137,245,0.22)',
              fontSize: 12,
              color: '#164f8a',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <strong>
              {isKm
                ? '🎬 វិធីផ្គុំជាវីដេអូ ៥–១០ នាទីដោយឥតគិតថ្លៃ (CapCut / Apple iMovie / DaVinci Resolve)'
                : '🎬 How to Assemble Your 5–10 Minute Final Video (CapCut / iMovie / DaVinci Resolve)'}
            </strong>
            <span>
              {isKm
                ? '១. ទាញយក Image Prompts (.txt) → បង្កើតរូប 3D ឈុតនីមួយៗ (ដោយរក្សាឈុតពណ៌តួអង្គដូចគ្នា)។'
                : '1. Export Image Prompts (.txt) → generate each scene’s 3D frame keeping character consistency.'}
            </span>
            <span>
              {isKm
                ? '២. ទាញយក Video Prompts (.txt) → បំប្លែងរូបភាពជាវីដេអូមានចលនា (Image-to-Video) ឬថតឆាក 3D ផ្ទាល់នៅផ្ទាំងទី ២។'
                : '2. Export Video Prompts (.txt) → animate frames in an Image-to-Video tool (or render 3D clips in tab 2).'}
            </span>
            <span>
              {isKm
                ? '៣. បើក CapCut ឬ iMovie (ឥតគិតថ្លៃលើ iPhone) → ដាក់វីដេអូតាមលំដាប់ឈុត ១→ចប់, បន្ថែមសំឡេងនិយាយខ្មែរ, នាំចូលអក្សររត់ .SRT និងភ្លេងផ្ទៃក្រោយ រួច Export 1080p MP4!'
                : '3. Open CapCut or iMovie (free on iPhone) → place clips in order, add Khmer voice-over, import .SRT subtitles & background music, and export your 5–10 min MP4!'}
            </span>
          </div>
        </div>
      ) : (
        /* Tab 2: Preserved Real 3D WebGL Stage MP4/WebM Recorder */
        <div className="creator-controls">
          <div className="section-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: 14.5, fontWeight: 700 }}>
                {isKm ? 'ថតឆាក 3D WebGL ផ្ទាល់ជា MP4 / WebM (ឥតគិតថ្លៃ)' : '3D Stage WebGL Video Capture (MP4 / WebM)'}
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {project.aspectRatio} · {dims.width}×{dims.height} ({project.resolution}) ·{' '}
                {detectedCodec ? detectedCodec.ext.toUpperCase() : 'N/A'} ·{' '}
                {project.scenes.length} {isKm ? 'ឈុត' : 'scenes'} (
                {formatTotalRuntime(totalMovieSec, isKm)})
              </p>
            </div>
          </div>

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
                  ? `រឿងនេះវែង (${formatTotalRuntime(totalMovieSec, true)}) — សូមថតចេញតាមភាគ (~១០ នាទី/ភាគ) ដើម្បីការពារ RAM លើ iPhone។`
                  : `Long runtime (${formatTotalRuntime(totalMovieSec, false)}) — export in safe 10-min chapters for iPhone Safari RAM.`}
              </span>
            </div>
          )}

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
                        ? `ថតឆាក 3D ទាំងអស់ (${project.scenes.length} ឈុត)`
                        : `Render All 3D Scenes (${project.scenes.length})`}
                    </span>
                  </button>
                )}
              </div>

              {chapters.length > 1 && (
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
                        {ch.endIdx + 1})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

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

          {renders.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="control-label">
                {isKm ? `វីដេអូ 3D ដែលបានថតទុក (${renders.length})` : `Saved 3D Renders (${renders.length})`}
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
                        {rec.aspectRatio} · {rec.resolution} ·{' '}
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
                        await refreshRenderedCount();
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
      )}
    </div>
  );
}
