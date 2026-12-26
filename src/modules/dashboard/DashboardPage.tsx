import { useRef, useState, type ChangeEvent } from 'react';
import {
  Clapperboard,
  Copy,
  Download,
  Film,
  FolderUp,
  Globe,
  Plus,
  Share,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { translations } from '../../i18n/translations';
import { exportProjectToJsonFile, parseProjectBackupFile } from '../../storage/backup';
import { CreateProjectModal } from './CreateProjectModal';
import { DeviceDiagnosticsCard } from './DeviceDiagnosticsCard';

function formatRelativeDate(timestamp: number, lang: 'km' | 'en'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'km' ? 'km-KH' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function DashboardPage() {
  const {
    projects,
    language,
    isLoading,
    createProject,
    duplicateProject,
    deleteProject,
    importProject,
    openProject,
    setLanguage,
    showToast,
  } = useProjectStore();

  const t = translations[language];
  const [showCreateModal, setShowCreateModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await parseProjectBackupFile(file);
      await importProject(imported);
      showToast(t.toastImported);
    } catch {
      showToast(t.toastImportError);
    }
  };

  return (
    <div className="app-root">
      {/* Top App Header */}
      <header className="top-bar">
        <div className="brand-lockup">
          <img
            src="/icons/icon-192.png"
            alt="3D Cartoon Studio AI"
            className="brand-icon"
          />
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">{t.appName}</div>
            <div className="brand-subtitle">{t.appSubtitle}</div>
          </div>
        </div>

        <div className="top-actions">
          <span className="badge badge-coral">{t.phaseBadge}</span>
          <button
            id="lang-toggle-btn"
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => setLanguage(language === 'km' ? 'en' : 'km')}
            aria-label="Switch Language"
          >
            <Globe size={15} />
            <span>{language === 'km' ? 'EN' : 'ខ្មែរ'}</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Dashboard */}
      <main className="dashboard-main">
        {/* Hero Panel */}
        <section className="hero-panel">
          <div className="hero-eyebrow">
            <Sparkles size={15} />
            <span>{t.heroEyebrow}</span>
          </div>
          <h1 className="hero-heading">{t.heroTitle}</h1>
          <p className="hero-desc">{t.heroDesc}</p>

          <div className="hero-actions">
            <button
              id="create-project-btn"
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={18} />
              <span>{t.newProject}</span>
            </button>

            <button
              id="import-backup-btn"
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <FolderUp size={17} />
              <span>{t.importBackup}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.3dcs.json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => void handleImportFile(e)}
            />
          </div>
        </section>

        {/* iPhone PWA Install Guidance */}
        {!isStandalone ? (
          <aside className="pwa-strip">
            <div className="pwa-strip-content">
              <Share size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>{t.pwaGuideTitle}</strong>
                <span>{t.pwaGuideBody}</span>
              </div>
            </div>
          </aside>
        ) : (
          <div>
            <span className="badge badge-leaf">{t.pwaInstalledBadge}</span>
          </div>
        )}

        {/* Projects List */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="section-header">
            <h2 className="section-title">{t.projectsHeading}</h2>
            <span className="badge badge-neutral">{t.projectCount(projects.length)}</span>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <p style={{ color: 'var(--text-muted)' }}>Loading IndexedDB...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-wrap">
                <Clapperboard size={28} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{t.emptyTitle}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', maxWidth: '38ch' }}>
                {t.emptyDesc}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus size={18} />
                <span>{t.createFirstProject}</span>
              </button>
            </div>
          ) : (
            <div className="project-grid">
              {projects.map((project) => (
                <article key={project.id} className="project-card">
                  <div className="project-card-top">
                    <div
                      className="project-thumb"
                      style={{ backgroundColor: project.accentColor }}
                      aria-hidden="true"
                    >
                      <Film size={24} />
                    </div>
                    <div className="project-meta">
                      <h3 className="project-name">{project.title}</h3>
                      {project.description && (
                        <p className="project-desc">{project.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="project-tags">
                    <span className="badge badge-sky">{project.aspectRatio}</span>
                    <span className="badge badge-neutral">{project.resolution}</span>
                    <span className="badge badge-amber">{t.scenesCount(project.scenes.length)}</span>
                    <span className="badge badge-leaf">
                      {t.minutesTarget(project.targetMinutes)}
                    </span>
                  </div>

                  <div className="project-card-footer">
                    <span className="project-date">
                      {formatRelativeDate(project.updatedAt, language)}
                    </span>

                    <div className="project-actions">
                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        style={{ width: 36, height: 36 }}
                        title={t.duplicate}
                        aria-label={t.duplicate}
                        onClick={async () => {
                          await duplicateProject(project.id);
                          showToast(t.toastDuplicated);
                        }}
                      >
                        <Copy size={15} />
                      </button>

                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        style={{ width: 36, height: 36 }}
                        title={t.exportBackup}
                        aria-label={t.exportBackup}
                        onClick={() => {
                          exportProjectToJsonFile(project);
                          showToast(t.toastExported);
                        }}
                      >
                        <Download size={15} />
                      </button>

                      <button
                        type="button"
                        className="btn btn-danger-soft btn-icon"
                        style={{ width: 36, height: 36 }}
                        title={t.delete}
                        aria-label={t.delete}
                        onClick={async () => {
                          if (window.confirm(t.deleteConfirm(project.title))) {
                            await deleteProject(project.id);
                            showToast(t.toastDeleted);
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openProject(project.id)}
                      >
                        {t.openStudio}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Live Device Diagnostics */}
        <DeviceDiagnosticsCard t={t} />
      </main>

      {showCreateModal && (
        <CreateProjectModal
          t={t}
          onClose={() => setShowCreateModal(false)}
          onCreate={async (input) => {
            await createProject(input);
            showToast(t.toastCreated);
          }}
        />
      )}
    </div>
  );
}
