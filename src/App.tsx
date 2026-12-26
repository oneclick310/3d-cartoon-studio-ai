import { useEffect } from 'react';
import { useProjectStore } from './store/useProjectStore';
import { useCharacterStore } from './store/useCharacterStore';
import { useAudioStore } from './store/useAudioStore';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { StudioShell } from './components/StudioShell';

export default function App() {
  const { projects, activeProjectId, toastMessage, loadProjects } = useProjectStore();
  const { loadCharacters } = useCharacterStore();
  const { loadAudioClips } = useAudioStore();

  useEffect(() => {
    void loadProjects();
    void loadCharacters();
    void loadAudioClips();
  }, [loadProjects, loadCharacters, loadAudioClips]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  return (
    <>
      {activeProject ? <StudioShell project={activeProject} /> : <DashboardPage />}
      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}
