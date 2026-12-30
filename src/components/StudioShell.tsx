import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  Check,
  Film,
  Frame,
  Globe,
  LayoutGrid,
  Layers,
  Mic,
  Pause,
  PersonStanding,
  Play,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trees,
  UserRound,
  Users,
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { useCharacterStore } from '../store/useCharacterStore';
import { useAudioStore } from '../store/useAudioStore';
import { useTimelineStore } from '../store/useTimelineStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { studioAudioEngine } from '../engine/audio/AudioEngine';
import { translations } from '../i18n/translations';
import type { CartoonProject, StudioModuleId } from '../types/project';
import { StageErrorBoundary } from './StageErrorBoundary';
import { StarterStage3D } from '../engine/three/StarterStage3D';
import { SceneEditorPanel } from '../modules/scene-editor/SceneEditorPanel';
import { CharacterCreatorPanel } from '../modules/character-creator/CharacterCreatorPanel';
import { CharacterLibraryPanel } from '../modules/character-library/CharacterLibraryPanel';
import { EnvironmentCreatorPanel } from '../modules/environment-creator/EnvironmentCreatorPanel';
import { AnimationStudioPanel } from '../modules/animation-studio/AnimationStudioPanel';
import { TimelineEditorPanel } from '../modules/timeline-editor/TimelineEditorPanel';
import { AudioStudioPanel } from '../modules/audio-studio/AudioStudioPanel';
import { StoryGeneratorPanel } from '../modules/story-generator/StoryGeneratorPanel';
import { VideoExportPanel } from '../modules/export-studio/VideoExportPanel';
import { PromptsStudioPanel } from '../modules/prompts-studio/PromptsStudioPanel';
import { StoryboardPanel } from '../modules/storyboard/StoryboardPanel';

interface StudioShellProps {
  project: CartoonProject;
}

const MODULE_NAV_ITEMS: { id: StudioModuleId; icon: ReactNode }[] = [
  { id: 'story', icon: <BookOpen size={17} /> },
  { id: 'character', icon: <UserRound size={17} /> },
  { id: 'library', icon: <Users size={17} /> },
  { id: 'stage', icon: <Box size={17} /> },
  { id: 'prompts', icon: <Sparkles size={17} /> },
  { id: 'storyboard', icon: <LayoutGrid size={17} /> },
  { id: 'audio', icon: <Mic size={17} /> },
  { id: 'timeline', icon: <SlidersHorizontal size={17} /> },
  { id: 'environment', icon: <Trees size={17} /> },
  { id: 'animation', icon: <PersonStanding size={17} /> },
  { id: 'export', icon: <Film size={17} /> },
];

