import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clapperboard,
  Copy,
  Download,
  Film,
  FolderUp,
  Globe,
  Lock,
  Pencil,
  Plus,
  Settings,
  Share,
  Sparkles,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { computeProjectProgress, useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useMediaAssetStore } from '../../store/useMediaAssetStore';
import { useAudioStore } from '../../store/useAudioStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { translations } from '../../i18n/translations';
import { exportProjectToJsonFile, parseProjectBackupFile } from '../../storage/backup';
import { CreateProjectModal } from './CreateProjectModal';
import { DeviceDiagnosticsCard } from './DeviceDiagnosticsCard';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import type { CartoonProject, StudioModuleId } from '../../types/project';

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
    renameProject,
    duplicateProject,
    deleteProject,
    importProject,
    openProject,
    loadSampleProject,
    loadKhmerToonSampleProject,
    setLanguage,
    showToast,
  } = useProjectStore();

  const { characters, loadCharacterIntoCreator } = useCharacterStore();
  const { assets: mediaAssets, renderedCount } = useMediaAssetStore();
  const { clips: audioClips } = useAudioStore();
  const { openSettings, updateSettings } = useSettingsStore();

  const t = translations[language];
  const isKm = language === 'km';
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [pendingDeleteProject, setPendingDeleteProject] = useState<CartoonProject | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);

  const audioSceneSet = useMemo(() => new Set(audioClips.map((c) => c.sceneId)), [audioClips]);

  const stats = useMemo(() => {
    const uploadedVideos = mediaAssets.filter((a) => a.kind === 'video').length;
    const completedVideos = renderedCount + uploadedVideos;
    const storiesCount = projects.filter(
      (p) => p.story && (p.story.sections.openingHook.km || p.story.sections.openingHook.en)
    ).length;

    const avgProgress =
      projects.length > 0
        ? Math.round(
            projects.reduce(
              (acc, p) => acc + computeProjectProgress(p, mediaAssets, audioSceneSet).percent,
              0
            ) / projects.length
          )
        : 0;

    return {
      totalProjects: projects.length,
      completedVideos,
      charactersCount: characters.length,
      storiesCount,
      avgProgress,
    };
  }, [projects, mediaAssets, renderedCount, characters.length, audioSceneSet]);

  const storiesList = useMemo(
    () =>
      projects.filter(
        (p) => p.story && (p.story.titleKm || p.story.titleEn || p.story.sections.openingHook.km)
      ),
    [projects]
  );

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

  const handleQuickJump = async (targetModule: StudioModuleId) => {
    if (projects.length > 0) {
      openProject(projects[0].id, targetModule);
    } else {
      const sample = await loadSampleProject(false);
      openProject(sample.id, targetModule);
    }
  };

  const quickGuideSteps: {
    step: number;
    titleKm: string;
    titleEn: string;
    descKm: string;
    descEn: string;
    module: StudioModuleId;
  }[] = [
    {
      step: 1,
      titleKm: 'សរសេរសាច់រឿង AI (៥–១០ នាទី)',
      titleEn: 'Write 5–10 Min AI Story',
      descKm: 'បញ្ចូលគំនិតរឿង ជ្រើសប្រភេទ និងបង្កើតសាច់រឿង ៧ ផ្នែក ខ្មែរ/អង់គ្លេស។',
      descEn: 'Enter your idea, pick genre & structure, and generate a 7-part bilingual story.',
      module: 'story',
    },
    {
      step: 2,
      titleKm: 'បង្កើត & ចាក់សោតួអង្គ 3D',
      titleEn: 'Create & Lock 3D Characters',
      descKm: 'រចនាតួអង្គ (សេក, ក្មេង, ឆ្មា, ឆ្កែ...) រួចចាក់សោ ដើម្បីរក្សាមុខមាត់ដូចគ្នាគ្រប់ឈុត។',
      descEn: 'Design parrots, animals, humans, or fantasy heroes and lock their consistency sheet.',
      module: 'character',
    },
    {
      step: 3,
      titleKm: 'បង្កើត Image & Video Prompts',
      titleEn: 'Generate Image & Video Prompts',
      descKm: 'ចម្លង Prompt ស្អាតៗសម្រាប់បង្កើតរូបភាព 3D និងចលនា Image-to-Video គ្រប់ឈុត។',
      descEn: 'Copy consistent 3D image prompts and detailed Image-to-Video animation prompts.',
      module: 'prompts',
    },
    {
      step: 4,
      titleKm: 'ពិនិត្យ Storyboard & សំឡេងខ្មែរ',
      titleEn: 'Storyboard & Khmer Dialogue',
      descKm: 'រៀបលំដាប់ឈុត Preview រឿងទាំងមូល កែអក្សររត់ខ្មែរ និងថតសំឡេងផ្ទាល់។',
      descEn: 'Preview full sequence cards, edit Khmer/English dialogue, subtitles & record voice.',
      module: 'storyboard',
    },
    {
      step: 5,
      titleKm: 'រៀបចំផលិតកម្ម & Upload ឯកសារ',
      titleEn: 'Production Workspace & Uploads',
      descKm: 'Upload រូបភាព វីដេអូ និងសំឡេងចូលតាមឈុត ឬថតឆាក 3D WebGL ផ្ទាល់។',
      descEn: 'Upload your generated images, clips & audio into scenes or animate on the 3D stage.',
      module: 'timeline',
    },
    {
      step: 6,
      titleKm: 'នាំចេញឯកសារ & ផ្គុំវីដេអូ',
      titleEn: 'Export Production Package',
      descKm: 'ទាញយក Script TXT/PDF, JSON, Prompts, SRT, Storyboard PDF និង Assets ទាំងអស់។',
      descEn: 'Download Scripts, Scene JSON, Prompts TXT, SRT subtitles, Storyboard PDF & assets.',
      module: 'export',
    },
  ];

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
            id="dashboard-settings-btn"
            type="button"
            className="btn btn-soft btn-sm"
            onClick={openSettings}
            aria-label={isKm ? 'ការកំណត់' : 'Settings'}
          >
            <Settings size={15} />
            <span className="hide-xs">{isKm ? 'ការកំណត់' : 'Settings'}</span>
          </button>
          <button
            id="lang-toggle-btn"
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              const next = language === 'km' ? 'en' : 'km';
              setLanguage(next);
              updateSettings({ language: next });
            }}
            aria-label="Switch Language"
          >
            <Globe size={15} />
            <span>{language === 'km' ? 'EN' : 'ខ្មែរ'}</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Dashboard */}
      <main className="dashboard-main">
        {/* Welcome Hero Panel */}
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
              id="open-sample-khmer-toon-btn"
              type="button"
              className="btn btn-secondary"
              style={{
                background: '#231D30',
                color: '#FFD43B',
                borderColor: 'rgba(255, 212, 59, 0.45)',
              }}
              onClick={async () => {
                const sample = await loadKhmerToonSampleProject(true);
                showToast(
                  isKm
                    ? `បានបើកគំរូស្ទីល Khmer Toon 3D៖ "${sample.title}"!`
                    : `Opened Khmer Toon 3D demo "${sample.title}"!`
                );
              }}
            >
              <span>
                {isKm ? '🕯️ សាកល្បងស្ទីលថ្មី៖ Khmer Toon 3D' : '🕯️ Open Khmer Toon 3D Demo'}
              </span>
            </button>

            <button
              id="open-sample-parrot-btn"
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const sample = await loadSampleProject(true);
                showToast(
                  isKm
                    ? `បានបើកគម្រោងគំរូ "${sample.title}"!`
                    : `Opened sample project "${sample.title}"!`
                );
              }}
            >
              <Sparkles size={16} color="var(--accent-leaf)" />
              <span>
                {isKm ? 'សាកល្បងគំរូ៖ សេកបៃតងដ៏ក្លាហាន' : 'Open Sample: Brave Green Parrot'}
              </span>
            </button>

            <button
              id="import-backup-btn"
              type="button"
              className="btn btn-soft"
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

        {/* Studio KPI Stats Overview */}
        <section className="kpi-grid" aria-label="Studio Metrics">
          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">{isKm ? 'គម្រោងសរុប' : 'Total Projects'}</span>
              <Clapperboard size={16} color="var(--accent-coral)" />
            </div>
            <div className="kpi-value">{stats.totalProjects}</div>
            <span className="kpi-sub">{isKm ? 'រក្សាទុកក្នុង IndexedDB' : 'Saved locally'}</span>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">{isKm ? 'វីដេអូដែលមាន' : 'Completed Videos'}</span>
              <Video size={16} color="var(--accent-leaf)" />
            </div>
            <div className="kpi-value">{stats.completedVideos}</div>
            <span className="kpi-sub">
              {isKm ? '3D Renders + Uploads' : '3D Renders + Uploads'}
            </span>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">{isKm ? 'ឃ្លាំងតួអង្គ' : 'Characters Library'}</span>
              <Users size={16} color="var(--accent-sky)" />
            </div>
            <div className="kpi-value">{stats.charactersCount}</div>
            <span className="kpi-sub">
              {characters.filter((c) => c.profile?.isLocked).length}{' '}
              {isKm ? 'បានចាក់សោរចនា' : 'design locked'}
            </span>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">{isKm ? 'បណ្ណាល័យសាច់រឿង' : 'Story Library'}</span>
              <BookOpen size={16} color="var(--accent-amber)" />
            </div>
            <div className="kpi-value">{stats.storiesCount}</div>
            <span className="kpi-sub">
              {isKm ? `វឌ្ឍនភាពមធ្យម ${stats.avgProgress}%` : `Avg progress ${stats.avgProgress}%`}
            </span>
          </div>
        </section>

        {/* Production Progress Overview Bar */}
        <section className="surface-card" style={{ padding: 16 }}>
          <div className="section-header" style={{ marginBottom: 8 }}>
            <div>
              <h2 className="section-title" style={{ fontSize: 15.5 }}>
                {isKm ? 'វឌ្ឍនភាពផលិតកម្មសរុប (Production Progress)' : 'Overall Production Progress'}
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                {isKm
                  ? 'វាស់វែងតាម ៥ ដំណាក់កាល៖ សាច់រឿង • តួអង្គ • ឈុត • Prompts • ឯកសារ/សំឡេង'
                  : 'Tracked across 5 milestones: Story • Cast • Scenes • Prompts • Assets/Audio'}
              </p>
            </div>
            <span className="badge badge-leaf" style={{ fontSize: 13 }}>
              {stats.avgProgress}%
            </span>
          </div>
          <div className="storage-bar-track" style={{ height: 10 }}>
            <div
              className="storage-bar-fill"
              style={{
                width: `${stats.avgProgress}%`,
                background: 'linear-gradient(90deg, var(--accent-coral), var(--accent-leaf))',
              }}
            />
          </div>
        </section>

        {/* Recent Projects List */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="section-header">
            <h2 className="section-title">{t.projectsHeading}</h2>
            <span className="badge badge-neutral">{t.projectCount(projects.length)}</span>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <p style={{ color: 'var(--text-muted)' }}>
                {isKm ? 'កំពុងផ្ទុកទិន្នន័យ IndexedDB...' : 'Loading IndexedDB...'}
              </p>
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-wrap">
                <Clapperboard size={28} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{t.emptyTitle}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', maxWidth: '42ch' }}>
                {t.emptyDesc}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus size={18} />
                  <span>{t.createFirstProject}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void loadSampleProject(true)}
                >
                  <Sparkles size={16} />
                  <span>{isKm ? 'ផ្ទុកគំរូ សេកបៃតងដ៏ក្លាហាន' : 'Load Brave Green Parrot'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="project-grid">
              {projects.map((project) => {
                const prog = computeProjectProgress(project, mediaAssets, audioSceneSet);
                const isRenaming = renamingId === project.id;

                return (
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
                        {isRenaming ? (
                          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                            <input
                              type="text"
                              className="field-input"
                              style={{ minHeight: 34, padding: '4px 8px', fontSize: 13.5 }}
                              value={renameText}
                              onChange={(e) => setRenameText(e.target.value)}
                              autoFocus
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-icon"
                              style={{ width: 32, height: 32 }}
                              aria-label="Save rename"
                              onClick={async () => {
                                if (renameText.trim()) {
                                  await renameProject(project.id, renameText);
                                  showToast(isKm ? 'បានប្តូរឈ្មោះគម្រោងរួចរាល់' : 'Project renamed');
                                }
                                setRenamingId(null);
                              }}
                            >
                              <Check size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-soft btn-icon"
                              style={{ width: 32, height: 32 }}
                              aria-label="Cancel rename"
                              onClick={() => setRenamingId(null)}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <h3 className="project-name">{project.title}</h3>
                        )}
                        {project.description && (
                          <p className="project-desc">{project.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="project-tags">
                      {project.isSample && (
                        <span className="badge badge-leaf">
                          {isKm ? 'គំរូពេញលេញ' : 'Sample'}
                        </span>
                      )}
                      <span className="badge badge-sky">{project.aspectRatio}</span>
                      <span className="badge badge-neutral">{project.resolution}</span>
                      <span className="badge badge-amber">{t.scenesCount(project.scenes.length)}</span>
                      <span className="badge badge-coral">
                        {t.minutesTarget(project.targetMinutes)}
                      </span>
                    </div>

                    {/* Per-Project Progress Bar */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-muted)' }}>
                        <span>{isKm ? 'វឌ្ឍនភាពគម្រោង' : 'Project Progress'}</span>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {prog.completedSteps}/{prog.totalSteps} ({prog.percent}%)
                        </strong>
                      </div>
                      <div className="storage-bar-track" style={{ height: 6 }}>
                        <div
                          className="storage-bar-fill"
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="project-card-footer">
                      <span className="project-date">
                        {formatRelativeDate(project.updatedAt, language)}
                      </span>

                      <div className="project-actions">
                        <button
                          type="button"
                          className="btn btn-soft btn-icon"
                          style={{ width: 34, height: 34 }}
                          title={isKm ? 'ប្តូរឈ្មោះ' : 'Rename'}
                          aria-label={isKm ? 'ប្តូរឈ្មោះ' : 'Rename'}
                          onClick={() => {
                            setRenamingId(project.id);
                            setRenameText(project.title);
                          }}
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          className="btn btn-soft btn-icon"
                          style={{ width: 34, height: 34 }}
                          title={t.duplicate}
                          aria-label={t.duplicate}
                          onClick={async () => {
                            await duplicateProject(project.id);
                            showToast(t.toastDuplicated);
                          }}
                        >
                          <Copy size={14} />
                        </button>

                        <button
                          type="button"
                          className="btn btn-soft btn-icon"
                          style={{ width: 34, height: 34 }}
                          title={t.exportBackup}
                          aria-label={t.exportBackup}
                          onClick={() => {
                            exportProjectToJsonFile(project);
                            showToast(t.toastExported);
                          }}
                        >
                          <Download size={14} />
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger-soft btn-icon"
                          style={{ width: 34, height: 34 }}
                          title={t.delete}
                          aria-label={t.delete}
                          onClick={() => setPendingDeleteProject(project)}
                        >
                          <Trash2 size={14} />
                        </button>

                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openProject(project.id, 'stage')}
                        >
                          {t.openStudio}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Characters Reference Library Preview */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="section-header">
            <h2 className="section-title">
              {isKm ? 'ឃ្លាំងតួអង្គ 3D (Characters Library)' : 'Characters Reference Library'}
            </h2>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => void handleQuickJump('library')}
            >
              <span>{isKm ? 'គ្រប់គ្រងទាំងអស់' : 'Manage All'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="library-card-strip">
            {characters.map((ch) => {
              const accent = ch.procedural?.skinColor || '#22B573';
              const isLocked = Boolean(ch.profile?.isLocked);
              return (
                <button
                  key={ch.id}
                  type="button"
                  className="library-char-card"
                  style={{ textAlign: 'left', width: 225 }}
                  onClick={async () => {
                    if (ch.sourceType === 'procedural') {
                      loadCharacterIntoCreator(ch);
                    }
                    await handleQuickJump('character');
                  }}
                >
                  <div className="library-char-main">
                    {ch.profile?.referenceImageDataUrl ? (
                      <img
                        src={ch.profile.referenceImageDataUrl}
                        alt={ch.name}
                        className="library-avatar-dot"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="library-avatar-dot" style={{ backgroundColor: accent }}>
                        {ch.name.slice(0, 1)}
                      </div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="library-char-name">{ch.name}</div>
                      <div className="library-char-role">{ch.role}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {(ch.profile?.colorPalette ?? []).slice(0, 4).map((hex, i) => (
                        <span
                          key={`${ch.id}-c-${i}`}
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: hex,
                            border: '1px solid rgba(0,0,0,0.15)',
                            display: 'inline-block',
                          }}
                        />
                      ))}
                    </div>
                    {isLocked && (
                      <span className="badge badge-leaf" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                        <Lock size={10} />
                        {isKm ? 'ចាក់សោ' : 'Locked'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Story Library Preview */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="section-header">
            <h2 className="section-title">
              {isKm ? 'បណ្ណាល័យសាច់រឿង (Story Library)' : 'Story Library'}
            </h2>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => void handleQuickJump('story')}
            >
              <span>{isKm ? 'សរសេរសាច់រឿងថ្មី' : 'Open Story Writer'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
          {storiesList.length === 0 ? (
            <div className="surface-inline-box" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {isKm
                ? 'មិនទាន់មានសាច់រឿងរក្សាទុកទេ — បើកគម្រោងណាមួយ ហើយចូលផ្ទាំង "សាច់រឿង" ដើម្បីបង្កើត!'
                : 'No saved stories yet — open a project and visit Story AI to write one!'}
            </div>
          ) : (
            <div className="project-grid">
              {storiesList.map((proj) => (
                <div key={`story-${proj.id}`} className="surface-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="section-header">
                    <strong style={{ fontSize: 14.5 }}>
                      {isKm ? proj.story!.titleKm || proj.title : proj.story!.titleEn || proj.title}
                    </strong>
                    <span className="badge badge-amber">{proj.story!.genre}</span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {isKm ? proj.story!.sections.openingHook.km : proj.story!.sections.openingHook.en}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {proj.story!.durationMinutes} {isKm ? 'នាទី' : 'min'} · {proj.scenes.length}{' '}
                      {isKm ? 'ឈុត' : 'scenes'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => openProject(proj.id, 'story')}
                    >
                      <BookOpen size={13} />
                      <span>{isKm ? 'បើកសាច់រឿង' : 'Open Story'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Start Guide (Interactive Working Workflow) */}
        <section className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ fontSize: 16 }}>
                {isKm ? 'មគ្គុទ្ទេសក៍ចាប់ផ្តើមរហ័ស (Quick Start Guide)' : 'Quick Start Guide'}
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                {isKm
                  ? 'ចុចលើជំហានណាមួយដើម្បីចាប់ផ្តើមផលិតគំនូរជីវចល 3D របស់អ្នកភ្លាមៗ'
                  : 'Tap any step below to jump directly into that production module'}
              </p>
            </div>
          </div>

          <div className="guide-grid">
            {quickGuideSteps.map((item) => (
              <button
                key={item.step}
                type="button"
                className="guide-step-card"
                onClick={() => void handleQuickJump(item.module)}
              >
                <span className="guide-step-num">{item.step}</span>
                <div style={{ textAlign: 'left', flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {isKm ? item.titleKm : item.titleEn}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {isKm ? item.descKm : item.descEn}
                  </div>
                </div>
                <ArrowRight size={15} color="var(--accent-coral)" style={{ flexShrink: 0 }} />
              </button>
            ))}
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

      <ConfirmDialog
        open={Boolean(pendingDeleteProject)}
        title={isKm ? 'បញ្ជាក់ការលុបគម្រោង' : 'Confirm Project Deletion'}
        message={pendingDeleteProject ? t.deleteConfirm(pendingDeleteProject.title) : ''}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        onCancel={() => setPendingDeleteProject(null)}
        onConfirm={async () => {
          if (!pendingDeleteProject) return;
          await deleteProject(pendingDeleteProject.id);
          setPendingDeleteProject(null);
          showToast(t.toastDeleted);
        }}
      />
    </div>
  );
}
