import { useRef, type ChangeEvent } from 'react';
import {
  Box,
  Check,
  Copy,
  FileUp,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useProjectStore } from '../../store/useProjectStore';

export function CharacterLibraryPanel() {
  const {
    characters,
    previewLibraryCharId,
    setPreviewLibraryCharId,
    loadCharacterIntoCreator,
    startNewCharacter,
    duplicateCharacter,
    deleteCharacter,
    importGlbCharacter,
  } = useCharacterStore();

  const {
    language,
    projects,
    activeProjectId,
    toggleCharacterInActiveProject,
    setActiveModule,
    showToast,
  } = useProjectStore();

  const isKm = language === 'km';
  const glbInputRef = useRef<HTMLInputElement>(null);
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const castIds = activeProject?.characterIds ?? [];

  const handleGlbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await importGlbCharacter(file);
      if (activeProject && !activeProject.characterIds.includes(imported.id)) {
        await toggleCharacterInActiveProject(imported.id);
      }
      showToast(
        isKm
          ? `បាននាំចូលគំរូ 3D "${imported.name}" (.GLB)!`
          : `Imported 3D model "${imported.name}" (.GLB)!`
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'FILE_TOO_LARGE') {
        showToast(
          isKm
            ? 'ឯកសារ .GLB ធំជាង 15MB (ដើម្បីការពារ RAM លើ iPhone)'
            : 'GLB file exceeds 15MB iPhone memory limit'
        );
      } else {
        showToast(
          isKm
            ? 'សូមជ្រើសឯកសារ 3D .GLB ដែលត្រឹមត្រូវ (CC0)'
            : 'Please select a valid binary .GLB 3D file'
        );
      }
    }
  };

  return (
    <div className="creator-panel">
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>
            {isKm ? `ឃ្លាំងតួអង្គ (${characters.length})` : `Character Library (${characters.length})`}
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {isKm
              ? `តួអង្គក្នុងរឿងនេះ៖ ${castIds.length} នាក់ • គាំទ្រ .GLB ឥតគិតថ្លៃ (CC0, ≤15MB)`
              : `In this project cast: ${castIds.length} • Supports free CC0 .GLB (≤15MB)`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            id="import-glb-btn"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => glbInputRef.current?.click()}
          >
            <FileUp size={14} />
            <span>{isKm ? 'នាំចូល .GLB' : 'Import .GLB'}</span>
          </button>
          <input
            ref={glbInputRef}
            type="file"
            accept=".glb,model/gltf-binary"
            style={{ display: 'none' }}
            onChange={(e) => void handleGlbUpload(e)}
          />

          <button
            id="library-new-char-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              startNewCharacter();
              setActiveModule('character');
            }}
          >
            <Plus size={14} />
            <span>{isKm ? 'បង្កើតថ្មី' : 'Create'}</span>
          </button>
        </div>
      </div>

      <div className="library-card-strip">
        {characters.map((char) => {
          const isSelected = previewLibraryCharId === char.id;
          const isInCast = castIds.includes(char.id);
          const accent =
            char.procedural?.outfitPrimaryColor ?? '#2589F5';

          return (
            <div
              key={char.id}
              className={`library-char-card ${isSelected ? 'selected' : ''}`}
            >
              <button
                type="button"
                className="library-char-main"
                onClick={() => setPreviewLibraryCharId(char.id)}
              >
                <div
                  className="library-avatar-dot"
                  style={{ backgroundColor: accent }}
                >
                  {char.sourceType === 'glb' ? (
                    <Box size={16} color="#fff" />
                  ) : (
                    <span>{char.name.slice(0, 1)}</span>
                  )}
                </div>
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="library-char-name">{char.name}</div>
                  <div className="library-char-role">
                    {char.sourceType === 'glb'
                      ? `GLB · ${((char.glbSizeBytes ?? 0) / 1024).toFixed(0)} KB`
                      : char.role}
                  </div>
                </div>
              </button>

              <div className="library-char-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${isInCast ? 'btn-primary' : 'btn-soft'}`}
                  style={{ flex: 1, minHeight: 32, padding: '0 8px', fontSize: 12 }}
                  onClick={async () => {
                    const added = await toggleCharacterInActiveProject(char.id);
                    showToast(
                      added
                        ? isKm
                          ? `បានដាក់ "${char.name}" ចូលឆាករឿង`
                          : `Added "${char.name}" to project stage`
                        : isKm
                          ? `បានដក "${char.name}" ចេញពីរឿង`
                          : `Removed "${char.name}" from project`
                    );
                  }}
                >
                  {isInCast ? <Check size={13} /> : <UserPlus size={13} />}
                  <span>
                    {isInCast
                      ? isKm
                        ? 'ក្នុងរឿង'
                        : 'In Cast'
                      : isKm
                        ? 'ដាក់ចូលរឿង'
                        : 'Add'}
                  </span>
                </button>

                {char.sourceType === 'procedural' && (
                  <button
                    type="button"
                    className="btn btn-soft btn-icon"
                    style={{ width: 32, height: 32 }}
                    title={isKm ? 'កែតួអង្គ' : 'Edit'}
                    onClick={() => {
                      loadCharacterIntoCreator(char);
                      setActiveModule('character');
                    }}
                  >
                    <Pencil size={13} />
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-soft btn-icon"
                  style={{ width: 32, height: 32 }}
                  title={isKm ? 'ចម្លង' : 'Duplicate'}
                  onClick={async () => {
                    await duplicateCharacter(char.id);
                    showToast(isKm ? 'បានចម្លងតួអង្គ' : 'Character duplicated');
                  }}
                >
                  <Copy size={13} />
                </button>

                <button
                  type="button"
                  className="btn btn-danger-soft btn-icon"
                  style={{ width: 32, height: 32 }}
                  title={isKm ? 'លុប' : 'Delete'}
                  onClick={async () => {
                    if (
                      window.confirm(
                        isKm
                          ? `លុបតួអង្គ "${char.name}" ចេញពីឃ្លាំង?`
                          : `Delete "${char.name}" from library?`
                      )
                    ) {
                      await deleteCharacter(char.id);
                      showToast(isKm ? 'បានលុបតួអង្គ' : 'Character deleted');
                    }
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
