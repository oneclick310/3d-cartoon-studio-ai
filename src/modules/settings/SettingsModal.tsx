import { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useMediaAssetStore } from '../../store/useMediaAssetStore';
import { DEFAULT_CARTOON_STYLE } from '../../engine/prompts/promptEngine';
import {
  getEnvGeminiKey,
  getIntegrationStatuses,
  resolveStoryAdapter,
} from '../../services/ai/providerAdapter';
import { localStudioRepository } from '../../storage/repository';
import { triggerBlobDownload } from '../../engine/export/videoExporter';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import type { AiProviderId, AspectRatio, VideoResolution } from '../../types/project';

export function SettingsModal() {
  const { settings, isSettingsOpen, closeSettings, updateSettings, resetSettings } =
    useSettingsStore();
  const {
    projects,
    language,
    setLanguage,
    loadProjects,
    loadSampleProject,
    showToast,
  } = useProjectStore();
  const { loadCharacters } = useCharacterStore();
  const { loadMediaAssets } = useMediaAssetStore();

  const [tab, setTab] = useState<'general' | 'providers' | 'export' | 'data'>('general');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (!isSettingsOpen) return null;

  const isKm = language === 'km';
  const integrations = getIntegrationStatuses(settings);
  const envGeminiConfigured = Boolean(getEnvGeminiKey());

  const handleTestProvider = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const adapter = resolveStoryAdapter(settings);
      const res = adapter.testConnection
        ? await adapter.testConnection()
        : { ok: true, message: 'Demo Mode ready.' };
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  const handleExportAllProjects = () => {
    const payload = {
      format: '3d-cartoon-studio-all-projects',
      exportedAt: Date.now(),
      projectCount: projects.length,
      projects,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `3d-cartoon-studio-backup-${new Date().toISOString().slice(0, 10)}.json`);
    showToast(
      isKm
        ? `បានទាញយកគម្រោងទាំង ${projects.length} រួចរាល់!`
        : `Exported all ${projects.length} projects!`
    );
  };

  const executeClearAllData = async () => {
    await localStudioRepository.clearAll();
    localStorage.removeItem('3dcs-starter-chars-v2');
    localStorage.removeItem('3dcs-sample-parrot-seeded-v2');
    await loadCharacters();
    await loadProjects();
    await loadMediaAssets();
    setConfirmClearOpen(false);
    showToast(isKm ? 'បានសម្អាតទិន្នន័យ និងផ្ទុកគំរូដើមឡើងវិញ' : 'Local data cleared & sample restored');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="modal-sheet" style={{ maxWidth: 640 }}>
        <div className="panel-handle" aria-hidden="true" />
        <div className="modal-header">
          <div>
            <h2 id="settings-modal-title" className="modal-title">
              {isKm ? 'ការកំណត់ស្ទូឌីយោ & AI Providers' : 'Studio Settings & AI Providers'}
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {isKm
                ? 'គ្មាន API Key លាក់កំបាំង • រក្សាទុកក្នុង Browser របស់អ្នកផ្ទាល់'
                : 'No hardcoded secrets • Saved safely in your browser storage'}
            </p>
          </div>
          <button
            id="close-settings-btn"
            type="button"
            className="btn btn-soft btn-icon"
            onClick={closeSettings}
            aria-label="Close settings"
          >
            <X size={20} />
          </button>
        </div>

        <div className="pill-tabs" role="tablist">
          <button
            type="button"
            className={`pill-tab ${tab === 'general' ? 'active' : ''}`}
            onClick={() => setTab('general')}
          >
            {isKm ? 'ទូទៅ & ស្ទីល' : 'General & Style'}
          </button>
          <button
            type="button"
            className={`pill-tab ${tab === 'providers' ? 'active' : ''}`}
            onClick={() => setTab('providers')}
          >
            <Cpu size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {isKm ? 'AI Providers' : 'AI Providers'}
          </button>
          <button
            type="button"
            className={`pill-tab ${tab === 'export' ? 'active' : ''}`}
            onClick={() => setTab('export')}
          >
            {isKm ? 'ការនាំចេញ' : 'Export'}
          </button>
          <button
            type="button"
            className={`pill-tab ${tab === 'data' ? 'active' : ''}`}
            onClick={() => setTab('data')}
          >
            <Database size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            {isKm ? 'ទិន្នន័យ' : 'Data'}
          </button>
        </div>

        {tab === 'general' && (
          <div className="creator-controls">
            <div className="field-group">
              <span className="field-label">{isKm ? 'ភាសាកម្មវិធី (Language)' : 'Interface Language'}</span>
              <div className="segmented-control segmented-2">
                <button
                  type="button"
                  className={`segment-option ${language === 'km' ? 'active' : ''}`}
                  onClick={() => {
                    setLanguage('km');
                    updateSettings({ language: 'km' });
                  }}
                >
                  <span>ភាសាខ្មែរ (Khmer)</span>
                  <small>ណែនាំសម្រាប់អ្នកប្រើកម្ពុជា</small>
                </button>
                <button
                  type="button"
                  className={`segment-option ${language === 'en' ? 'active' : ''}`}
                  onClick={() => {
                    setLanguage('en');
                    updateSettings({ language: 'en' });
                  }}
                >
                  <span>English</span>
                  <small>International UI</small>
                </button>
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">
                {isKm ? 'ខ្នាតអេក្រង់លំនាំដើម (Default Aspect Ratio)' : 'Default Aspect Ratio'}
              </span>
              <div className="segmented-control segmented-3">
                {(['16:9', '9:16', '1:1'] as AspectRatio[]).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    className={`segment-option ${settings.defaultAspectRatio === ar ? 'active' : ''}`}
                    onClick={() => updateSettings({ defaultAspectRatio: ar })}
                  >
                    <span>{ar}</span>
                    <small>
                      {ar === '16:9' ? 'Landscape' : ar === '9:16' ? 'Vertical' : 'Square'}
                    </small>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">
                {isKm ? 'ប្រវែងវីដេអូលំនាំដើម (Default Duration)' : 'Default Video Duration'}:{' '}
                <strong>{settings.defaultVideoDuration} {isKm ? 'នាទី' : 'min'}</strong>
              </span>
              <div className="chip-grid">
                {[5, 6, 7, 8, 9, 10].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`option-chip ${settings.defaultVideoDuration === m ? 'active' : ''}`}
                    onClick={() => updateSettings({ defaultVideoDuration: m })}
                  >
                    {m} {isKm ? 'នាទី' : 'min'}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="field-label">
                  {isKm ? 'រចនាបថគំនូរជីវចល 3D លំនាំដើម' : 'Default 3D Cartoon Visual Style'}
                </span>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={() => updateSettings({ defaultCartoonStyle: DEFAULT_CARTOON_STYLE })}
                >
                  <RotateCcw size={12} />
                  <span>{isKm ? 'ស្ដារដើម' : 'Reset'}</span>
                </button>
              </div>
              <textarea
                className="field-textarea"
                style={{ minHeight: 74, fontSize: 12.5 }}
                value={settings.defaultCartoonStyle}
                onChange={(e) => updateSettings({ defaultCartoonStyle: e.target.value })}
              />
            </div>
          </div>
        )}

        {tab === 'providers' && (
          <div className="creator-controls">
            {/* Honest Integration Status Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="control-label">
                {isKm ? 'ស្ថានភាពការភ្ជាប់សេវា AI (Integration Status)' : 'Live Integration Status'}
              </span>
              {integrations.map((item) => (
                <div key={item.id} className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div className="section-header">
                    <strong style={{ fontSize: 13 }}>
                      {isKm ? item.nameKm : item.nameEn}
                    </strong>
                    <span
                      className={`badge ${
                        item.status === 'connected'
                          ? 'badge-leaf'
                          : item.status === 'demo'
                            ? 'badge-amber'
                            : 'badge-neutral'
                      }`}
                    >
                      {item.status === 'connected'
                        ? isKm
                          ? 'បានភ្ជាប់'
                          : 'Connected'
                        : item.status === 'demo'
                          ? isKm
                            ? 'Demo Mode'
                            : 'Demo Mode'
                          : isKm
                            ? 'មិនទាន់ភ្ជាប់ (Prompt Workflow)'
                            : 'Unavailable (Prompt Workflow)'}
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    <strong>{item.providerLabel}:</strong> {isKm ? item.detailKm : item.detailEn}
                  </div>
                </div>
              ))}
            </div>

            {/* Select Story AI Provider Adapter */}
            <div className="field-group">
              <span className="field-label">
                {isKm ? 'ជ្រើសរើសម៉ាស៊ីនសរសេរសាច់រឿង (Story AI Adapter)' : 'Active Story AI Adapter'}
              </span>
              <div className="segmented-control segmented-3">
                {(
                  [
                    { id: 'demo', label: 'Demo Mode', sub: isKm ? 'ឥតគិតថ្លៃ 100%' : 'Free Offline' },
                    { id: 'gemini', label: 'Gemini API', sub: isKm ? 'Free Tier Key' : 'API Key / Env' },
                    { id: 'openai-compatible', label: 'Custom API', sub: 'OpenAI-compat' },
                  ] as { id: AiProviderId; label: string; sub: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`segment-option ${settings.aiProvider === opt.id ? 'active' : ''}`}
                    onClick={() => updateSettings({ aiProvider: opt.id })}
                  >
                    <span>{opt.label}</span>
                    <small>{opt.sub}</small>
                  </button>
                ))}
              </div>
            </div>

            {settings.aiProvider === 'gemini' && (
              <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {envGeminiConfigured
                    ? isKm
                      ? 'បានរកឃើញ VITE_GEMINI_API_KEY ពី Environment Variable រួចហើយ!'
                      : 'Detected VITE_GEMINI_API_KEY from environment variables!'
                    : isKm
                      ? 'ដាក់ Gemini API Key (ពី Google AI Studio ឬកំណត់ VITE_GEMINI_API_KEY)។ Key រក្សាទុកតែលើឧបករណ៍អ្នកប៉ុណ្ណោះ។'
                      : 'Enter your own Gemini API key (or set VITE_GEMINI_API_KEY in .env). Stored locally in your browser only.'}
                </div>
                <input
                  type="password"
                  className="field-input"
                  style={{ minHeight: 40, fontSize: 13 }}
                  placeholder="AIza... (optional if VITE_GEMINI_API_KEY is set)"
                  value={settings.geminiApiKey}
                  onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                />
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 38, fontSize: 13 }}
                  placeholder="Model (e.g. gemini-2.5-flash)"
                  value={settings.geminiModel}
                  onChange={(e) => updateSettings({ geminiModel: e.target.value })}
                />
              </div>
            )}

            {settings.aiProvider === 'openai-compatible' && (
              <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  type="url"
                  className="field-input"
                  style={{ minHeight: 38, fontSize: 13 }}
                  placeholder="Base URL (e.g. https://api.groq.com/openai/v1)"
                  value={settings.customApiBaseUrl}
                  onChange={(e) => updateSettings({ customApiBaseUrl: e.target.value })}
                />
                <input
                  type="password"
                  className="field-input"
                  style={{ minHeight: 38, fontSize: 13 }}
                  placeholder="API Key"
                  value={settings.customApiKey}
                  onChange={(e) => updateSettings({ customApiKey: e.target.value })}
                />
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 38, fontSize: 13 }}
                  placeholder="Model name (e.g. llama-3.3-70b-versatile)"
                  value={settings.customApiModel}
                  onChange={(e) => updateSettings({ customApiModel: e.target.value })}
                />
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={testing}
                onClick={() => void handleTestProvider()}
              >
                <RefreshCw size={14} />
                <span>
                  {testing
                    ? isKm
                      ? 'កំពុងសាកល្បង...'
                      : 'Testing...'
                    : isKm
                      ? 'សាកល្បងការភ្ជាប់'
                      : 'Test Connection'}
                </span>
              </button>
              {testResult && (
                <span
                  className={`badge ${testResult.ok ? 'badge-leaf' : 'badge-coral'}`}
                  style={{ fontSize: 12 }}
                >
                  {testResult.ok && <CheckCircle2 size={12} />}
                  {testResult.message}
                </span>
              )}
            </div>
          </div>
        )}

        {tab === 'export' && (
          <div className="creator-controls">
            <div className="field-group">
              <span className="field-label">
                {isKm ? 'គុណភាពវីដេអូលំនាំដើម' : 'Default Resolution'}
              </span>
              <div className="segmented-control segmented-2">
                {(['720p', '1080p'] as VideoResolution[]).map((res) => (
                  <button
                    key={res}
                    type="button"
                    className={`segment-option ${settings.defaultResolution === res ? 'active' : ''}`}
                    onClick={() => updateSettings({ defaultResolution: res })}
                  >
                    <span>{res}</span>
                    <small>{res === '720p' ? 'Fast & iPhone-safe' : 'Full HD'}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="chip-grid">
              <button
                type="button"
                className={`option-chip ${settings.exportIncludeNegativePrompts ? 'active' : ''}`}
                onClick={() =>
                  updateSettings({
                    exportIncludeNegativePrompts: !settings.exportIncludeNegativePrompts,
                  })
                }
              >
                {isKm ? '✓ រួមបញ្ចូល Negative Prompts ពេល Export' : '✓ Include Negative Prompts in TXT Export'}
              </button>
              <button
                type="button"
                className={`option-chip ${settings.exportIncludeSubtitles ? 'active' : ''}`}
                onClick={() =>
                  updateSettings({
                    exportIncludeSubtitles: !settings.exportIncludeSubtitles,
                  })
                }
              >
                {isKm ? '✓ បើក Subtitles លំនាំដើម' : '✓ Enable Subtitles by Default'}
              </button>
            </div>
          </div>
        )}

        {tab === 'data' && (
          <div className="creator-controls">
            <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>
                {isKm
                  ? `ការផ្ទុកក្នុងម៉ាស៊ីន (IndexedDB · ${projects.length} គម្រោង)`
                  : `Local IndexedDB Storage (${projects.length} projects)`}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {isKm
                  ? 'ទិន្នន័យត្រូវបានរចនាដោយប្រើ Repository Pattern ដើម្បីងាយស្រួលភ្ជាប់ Cloud Storage នៅពេលក្រោយ។'
                  : 'Built on a modular Storage Repository so cloud sync can be plugged in seamlessly later.'}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    await loadSampleProject(false);
                    showToast(
                      isKm
                        ? 'បានផ្ទុកគម្រោងគំរូ "The Brave Green Parrot" ឡើងវិញ!'
                        : 'Restored sample project "The Brave Green Parrot"!'
                    );
                  }}
                >
                  <Sparkles size={14} />
                  <span>{isKm ? 'ផ្ទុកគំរូ The Brave Green Parrot' : 'Load Sample Parrot Project'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleExportAllProjects}
                >
                  <Download size={14} />
                  <span>{isKm ? 'Backup គម្រោងទាំងអស់' : 'Export All Projects JSON'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    resetSettings();
                    showToast(isKm ? 'បានកំណត់ Settings ឡើងវិញ' : 'Settings reset to defaults');
                  }}
                >
                  <RotateCcw size={14} />
                  <span>{isKm ? 'ស្ដារ Settings ដើម' : 'Reset Settings'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => setConfirmClearOpen(true)}
                >
                  <Trash2 size={14} />
                  <span>{isKm ? 'លុបទិន្នន័យទាំងអស់' : 'Clear All Local Data'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={closeSettings}>
            {isKm ? 'រួចរាល់' : 'Done'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title={isKm ? 'បញ្ជាក់ការលុបទិន្នន័យទាំងអស់' : 'Confirm Clear Local Data'}
        message={
          isKm
            ? 'តើអ្នកពិតជាចង់លុបគម្រោង តួអង្គ សំឡេង និងឯកសារទាំងអស់ក្នុងម៉ាស៊ីនមែនទេ?'
            : 'Permanently delete all local projects, characters, audio, and uploaded media?'
        }
        confirmLabel={isKm ? 'លុបទាំងអស់' : 'Clear All'}
        cancelLabel={isKm ? 'បោះបង់' : 'Cancel'}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => void executeClearAllData()}
      />
    </div>
  );
}
