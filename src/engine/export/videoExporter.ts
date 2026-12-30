import type {
  AspectRatio,
  RenderVisualMode,
  VideoResolution,
} from '../../types/project';

export type ExportFormatPreference = 'auto' | 'mp4' | 'webm';

export interface VideoDimensions {
  width: number;
  height: number;
}

export interface VideoFrameStyleOptions {
  renderStyle?: RenderVisualMode;
  progress01?: number;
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
 * Splits Khmer/English subtitle into readable chunks for active-word yellow highlighting.
 */
function tokenizeSubtitleWords(text: string): string[] {
  const trimmed = text.trim();
  const bySpaces = trimmed.split(/\s+/).filter(Boolean);
  if (bySpaces.length >= 2) return bySpaces;
  // Khmer text often has few spaces; split into ~8-char segments for smooth karaoke highlight
  const chunks: string[] = [];
  for (let i = 0; i < trimmed.length; i += 8) {
    chunks.push(trimmed.slice(i, i + 8));
  }
  return chunks.length > 0 ? chunks : [trimmed];
}

/**
 * Draws the live WebGL canvas cleanly cropped (cover-fit) onto a target
 * 16:9, 9:16, or 1:1 export canvas, with optional cartoon subtitle bar
 * or Khmer Toon 3D cinematic vignette + outlined yellow-highlight subtitles.
 */
export function drawCompositedVideoFrame(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  targetW: number,
  targetH: number,
  subtitleText?: string,
  options?: VideoFrameStyleOptions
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

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sourceCanvas, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);

  const isKhmerToon = options?.renderStyle === 'khmer-toon-3d';
  const progress01 = Math.max(0, Math.min(0.999, options?.progress01 ?? 0));

  // Subtle dark cinematic vignette + deterministic film grain for Khmer Toon 3D
  if (isKhmerToon) {
    const cx = targetW / 2;
    const cy = targetH / 2;
    const outerRadius = Math.hypot(cx, cy);
    const vignette = ctx.createRadialGradient(
      cx,
      cy,
      outerRadius * 0.42,
      cx,
      cy,
      outerRadius
    );
    vignette.addColorStop(0, 'rgba(6, 5, 12, 0)');
    vignette.addColorStop(0.78, 'rgba(8, 6, 15, 0.18)');
    vignette.addColorStop(1, 'rgba(5, 4, 10, 0.48)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, targetW, targetH);

    // Light deterministic subtle film grain specks
    const seed = Math.floor(progress01 * 240);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let i = 0; i < 36; i++) {
      const gx = ((i * 197 + seed * 53) % 1000) / 1000 * targetW;
      const gy = ((i * 313 + seed * 97) % 1000) / 1000 * targetH;
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  if (subtitleText && subtitleText.trim()) {
    const text = subtitleText.trim().slice(0, 110);

    if (isKhmerToon) {
      // Exact Khmer Toon 3D subtitle style: bold white text + thick black outline + bright yellow active word (no box)
      const fontSize = Math.max(30, Math.round(targetH * 0.052));
      ctx.save();
      ctx.font = `700 ${fontSize}px "Kantumruy Pro", "Plus Jakarta Sans", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, Math.round(fontSize * 0.24));
      ctx.strokeStyle = '#0B0910';

      const tokens = tokenizeSubtitleWords(text);
      const hasSpaces = text.includes(' ');
      const activeIdx = Math.min(
        tokens.length - 1,
        Math.floor(progress01 * tokens.length)
      );
      const joiner = hasSpaces ? ' ' : '';
      const maxWidth = targetW * 0.88;

      // Measure total width and scale down cleanly if long
      const tokenWidths = tokens.map((tok, i) =>
        ctx.measureText(tok + (i < tokens.length - 1 ? joiner : '')).width
      );
      const totalWidth = tokenWidths.reduce((a, b) => a + b, 0);
      const scale = totalWidth > maxWidth ? maxWidth / totalWidth : 1;
      const baseY = targetH - Math.round(targetH * 0.115);

      ctx.translate(targetW / 2, baseY);
      ctx.scale(scale, scale);
      ctx.textAlign = 'left';

      let curX = -totalWidth / 2;
      tokens.forEach((tok, idx) => {
        const piece = tok + (idx < tokens.length - 1 ? joiner : '');
        ctx.strokeText(piece, curX, 0);
        ctx.fillStyle = idx === activeIdx ? '#FFD43B' : '#FFFFFF';
        ctx.fillText(piece, curX, 0);
        curX += tokenWidths[idx];
      });
      ctx.restore();
    } else {
      const padX = Math.round(targetW * 0.06);
      const fontSize = Math.max(20, Math.round(targetH * 0.036));
      ctx.font = `600 ${fontSize}px "Kantumruy Pro", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const maxTextW = targetW - padX * 2;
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
