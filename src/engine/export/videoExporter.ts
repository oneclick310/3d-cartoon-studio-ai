import type { AspectRatio, VideoResolution } from '../../types/project';

export type ExportFormatPreference = 'auto' | 'mp4' | 'webm';

export interface VideoDimensions {
  width: number;
  height: number;
}

export function getExportDimensions(
  aspectRatio: AspectRatio,
  resolution: VideoResolution
): VideoDimensions {
  const shortSide = resolution === '1080p' ? 1080 : 720;
  if (aspectRatio === '16:9') {
    return { width: Math.round((shortSide * 16) / 9), height: shortSide };
  }
  if (aspectRatio === '9:16') {
    return { width: shortSide, height: Math.round((shortSide * 16) / 9) };
  }
  return { width: shortSide, height: shortSide };
}

export function pickSupportedVideoMimeType(
  pref: ExportFormatPreference
): { mimeType: string; ext: 'mp4' | 'webm' } | null {
  if (typeof MediaRecorder === 'undefined') return null;

  const mp4Candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ];
  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];

  const ordered =
    pref === 'mp4'
      ? [...mp4Candidates, ...webmCandidates]
      : pref === 'webm'
        ? [...webmCandidates, ...mp4Candidates]
        : [...mp4Candidates, ...webmCandidates];

  for (const mime of ordered) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return {
        mimeType: mime,
        ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm',
      };
    }
  }
  return { mimeType: '', ext: 'webm' };
}

/**
 * Draws the live WebGL canvas cleanly cropped (cover-fit) onto a target
 * 16:9, 9:16, or 1:1 export canvas, with optional cartoon subtitle bar.
 */
export function drawCompositedVideoFrame(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  targetW: number,
  targetH: number,
  subtitleText?: string
): void {
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;
  if (sw === 0 || sh === 0) return;

  const srcAspect = sw / sh;
  const dstAspect = targetW / targetH;

  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcAspect > dstAspect) {
    sWidth = sh * dstAspect;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / dstAspect;
    sy = (sh - sHeight) / 2;
  }

  ctx.drawImage(sourceCanvas, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);

  if (subtitleText && subtitleText.trim()) {
    const padX = Math.round(targetW * 0.06);
    const fontSize = Math.max(20, Math.round(targetH * 0.036));
    ctx.font = `600 ${fontSize}px "Kantumruy Pro", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxTextW = targetW - padX * 2;
    const text = subtitleText.trim();
    const boxH = Math.round(fontSize * 2.1);
    const boxY = targetH - boxH - Math.round(targetH * 0.045);

    ctx.fillStyle = 'rgba(20, 26, 38, 0.72)';
    ctx.beginPath();
    ctx.roundRect(padX, boxY, maxTextW, boxH, 14);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text.slice(0, 96), targetW / 2, boxY + boxH / 2, maxTextW - 24);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
