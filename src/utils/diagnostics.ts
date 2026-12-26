export interface DeviceDiagnostics {
  webglSupported: boolean;
  webglVersion: string;
  indexedDbSupported: boolean;
  storageUsageMB: number | null;
  storageQuotaMB: number | null;
  storagePercent: number;
  mediaRecorderSupported: boolean;
  mp4Supported: boolean;
  webmSupported: boolean;
  webCodecsSupported: boolean;
  webAudioSupported: boolean;
  isStandalonePwa: boolean;
  isIOS: boolean;
}

export async function runDeviceDiagnostics(): Promise<DeviceDiagnostics> {
  // 1. WebGL Check
  let webglSupported = false;
  let webglVersion = 'None';
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    if (gl2) {
      webglSupported = true;
      webglVersion = 'WebGL 2.0';
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
    } else {
      const gl1 = canvas.getContext('webgl');
      if (gl1) {
        webglSupported = true;
        webglVersion = 'WebGL 1.0';
        gl1.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }
  } catch {
    webglSupported = false;
  }

  // 2. IndexedDB & Storage Quota Check
  const indexedDbSupported = typeof indexedDB !== 'undefined';
  let storageUsageMB: number | null = null;
  let storageQuotaMB: number | null = null;
  let storagePercent = 0;

  if (navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') {
        storageUsageMB = Number((est.usage / (1024 * 1024)).toFixed(2));
      }
      if (typeof est.quota === 'number' && est.quota > 0) {
        storageQuotaMB = Number((est.quota / (1024 * 1024)).toFixed(0));
        if (typeof est.usage === 'number') {
          storagePercent = Math.min(100, Math.max(1, (est.usage / est.quota) * 100));
        }
      }
    } catch {
      // Ignore estimate failures in private tabs
    }
  }

  // 3. MediaRecorder & Codecs Check
  const mediaRecorderSupported = typeof MediaRecorder !== 'undefined';
  let mp4Supported = false;
  let webmSupported = false;
  if (mediaRecorderSupported && typeof MediaRecorder.isTypeSupported === 'function') {
    mp4Supported =
      MediaRecorder.isTypeSupported('video/mp4') ||
      MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E');
    webmSupported =
      MediaRecorder.isTypeSupported('video/webm') ||
      MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ||
      MediaRecorder.isTypeSupported('video/webm;codecs=vp8');
  }

  const webCodecsSupported = typeof (window as unknown as Record<string, unknown>).VideoEncoder === 'function';
  const webAudioSupported =
    typeof AudioContext !== 'undefined' ||
    typeof (window as unknown as Record<string, unknown>).webkitAudioContext !== 'undefined';

  // 4. PWA & iOS Detection
  const nav = navigator as Navigator & { standalone?: boolean };
  const isStandalonePwa =
    window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  return {
    webglSupported,
    webglVersion,
    indexedDbSupported,
    storageUsageMB,
    storageQuotaMB,
    storagePercent,
    mediaRecorderSupported,
    mp4Supported,
    webmSupported,
    webCodecsSupported,
    webAudioSupported,
    isStandalonePwa,
    isIOS,
  };
}
