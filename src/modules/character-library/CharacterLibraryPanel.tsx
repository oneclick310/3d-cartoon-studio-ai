import { useRef, useState, type ChangeEvent } from 'react';
import {
  Box,
  Check,
  Copy,
  FileUp,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useProjectStore } from '../../store/useProjectStore';
import { buildCharacterMasterPrompt, ensureCharacterProfile } from '../../engine/prompts/promptEngine';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import type { CharacterAsset } from '../../types/character';

export function CharacterLibraryPanel() {
  const {
    characters,
    previewLibraryCharId,
    setPreviewLibraryCharId,
    loadCharacterIntoCreator,
    startNewCharacter,
    toggleLockCharacter,
    duplicateCharacter,
    deleteCharacter,
    importGlbCharacter,
  } = useCharacterStore();

  const {
    language,
    projects,
    activeProjectId,
    toggleCharacterInActiveProject,
    rebuildAllScenePrompts,
    setActiveModule,
    showToast,
  } = useProjectStore();

  const isKm = language === 'km';
  const glbInputRef = useRef<HTMLInputElement>(null);
  const [pendingDeleteChar, setPendingDeleteChar] = useState<CharacterAsset | null>(null);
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
            {isKm
              ? `ឃ្លាំងតួអង្គយោង (${characters.length})`
              : `Character Reference Library (${characters.length})`}
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {isKm
              ? `តួអង្គក្នុងរឿង៖ ${castIds.length} • ចាក់សោការរចនាដើម្បីរក្សាមុខមាត់ដូចគ្នាគ្រប់ឈុត`
              : `In cast: ${castIds.length} • Lock designs for strict cross-scene consistency`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={async () => {
              await rebuildAllScenePrompts(characters);
              showToast(
                isKm
                  ? 'បាន Sync ការពិពណ៌នាតួអង្គចូលគ្រប់ Prompts ទាំងអស់!'
                  : 'Synced all character consistency prompts across scenes!'
              );
            }}
          >
            <Sparkles size={13} />
            <span>{isKm ? 'Sync គ្រប់ឈុត' : 'Sync Prompts'}</span>
          </button>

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
          const prof = ensureCharacterProfile(char);
          const accent = char.procedural?.skinColor ?? '#2589F5';

          return (
            <div
              key={char.id}
              className={`library-char-card ${isSelected ? 'selected' : ''}`}
              style={{ width: 236 }}
            >
              <button
                type="button"
                className="library-char-main"
                onClick={() => setPreviewLibraryCharId(char.id)}
              >
                {prof.referenceImageDataUrl ? (
                  <img
                    src={prof.referenceImageDataUrl}
                    alt={char.name}
                    className="library-avatar-dot"
                    style={{ objectFit: 'cover' }}
                  />
                ) : (
                  <div className="library-avatar-dot" style={{ backgroundColor: accent }}>
                    {char.sourceType === 'glb' ? (
                      <Box size={16} color="#fff" />
                    ) : (
                      <span>{char.name.slice(0, 1)}</span>
                    )}
                  </div>
                )}
                <div style={{ minWidth: 0, textAlign: 'left', flex: 1 }}>
                  <div className="library-char-name">{char.name}</div>
                  <div className="library-char-role">
                    {char.sourceType === 'glb'
                      ? `GLB · ${((char.glbSizeBytes ?? 0) / 1024).toFixed(0)} KB`
                      : char.role}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {char.id}
                  </div>
                </div>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {prof.colorPalette.slice(0, 4).map((hex, idx) => (
                    <span
                      key={`${char.id}-sw-${idx}`}
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: hex,
                        border: '1px solid rgba(0,0,0,0.18)',
                      }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className={`badge ${prof.isLocked ? 'badge-leaf' : 'badge-neutral'}`}
                  style={{ cursor: 'pointer', fontSize: 10.5 }}
                  onClick={async () => {
                    const locked = await toggleLockCharacter(char.id);
                    showToast(
                      locked
                        ? isKm
                          ? `🔒 បានចាក់សោ "${char.name}"`
                          : `🔒 Locked "${char.name}"`
                        : isKm
                          ? `🔓 បានដោះសោ "${char.name}"`
                          : `🔓 Unlocked "${char.name}"`
                    );
                  }}
                >
                  {prof.isLocked ? <Lock size={10} /> : <Unlock size={10} />}
                  <span>{prof.isLocked ? (isKm ? 'ចាក់សោ' : 'Locked') : isKm ? 'ដោះសោ' : 'Unlock'}</span>
                </button>
              </div>

              <div className="library-char-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${isInCast ? 'btn-primary' : 'btn-soft'}`}
                  style={{ flex: 1, minHeight: 30, padding: '0 8px', fontSize: 11.5 }}
                  onClick={async () => {
                    const added = await toggleCharacterInActiveProject(char.id);
                    showToast(
                      added
                        ? isKm
                          ? `បានដាក់ "${char.name}" ចូលឆាករឿង`
                          : `Added "${char.name}" to project cast`
                        : isKm
                          ? `បានដក "${char.name}" ចេញពីរឿង`
                          : `Removed "${char.name}" from project`
                    );
                  }}
                >
                  {isInCast ? <Check size={12} /> : <UserPlus size={12} />}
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

                <button
                  type="button"
                  className="btn btn-soft btn-icon"
                  style={{ width: 30, height: 30 }}
                  title={isKm ? 'ចម្លង Master Prompt' : 'Copy Master Prompt'}
                  onClick={async () => {
                    const mp =
                      prof.masterPrompt ||
                      buildCharacterMasterPrompt(char, activeProject?.visualStyle);
                    await navigator.clipboard.writeText(mp);
                    showToast(isKm ? 'បានចម្លង Master Prompt!' : 'Master Prompt copied!');
                  }}
                >
                  <Copy size={12} />
                </button>

                {char.sourceType === 'procedural' && (
                  <button
                    type="button"
                    className="btn btn-soft btn-icon"
                    style={{ width: 30, height: 30 }}
                    title={isKm ? 'កែតួអង្គ' : 'Edit'}
                    onClick={() => {
                      loadCharacterIntoCreator(char);
                      setActiveModule('character');
                    }}
                  >
                    <Pencil size={12} />
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-soft btn-icon"
                  style={{ width: 30, height: 30 }}
                  title={isKm ? 'ចម្លងតួអង្គ' : 'Duplicate'}
                  onClick={async () => {
                    await duplicateCharacter(char.id);
                    showToast(isKm ? 'បានចម្លងតួអង្គ' : 'Character duplicated');
                  }}
                >
                  <Plus size={12} />
                </button>

                <button
                  type="button"
                  className="btn btn-danger-soft btn-icon"
                  style={{ width: 30, height: 30 }}
                  title={isKm ? 'លុប' : 'Delete'}
                  onClick={() => setPendingDeleteChar(char)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDeleteChar)}
        title={isKm ? 'បញ្ជាក់ការលុបតួអង្គ' : 'Delete Character'}
        message={
          pendingDeleteChar
            ? isKm
              ? `លុបតួអង្គ "${pendingDeleteChar.name}" ចេញពីឃ្លាំង?`
              : `Delete "${pendingDeleteChar.name}" from library?`
            : ''
        }
        confirmLabel={isKm ? 'លុប' : 'Delete'}
        cancelLabel={isKm ? 'បោះបង់' : 'Cancel'}
        onCancel={() => setPendingDeleteChar(null)}
        onConfirm={async () => {
          if (!pendingDeleteChar) return;
          await deleteCharacter(pendingDeleteChar.id);
          setPendingDeleteChar(null);
          showToast(isKm ? 'បានលុបតួអង្គ' : 'Character deleted');
        }}
      />
    </div>
  );
}
