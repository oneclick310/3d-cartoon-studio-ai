import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, HardDrive, RefreshCw, Smartphone, Video, Cpu, AlertCircle } from 'lucide-react';
import { runDeviceDiagnostics, type DeviceDiagnostics } from '../../utils/diagnostics';
import type { TranslationSet } from '../../i18n/translations';

interface DeviceDiagnosticsCardProps {
  t: TranslationSet;
}

export function DeviceDiagnosticsCard({ t }: DeviceDiagnosticsCardProps) {
  const [diag, setDiag] = useState<DeviceDiagnostics | null>(null);
  const [checking, setChecking] = useState(false);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const result = await runDeviceDiagnostics();
      setDiag(result);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void runDeviceDiagnostics().then((result) => {
      if (active) setDiag(result);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!diag) return null;

  const videoLabel = diag.mp4Supported
    ? 'MP4 (H.264)'
    : diag.webmSupported
      ? 'WebM'
      : diag.mediaRecorderSupported
        ? t.supported
        : t.unsupported;

  return (
    <section className="surface-card diag-card" aria-label={t.diagnosticsTitle}>
      <div className="section-header">
        <h2 className="section-title" style={{ fontSize: '15.5px' }}>
          {t.diagnosticsTitle}
        </h2>
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => void refresh()}
          disabled={checking}
        >
          <RefreshCw size={14} />
          <span>{t.diagnosticsRefresh}</span>
        </button>
      </div>

      <div className="diag-grid">
        <div className="diag-item">
          <span className="diag-label">
            <Cpu size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {t.diagWebGL}
          </span>
          <span className="diag-value">
            {diag.webglSupported ? (
              <CheckCircle2 size={15} color="var(--accent-leaf)" />
            ) : (
              <AlertCircle size={15} color="var(--accent-danger)" />
            )}
            <span>{diag.webglSupported ? diag.webglVersion : t.unsupported}</span>
          </span>
        </div>

        <div className="diag-item">
          <span className="diag-label">
            <HardDrive size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {t.diagStorage}
          </span>
          <span className="diag-value">
            {diag.indexedDbSupported ? (
              <CheckCircle2 size={15} color="var(--accent-leaf)" />
            ) : (
              <AlertCircle size={15} color="var(--accent-danger)" />
            )}
            <span>
              {diag.storageUsageMB !== null && diag.storageQuotaMB !== null
                ? `${diag.storageUsageMB} / ${diag.storageQuotaMB} MB`
                : diag.indexedDbSupported
                  ? t.supported
                  : t.unsupported}
            </span>
          </span>
        </div>

        <div className="diag-item">
          <span className="diag-label">
            <Video size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {t.diagVideo}
          </span>
          <span className="diag-value">
            {diag.mediaRecorderSupported ? (
              <CheckCircle2 size={15} color="var(--accent-leaf)" />
            ) : (
              <AlertCircle size={15} color="var(--accent-amber)" />
            )}
            <span>{videoLabel}</span>
          </span>
        </div>

        <div className="diag-item">
          <span className="diag-label">
            <Smartphone size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {t.diagPwa}
          </span>
          <span className="diag-value">
            <CheckCircle2
              size={15}
              color={diag.isStandalonePwa ? 'var(--accent-leaf)' : 'var(--accent-sky)'}
            />
            <span>{diag.isStandalonePwa ? t.installed : t.browserTab}</span>
          </span>
        </div>
      </div>

      {diag.storageQuotaMB !== null && (
        <div className="storage-bar-track" aria-hidden="true">
          <div className="storage-bar-fill" style={{ width: `${diag.storagePercent}%` }} />
        </div>
      )}
    </section>
  );
}
