import { useEffect } from 'react';
import { useProjectStore } from './store/useProjectStore';
import { useCharacterStore } from './store/useCharacterStore';
import { useAudioStore } from './store/useAudioStore';
import { useMediaAssetStore } from './store/useMediaAssetStore';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { StudioShell } from './components/StudioShell';
import { SettingsModal } from './modules/settings/SettingsModal';

export default function App() {
  const { projects, activeProjectId, toastMessage, loadProjects } = useProjectStore();
  const { loadCharacters } = useCharacterStore();
  const { loadAudioClips } = useAudioStore();
  const { loadMediaAssets } = useMediaAssetStore();

  useEffect(() => {
    void loadCharacters().then(() => loadProjects());
    void loadAudioClips();
    void loadMediaAssets();
  }, [loadProjects, loadCharacters, loadAudioClips, loadMediaAssets]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  return (
    <>
      {activeProject ? <StudioShell project={activeProject} /> : <DashboardPage />}
      <SettingsModal />
      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}