export function StudioShell({ project }: StudioShellProps) {
  const {
    activeSceneId,
    activeModule,
    selectedActorCharId,
    selectedPropId,
    language,
    closeProject,
    updateActiveProjectMeta,
    setSelectedActorCharId,
    setSelectedPropId,
    setActiveModule,
    setLanguage,
    showToast,
  } = useProjectStore();

  const {
    characters,
    editingCharacterId,
    draftConfig,
    draftName,
    previewLibraryCharId,
    loadCharacterIntoCreator,
  } = useCharacterStore();
  const { clips: allAudioClips } = useAudioStore();
  const { currentTimeSec, isPlaying, setPlaying, resetPlayhead } = useTimelineStore();
  const { openSettings, updateSettings } = useSettingsStore();

  const t = translations[language];
  const [resetCamTick, setResetCamTick] = useState(0);
  const [showFrameGuide, setShowFrameGuide] = useState(true);
  const [webglCanvas, setWebglCanvas] = useState<HTMLCanvasElement | null>(null);
  const renderStyle = project.renderStyle ?? 'cute-3d';
  const isKhmerToon = renderStyle === 'khmer-toon-3d';

  const activeSceneIndex = Math.max(
    0,
    project.scenes.findIndex((s) => s.id === activeSceneId)
  );
  const activeScene = project.scenes[activeSceneIndex] ?? project.scenes[0];

  const castCharacters = useMemo(
    () =>
      project.characterIds
        .map((id) => characters.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [project.characterIds, characters]
  );

  useEffect(() => {
    if (!editingCharacterId) {
      const lead = castCharacters.find((c) => c.sourceType === 'procedural' && c.procedural);
      if (lead) {
        loadCharacterIntoCreator(lead);
      }
    }
  }, [editingCharacterId, castCharacters, loadCharacterIntoCreator]);

  const sceneAudioClips = useMemo(
    () => allAudioClips.filter((c) => c.sceneId === activeScene?.id),
    [allAudioClips, activeScene?.id]
  );

  const previewCharacter = useMemo(
    () =>
      characters.find((c) => c.id === previewLibraryCharId) ?? characters[0] ?? null,
    [characters, previewLibraryCharId]
  );

  const viewportMode =
    activeModule === 'character'
      ? 'character-creator'
      : activeModule === 'library'
        ? 'character-library'
        : 'scene';

  const aspectFrameClass =
    project.aspectRatio === '16:9'
      ? 'aspect-frame-16-9'
      : project.aspectRatio === '9:16'
        ? 'aspect-frame-9-16'
        : 'aspect-frame-1-1';

  const currentModuleMeta = t.modules[activeModule];

  const viewportLabel =
    viewportMode === 'character-creator'
      ? `${language === 'km' ? 'បង្កើតតួអង្គ' : 'Creator'} · ${draftName || '3D'}`
      : viewportMode === 'character-library'
        ? `${language === 'km' ? 'ឃ្លាំងតួអង្គ' : 'Library'} · ${previewCharacter?.name ?? ''}`
        : `${activeScene?.title} · ${project.aspectRatio} (${project.resolution})`;

  const handlePlaySceneWithAudio = useCallback(() => {
    if (!activeScene) return;
    setPlaying(true);
    void studioAudioEngine.scheduleScenePlayback(
      sceneAudioClips,
      activeScene.bgmTrack,
      activeScene.bgmVolume,
      currentTimeSec,
      activeScene.durationSec
    );
  }, [activeScene, sceneAudioClips, currentTimeSec, setPlaying]);

  const handleStopSceneAudio = useCallback(() => {
    setPlaying(false);
    studioAudioEngine.stopAll();
  }, [setPlaying]);

  return (
    <div className="studio-shell">
      {/* Compact Studio Header */}
      <header className="top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <button
            id="back-to-dashboard-btn"
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              handleStopSceneAudio();
              resetPlayhead();
              closeProject();
            }}
            aria-label={t.backToDashboard}
          >
            <ArrowLeft size={15} />
            <span className="hide-xs">{t.backToDashboard}</span>
          </button>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title" style={{ fontSize: 14.5 }}>
              {project.title}
            </div>
            <div className="brand-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Check size={11} color="var(--accent-leaf)" />
              <span>{t.autoSaved}</span>
            </div>
          </div>
        </div>

        <div className="top-actions">
          {viewportMode === 'scene' && (
            <button
              id="header-play-btn"
              type="button"
              className="btn btn-primary btn-icon"
              style={{ width: 34, height: 34 }}
              onClick={() => {
                if (isPlaying) handleStopSceneAudio();
                else handlePlaySceneWithAudio();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
          )}
          <button
            id="toggle-render-style-btn"
            type="button"
            className="btn btn-soft btn-sm"
            style={
              isKhmerToon
                ? {
                    background: '#231D30',
                    color: '#FFD43B',
                    borderColor: 'rgba(255, 212, 59, 0.45)',
                  }
                : undefined
            }
            onClick={async () => {
              const next = isKhmerToon ? 'cute-3d' : 'khmer-toon-3d';
              await updateActiveProjectMeta({ renderStyle: next });
              showToast(
                next === 'khmer-toon-3d'
                  ? language === 'km'
                    ? '🕯️ បានប្តូរទៅស្ទីល Khmer Toon 3D (ស៊ុមខ្មៅច្បាស់)!'
                    : '🕯️ Switched to Khmer Toon 3D style (Ink Outlines)!'
                  : language === 'km'
                    ? '🎨 បានប្តូរទៅស្ទីល Cute 3D Cartoon!'
                    : '🎨 Switched to Cute 3D Cartoon style!'
              );
            }}
            title={
              language === 'km'
                ? 'ប្តូរស្ទីលរូបភាព 3D (Cute 3D ↔ Khmer Toon 3D)'
                : 'Switch 3D Visual Style (Cute 3D ↔ Khmer Toon 3D)'
            }
          >
            <span>{isKhmerToon ? '🕯️ Khmer Toon 3D' : '🎨 Cute 3D'}</span>
          </button>
          <span className="badge badge-sky">
            {t.sceneLabel(activeSceneIndex + 1, project.scenes.length)}
          </span>
          <button
            id="studio-settings-btn"
            type="button"
            className="btn btn-soft btn-sm"
            onClick={openSettings}
            aria-label="Settings"
          >
            <Settings size={14} />
          </button>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              const next = language === 'km' ? 'en' : 'km';
              setLanguage(next);
              updateSettings({ language: next });
            }}
            aria-label="Switch Language"
          >
            <Globe size={14} />
          </button>
        </div>
      </header>

      {/* Responsive Split Body (Stacked on iPhone/iPad portrait, Split on Desktop >= 1024px) */}
      <div className="studio-workspace-split">
        {/* Interactive 3D WebGL Touch Viewport */}
        <div className="studio-viewport-area">
          <StageErrorBoundary language={language}>
            {activeScene && (
              <StarterStage3D
                mode={viewportMode}
                scene={activeScene}
                renderStyle={renderStyle}
                resetTrigger={resetCamTick}
                draftConfig={draftConfig}
                previewCharacter={previewCharacter}
                castCharacters={castCharacters}
                sceneAudioClips={sceneAudioClips}
                selectedActorCharId={selectedActorCharId}
                selectedPropId={selectedPropId}
                onSelectActor={setSelectedActorCharId}
                onSelectProp={setSelectedPropId}
                onCanvasReady={setWebglCanvas}
              />
            )}
          </StageErrorBoundary>

          {viewportMode === 'scene' && isKhmerToon && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(circle at center, rgba(6,5,12,0) 48%, rgba(5,4,10,0.52) 100%)',
              }}
            />
          )}

          {viewportMode === 'scene' && showFrameGuide && (
            <div className="aspect-frame-guide">
              <div className={`aspect-frame-box ${aspectFrameClass}`} />
            </div>
          )}

          <div className="viewport-overlay-top">
            <span className="viewport-chip">
              <Layers size={13} color="var(--accent-coral)" />
              <span
                style={{
                  maxWidth: 210,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {viewportLabel}
              </span>
            </span>

            {viewportMode === 'scene' && (
              <button
                type="button"
                className="viewport-chip"
                onClick={() => setShowFrameGuide((v) => !v)}
              >
                <Frame size={13} />
                <span>{t.showFrameGuide}</span>
              </button>
            )}
          </div>

          <div className="viewport-overlay-bottom">
            <span className="viewport-chip" style={{ fontSize: 11.5 }}>
              {t.touchHint}
            </span>
            <button
              type="button"
              className="viewport-chip"
              onClick={() => setResetCamTick((v) => v + 1)}
            >
              <RotateCcw size={13} />
              <span>{t.resetCamera}</span>
            </button>
          </div>
        </div>

        {/* Context Drawer / Side Inspector — All 11 Studio Modules Live */}
        <section className="studio-panel" aria-label={currentModuleMeta.label}>
          <div className="panel-handle" aria-hidden="true" />

          {activeModule === 'stage' && activeScene && (
            <SceneEditorPanel
              project={project}
              scene={activeScene}
              castCharacters={castCharacters}
            />
          )}

          {activeModule === 'story' && (
            <StoryGeneratorPanel
              project={project}
              castCharacters={castCharacters}
            />
          )}

          {activeModule === 'character' && (
            <CharacterCreatorPanel webglCanvas={webglCanvas} />
          )}

          {activeModule === 'library' && <CharacterLibraryPanel />}

          {activeModule === 'prompts' && activeScene && (
            <PromptsStudioPanel project={project} scene={activeScene} />
          )}

          {activeModule === 'storyboard' && activeScene && (
            <StoryboardPanel
              project={project}
              activeScene={activeScene}
              webglCanvas={webglCanvas}
            />
          )}

          {activeModule === 'environment' && activeScene && (
            <EnvironmentCreatorPanel scene={activeScene} />
          )}

          {activeModule === 'animation' && activeScene && (
            <AnimationStudioPanel
              scene={activeScene}
              castCharacters={castCharacters}
            />
          )}

          {activeModule === 'audio' && activeScene && (
            <AudioStudioPanel
              project={project}
              scene={activeScene}
              castCharacters={castCharacters}
              sceneClips={sceneAudioClips}
            />
          )}

          {activeModule === 'timeline' && activeScene && (
            <TimelineEditorPanel
              project={project}
              scene={activeScene}
              castCharacters={castCharacters}
              sceneAudioClips={sceneAudioClips}
              onPlayWithAudio={handlePlaySceneWithAudio}
              onStopAudio={handleStopSceneAudio}
            />
          )}

          {activeModule === 'export' && activeScene && (
            <VideoExportPanel
              project={project}
              activeScene={activeScene}
              allAudioClips={allAudioClips}
              webglCanvas={webglCanvas}
            />
          )}
        </section>
      </div>

      {/* Scrollable Bottom Module Navigation */}
      <nav className="studio-bottom-nav" aria-label="Studio Modules">
        {MODULE_NAV_ITEMS.map(({ id, icon }) => {
          const meta = t.modules[id];
          const isActive = activeModule === id;
          return (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              className={`nav-tab ${isActive ? 'active' : ''}`}
              onClick={() => setActiveModule(id)}
            >
              {icon}
              <span>{meta.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
