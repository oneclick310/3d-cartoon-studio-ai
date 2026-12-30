import { useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Copy,
  Dices,
  ImagePlus,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useCharacterStore } from '../../store/useCharacterStore';
import { useProjectStore } from '../../store/useProjectStore';
import { COLOR_SWATCHES, SKIN_PALETTE } from '../../data/starterCharacters';
import type {
  CharacterExpression,
  CharacterSpecies,
  EyeStyle,
  GlassesStyle,
  HairStyle,
  HatStyle,
  OutfitStyle,
} from '../../types/character';

type CreatorTab = 'base' | 'identity' | 'consistency' | 'face' | 'outfit';

interface CharacterCreatorPanelProps {
  webglCanvas?: HTMLCanvasElement | null;
}

export function CharacterCreatorPanel({ webglCanvas }: CharacterCreatorPanelProps) {
  const {
    characters,
    editingCharacterId,
    draftName,
    draftRole,
    draftConfig,
    draftProfile,
    setDraftName,
    setDraftRole,
    updateDraftConfig,
    updateDraftProfile,
    rebuildDraftMasterPrompt,
    randomizeDraft,
    startNewCharacter,
    saveDraftCharacter,
    toggleLockCharacter,
  } = useCharacterStore();

  const {
    language,
    projects,
    activeProjectId,
    toggleCharacterInActiveProject,
    rebuildAllScenePrompts,
    showToast,
  } = useProjectStore();

  const isKm = language === 'km';
  const [tab, setTab] = useState<CreatorTab>('base');
  const [saving, setSaving] = useState(false);
  const refImgInputRef = useRef<HTMLInputElement>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const isLocked = draftProfile.isLocked;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = await saveDraftCharacter(activeProject?.visualStyle);
      if (activeProject && !activeProject.characterIds.includes(saved.id)) {
        await toggleCharacterInActiveProject(saved.id);
      }
      // Sync updated character design into all project scene prompts automatically!
      const updatedList = [
        saved,
        ...characters.filter((c) => c.id !== saved.id),
      ];
      await rebuildAllScenePrompts(updatedList);
      showToast(
        isKm
          ? `បានរក្សាទុក "${saved.name}" និងធ្វើបច្ចុប្បន្នភាព Prompts គ្រប់ឈុត!`
          : `Saved "${saved.name}" & synced consistent prompts across all scenes!`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCapture3DSnapshot = () => {
    if (!webglCanvas) {
      showToast(isKm ? 'ឆាក 3D មិនទាន់រួចរាល់ទេ' : '3D stage canvas not ready');
      return;
    }
    try {
      const dataUrl = webglCanvas.toDataURL('image/jpeg', 0.85);
      updateDraftProfile({ referenceImageDataUrl: dataUrl });
      showToast(
        isKm ? 'បានថតរូប 3D ជា Reference Image!' : 'Captured 3D Reference Image!'
      );
    } catch {
      showToast(isKm ? 'មិនអាចថតរូប Canvas បានទេ' : 'Could not capture 3D snapshot');
    }
  };

  const handleUploadRefImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(isKm ? 'សូមជ្រើសឯកសាររូបភាព PNG/JPG/WebP' : 'Please choose an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast(isKm ? 'រូបភាពធំជាង 5MB' : 'Image exceeds 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDraftProfile({ referenceImageDataUrl: reader.result });
        showToast(isKm ? 'បានបន្ថែមរូបភាពយោង (Reference Image)!' : 'Reference image uploaded!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyMasterPrompt = async () => {
    if (!draftProfile.masterPrompt.trim()) {
      rebuildDraftMasterPrompt(activeProject?.visualStyle);
    }
    const text = useCharacterStore.getState().draftProfile.masterPrompt;
    try {
      await navigator.clipboard.writeText(text);
      showToast(isKm ? 'បានចម្លង Master Character Prompt!' : 'Master Character Prompt copied!');
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ' : 'Clipboard blocked');
    }
  };

  const tabs: { id: CreatorTab; label: string }[] = [
    { id: 'base', label: isKm ? 'រូបរាង 3D' : '3D Base' },
    { id: 'identity', label: isKm ? 'អត្តសញ្ញាណ & សំឡេង' : 'Identity & Bio' },
    { id: 'consistency', label: isKm ? '🔒 Master Prompt' : '🔒 Consistency' },
    { id: 'face', label: isKm ? 'ទឹកមុខ & សក់' : 'Face & Hair' },
    { id: 'outfit', label: isKm ? 'សម្លៀកបំពាក់ & គ្រឿង' : 'Outfit & Extras' },
  ];

  const speciesList: { id: CharacterSpecies; label: string }[] = [
    { id: 'parrot', label: isKm ? '🦜 សេក (Parrot)' : '🦜 Parrot' },
    { id: 'bird', label: isKm ? '🐦 បក្សី' : '🐦 Bird' },
    { id: 'human', label: isKm ? '🧒 មនុស្សតុក្កតា' : '🧒 Human' },
    { id: 'cat', label: isKm ? '🐱 ឆ្មា' : '🐱 Cat' },
    { id: 'dog', label: isKm ? '🐶 ឆ្កែ' : '🐶 Dog' },
    { id: 'bunny', label: isKm ? '🐰 ទន្សាយ' : '🐰 Bunny' },
    { id: 'bear', label: isKm ? '🐻 ខ្លាឃ្មុំ' : '🐻 Bear' },
    { id: 'fantasy', label: isKm ? '🐉 សត្វវេទមន្ត' : '🐉 Fantasy' },
    { id: 'robot', label: isKm ? '🤖 មនុស្សយន្ត' : '🤖 Robot' },
  ];

  const expressions: { id: CharacterExpression; label: string }[] = [
    { id: 'happy', label: isKm ? '😊 ញញឹម' : '😊 Happy' },
    { id: 'excited', label: isKm ? '😄 រីករាយ' : '😄 Excited' },
    { id: 'surprised', label: isKm ? '😮 ភ្ញាក់ផ្អើល' : '😮 Surprised' },
    { id: 'shy', label: isKm ? '☺️ អៀន' : '☺️ Shy' },
    { id: 'sad', label: isKm ? '😢 ក្រៀមក្រំ' : '😢 Sad' },
    { id: 'angry', label: isKm ? '😠 ខឹង' : '😠 Angry' },
  ];

  const eyeStyles: { id: EyeStyle; label: string }[] = [
    { id: 'wide-cute', label: isKm ? 'ភ្នែកធំគួរឱ្យស្រឡាញ់' : 'Wide Cute' },
    { id: 'sparkle', label: isKm ? 'ភ្លឺថ្លា' : 'Sparkle' },
    { id: 'happy-arc', label: isKm ? 'ភ្នែកសើច' : 'Smiling' },
    { id: 'chill', label: isKm ? 'ស្ងប់ស្ងាត់' : 'Chill' },
  ];

  const hairStyles: { id: HairStyle; label: string }[] = [
    { id: 'none', label: isKm ? 'គ្មាន' : 'None' },
    { id: 'bob-puff', label: isKm ? 'ខ្លីមូល' : 'Bob' },
    { id: 'twin-puffs', label: isKm ? 'ចងសងខាង' : 'Twin Puffs' },
    { id: 'spiky-tuft', label: isKm ? 'បះតូច' : 'Spiky' },
    { id: 'curly-cloud', label: isKm ? 'រួញពពក' : 'Curly' },
    { id: 'side-sweep', label: isKm ? 'វែកចំហៀង' : 'Sweep' },
  ];

  const outfitStyles: { id: OutfitStyle; label: string }[] = [
    { id: 'khmer-funeral-white', label: isKm ? '🕯️ អាវសបុណ្យសព' : '🕯️ Khmer White' },
    { id: 'khmer-krama', label: isKm ? '🧣 អាវ+ក្រមាខ្មែរ' : '🧣 Khmer Krama' },
    { id: 'khmer-sampot', label: isKm ? '👘 អាវ+សំពត់ខ្មែរ' : '👘 Khmer Sampot' },
    { id: 'tshirt-shorts', label: isKm ? 'អាវយឺត' : 'T-Shirt' },
    { id: 'overalls', label: isKm ? 'ខោអៀម' : 'Overalls' },
    { id: 'dress-tunic', label: isKm ? 'រ៉ូបខ្លី' : 'Tunic' },
    { id: 'hoodie', label: isKm ? 'អាវរងា' : 'Hoodie' },
    { id: 'explorer-vest', label: isKm ? 'អាវផ្សងព្រេង' : 'Explorer' },
  ];

  const hatStyles: { id: HatStyle; label: string }[] = [
    { id: 'none', label: isKm ? 'គ្មាន' : 'None' },
    { id: 'mourning-band', label: isKm ? '🤍 ក្រណាត់សរុំក្បាល' : '🤍 Mourning Band' },
    { id: 'sun-hat', label: isKm ? 'មួកថ្ងៃ' : 'Sun Hat' },
    { id: 'beanie', label: isKm ? 'មួកចាក់' : 'Beanie' },
    { id: 'crown-star', label: isKm ? 'មកុដ' : 'Crown' },
    { id: 'ribbon-bow', label: isKm ? 'បូ' : 'Bow' },
  ];

  const glassesStyles: { id: GlassesStyle; label: string }[] = [
    { id: 'none', label: isKm ? 'គ្មាន' : 'None' },
    { id: 'round', label: isKm ? 'វ៉ែនតាមូល' : 'Round' },
    { id: 'star-shades', label: isKm ? 'វ៉ែនតាខ្មៅ' : 'Shades' },
  ];

  return (
    <div className="creator-panel">
      {/* Header Row: Name + Lock + Random + Save */}
      <div className="creator-top-row" style={{ flexWrap: 'wrap' }}>
        <input
          id="char-name-input"
          type="text"
          className="field-input creator-name-input"
          value={draftName}
          maxLength={60}
          disabled={isLocked}
          placeholder={isKm ? 'ឈ្មោះតួអង្គ...' : 'Character name...'}
          onChange={(e) => setDraftName(e.target.value)}
        />

        <button
          id="char-lock-btn"
          type="button"
          className={`btn btn-sm ${isLocked ? 'btn-primary' : 'btn-soft'}`}
          style={isLocked ? { background: 'var(--accent-leaf)' } : undefined}
          onClick={async () => {
            if (editingCharacterId) {
              const locked = await toggleLockCharacter(editingCharacterId);
              showToast(
                locked
                  ? isKm
                    ? '🔒 បានចាក់សោការរចនាតួអង្គ! គ្រប់ឈុតនឹងរក្សារូបរាងដូចគ្នា ១០០%'
                    : '🔒 Character Design Locked for strict scene consistency!'
                  : isKm
                    ? '🔓 បានដោះសោ — អាចកែសម្រួលតួអង្គបាន'
                    : '🔓 Character unlocked for editing'
              );
            } else {
              updateDraftProfile({ isLocked: !isLocked });
            }
          }}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          <span>{isLocked ? (isKm ? 'ចាក់សោ' : 'Locked') : isKm ? 'ដោះសោ' : 'Unlocked'}</span>
        </button>

        <button
          id="char-randomize-btn"
          type="button"
          className="btn btn-soft btn-sm"
          disabled={isLocked}
          onClick={randomizeDraft}
          title={isKm ? 'បង្កើតចៃដន្យ' : 'Randomize'}
        >
          <Dices size={15} />
        </button>

        {editingCharacterId && (
          <button
            type="button"
            className="btn btn-soft btn-icon"
            style={{ width: 34, height: 34 }}
            onClick={startNewCharacter}
            title={isKm ? 'បង្កើតតួអង្គថ្មី' : 'New Character'}
          >
            <Plus size={16} />
          </button>
        )}

        <button
          id="char-save-btn"
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => void handleSave()}
          disabled={saving}
        >
          <Save size={15} />
          <span>{isKm ? 'រក្សាទុក & Sync' : 'Save & Sync'}</span>
        </button>
      </div>

      {isLocked && (
        <div
          className="surface-inline-box"
          style={{
            background: 'var(--accent-leaf-soft)',
            borderColor: 'rgba(30,166,109,0.35)',
            fontSize: 12,
            color: '#115e3d',
            padding: '7px 10px',
          }}
        >
          <Lock size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
          {isKm
            ? 'ការរចនាតួអង្គត្រូវបានចាក់សោ (Design Locked) ដើម្បីការពារការផ្លាស់ប្តូរពណ៌ និងរូបរាងចៃដន្យ។ ចុចប៊ូតុង "ចាក់សោ" ដើម្បីដោះសោកែសម្រួល។'
            : 'Design is LOCKED to prevent accidental changes to colors, clothes, or proportions between scenes. Click "Locked" to unlock for edits.'}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="pill-tabs" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`pill-tab ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="creator-controls">
        {tab === 'base' && (
          <>
            <div className="control-row">
              <span className="control-label">
                {isKm ? 'ប្រភេទតួអង្គ (Species)' : 'Character Species'}
              </span>
              <div className="chip-grid">
                {speciesList.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.species === sp.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ species: sp.id })}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">
                {isKm ? 'ពណ៌មេ (រោម / ស្បែក)' : 'Main Color (Feathers / Skin / Fur)'}
              </span>
              <div className="swatch-row">
                {SKIN_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    disabled={isLocked}
                    className={`color-swatch ${draftConfig.skinColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ skinColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">
                {isKm ? 'ពណ៌ទី ២ (ទ្រូង / ត្រចៀក / លម្អ)' : 'Secondary Color (Chest / Ears / Trim)'}
              </span>
              <div className="swatch-row">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    disabled={isLocked}
                    className={`color-swatch ${draftConfig.secondaryFurColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ secondaryFurColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="slider-grid">
              <label className="slider-item">
                <span>
                  {isKm ? 'ទំហំក្បាល' : 'Head'}: {Math.round(draftConfig.headScale * 100)}%
                </span>
                <input
                  type="range"
                  disabled={isLocked}
                  min={0.85}
                  max={1.28}
                  step={0.02}
                  value={draftConfig.headScale}
                  onChange={(e) => updateDraftConfig({ headScale: Number(e.target.value) })}
                />
              </label>

              <label className="slider-item">
                <span>
                  {isKm ? 'កម្ពស់ខ្លួន' : 'Height'}: {Math.round(draftConfig.bodyHeight * 100)}%
                </span>
                <input
                  type="range"
                  disabled={isLocked}
                  min={0.82}
                  max={1.22}
                  step={0.02}
                  value={draftConfig.bodyHeight}
                  onChange={(e) => updateDraftConfig({ bodyHeight: Number(e.target.value) })}
                />
              </label>

              <label className="slider-item">
                <span>
                  {isKm ? 'ទំហំខ្លួន' : 'Width'}: {Math.round(draftConfig.bodyWidth * 100)}%
                </span>
                <input
                  type="range"
                  disabled={isLocked}
                  min={0.85}
                  max={1.22}
                  step={0.02}
                  value={draftConfig.bodyWidth}
                  onChange={(e) => updateDraftConfig({ bodyWidth: Number(e.target.value) })}
                />
              </label>
            </div>
          </>
        )}

        {tab === 'identity' && (
          <>
            <div className="form-grid-2">
              <label className="control-row">
                <span className="control-label">{isKm ? 'តួនាទី (Role)' : 'Story Role'}</span>
                <input
                  type="text"
                  disabled={isLocked}
                  className="field-input"
                  style={{ minHeight: 36, fontSize: 13 }}
                  value={draftRole}
                  onChange={(e) => setDraftRole(e.target.value)}
                />
              </label>

              <label className="control-row">
                <span className="control-label">{isKm ? 'អាយុ / រូបរាងវ័យ' : 'Age Appearance'}</span>
                <input
                  type="text"
                  disabled={isLocked}
                  className="field-input"
                  style={{ minHeight: 36, fontSize: 13 }}
                  value={draftProfile.ageAppearance}
                  onChange={(e) => updateDraftProfile({ ageAppearance: e.target.value })}
                />
              </label>
            </div>

            <label className="control-row">
              <span className="control-label">{isKm ? 'បុគ្គលិកលក្ខណៈ (Personality)' : 'Personality'}</span>
              <input
                type="text"
                disabled={isLocked}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={draftProfile.personality}
                onChange={(e) => updateDraftProfile({ personality: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'រូបរាងកាយ (Body Shape)' : 'Body Shape & Proportions'}</span>
              <input
                type="text"
                disabled={isLocked}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={draftProfile.bodyShape}
                onChange={(e) => updateDraftProfile({ bodyShape: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'ការពិពណ៌នាពណ៌សម្គាល់ (Color Palette)' : 'Signature Colors'}</span>
              <input
                type="text"
                disabled={isLocked}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={draftProfile.colorDescription}
                onChange={(e) => updateDraftProfile({ colorDescription: e.target.value })}
              />
            </label>

            <div className="form-grid-2">
              <label className="control-row">
                <span className="control-label">{isKm ? 'សម្លៀកបំពាក់ / រោម' : 'Clothing / Plumage'}</span>
                <input
                  type="text"
                  disabled={isLocked}
                  className="field-input"
                  style={{ minHeight: 36, fontSize: 13 }}
                  value={draftProfile.clothing}
                  onChange={(e) => updateDraftProfile({ clothing: e.target.value })}
                />
              </label>

              <label className="control-row">
                <span className="control-label">{isKm ? 'គ្រឿងតុបតែង' : 'Accessories'}</span>
                <input
                  type="text"
                  disabled={isLocked}
                  className="field-input"
                  style={{ minHeight: 36, fontSize: 13 }}
                  value={draftProfile.accessories}
                  onChange={(e) => updateDraftProfile({ accessories: e.target.value })}
                />
              </label>
            </div>

            <label className="control-row">
              <span className="control-label">{isKm ? 'លក្ខណៈមុខ (Facial Features)' : 'Facial Features'}</span>
              <input
                type="text"
                disabled={isLocked}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={draftProfile.facialFeatures}
                onChange={(e) => updateDraftProfile({ facialFeatures: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'លក្ខណៈសំឡេង (Voice Description)' : 'Voice Description'}</span>
              <input
                type="text"
                disabled={isLocked}
                className="field-input"
                style={{ minHeight: 36, fontSize: 13 }}
                value={draftProfile.voiceDescription}
                onChange={(e) => updateDraftProfile({ voiceDescription: e.target.value })}
              />
            </label>

            <label className="control-row">
              <span className="control-label">{isKm ? 'ប្រវត្តិតួអង្គ (Backstory)' : 'Character Backstory'}</span>
              <textarea
                disabled={isLocked}
                className="field-textarea"
                style={{ minHeight: 58, fontSize: 13 }}
                value={draftProfile.backstory}
                onChange={(e) => updateDraftProfile({ backstory: e.target.value })}
              />
            </label>
          </>
        )}

        {tab === 'consistency' && (
          <>
            <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="section-header" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: 13 }}>
                    {isKm ? 'ប្រព័ន្ធរក្សាមុខតួអង្គដូចគ្នា (Character Consistency Sheet)' : 'Character Consistency Reference'}
                  </strong>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    ID: <code>{editingCharacterId || 'unsaved-draft'}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={handleCapture3DSnapshot}
                  >
                    <Camera size={13} />
                    <span>{isKm ? 'ថត 3D' : 'Capture 3D'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => refImgInputRef.current?.click()}
                  >
                    <ImagePlus size={13} />
                    <span>{isKm ? 'Upload រូប' : 'Upload Ref'}</span>
                  </button>
                  <input
                    ref={refImgInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleUploadRefImage}
                  />
                </div>
              </div>

              {draftProfile.referenceImageDataUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={draftProfile.referenceImageDataUrl}
                    alt={draftName}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 12,
                      objectFit: 'cover',
                      border: '1px solid var(--border-strong)',
                    }}
                  />
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>{isKm ? 'រូបភាពយោង (Reference Image)' : 'Reference Image Saved'}</strong>
                    <div>{isKm ? 'ប្រើសម្រាប់ប្រៀបធៀប និងបង្ហាញក្នុង Character Library' : 'Stored in your Character Reference Library'}</div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                  {isKm ? 'ពណ៌សម្គាល់៖' : 'Palette:'}
                </span>
                {draftProfile.colorPalette.map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    className="badge badge-neutral"
                    style={{ gap: 5 }}
                  >
                    <span
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        background: hex,
                        border: '1px solid rgba(0,0,0,0.2)',
                      }}
                    />
                    {hex}
                  </span>
                ))}
              </div>
            </div>

            <div className="control-row">
              <div className="section-header">
                <span className="control-label">
                  {isKm ? 'Reusable Master Image Prompt (ចម្លងប្រើគ្រប់ឈុត)' : 'Reusable Master Image Prompt'}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                    disabled={isLocked}
                    onClick={() => {
                      rebuildDraftMasterPrompt(activeProject?.visualStyle);
                      showToast(isKm ? 'បានបង្កើត Master Prompt ថ្មី!' : 'Rebuilt Master Prompt!');
                    }}
                  >
                    <RefreshCw size={12} />
                    <span>{isKm ? 'បង្កើតឡើងវិញ' : 'Rebuild'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ minHeight: 28, padding: '0 9px', fontSize: 11.5 }}
                    onClick={() => void handleCopyMasterPrompt()}
                  >
                    <Copy size={12} />
                    <span>{isKm ? 'ចម្លង Prompt' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <textarea
                disabled={isLocked}
                className="field-textarea"
                style={{ minHeight: 96, fontSize: 12.5, fontFamily: 'var(--font-mono)' }}
                value={draftProfile.masterPrompt}
                onChange={(e) => updateDraftProfile({ masterPrompt: e.target.value })}
              />
            </div>
          </>
        )}

        {tab === 'face' && (
          <>
            <div className="control-row">
              <span className="control-label">{isKm ? 'ទឹកមុខ (Expression)' : 'Expression'}</span>
              <div className="chip-grid">
                {expressions.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.expression === exp.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ expression: exp.id })}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'រចនាបថភ្នែក' : 'Eye Style'}</span>
              <div className="chip-grid">
                {eyeStyles.map((eye) => (
                  <button
                    key={eye.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.eyeStyle === eye.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ eyeStyle: eye.id })}
                  >
                    {eye.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌ភ្នែក & ថ្ពាល់ក្រហម' : 'Eye Color & Blush'}</span>
              <div className="swatch-row">
                {['#231C18', '#25569B', '#1F6B4E', '#6B3E26', '#8E3A59'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    disabled={isLocked}
                    className={`color-swatch ${draftConfig.eyeColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ eyeColor: hex })}
                    aria-label={hex}
                  />
                ))}
                <button
                  type="button"
                  disabled={isLocked}
                  className={`option-chip ${draftConfig.blushEnabled ? 'active' : ''}`}
                  onClick={() => updateDraftConfig({ blushEnabled: !draftConfig.blushEnabled })}
                >
                  <Sparkles size={13} />
                  <span>{isKm ? 'ថ្ពាល់ក្រហម' : 'Blush'}</span>
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  className={`option-chip ${draftConfig.hasMustache ? 'active' : ''}`}
                  onClick={() => updateDraftConfig({ hasMustache: !draftConfig.hasMustache })}
                >
                  <span>{isKm ? '🧔 ពុកមាត់' : '🧔 Mustache'}</span>
                </button>
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ម៉ូដសក់' : 'Hair Style'}</span>
              <div className="chip-grid">
                {hairStyles.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.hairStyle === h.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ hairStyle: h.id })}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'outfit' && (
          <>
            <div className="control-row">
              <span className="control-label">
                {draftConfig.species === 'parrot' || draftConfig.species === 'bird'
                  ? isKm
                    ? 'ពណ៌ចំពុះ (Beak Color)'
                    : 'Beak Color'
                  : isKm
                    ? 'ម៉ូដសម្លៀកបំពាក់ & ពណ៌អាវ'
                    : 'Outfit Style & Primary Color'}
              </span>
              {draftConfig.species !== 'parrot' && draftConfig.species !== 'bird' && (
                <div className="chip-grid" style={{ marginBottom: 6 }}>
                  {outfitStyles.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      disabled={isLocked}
                      className={`option-chip ${draftConfig.outfitStyle === o.id ? 'active' : ''}`}
                      onClick={() => updateDraftConfig({ outfitStyle: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="swatch-row">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    disabled={isLocked}
                    className={`color-swatch ${draftConfig.outfitPrimaryColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ outfitPrimaryColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'មួក & គ្រឿងតុបតែង' : 'Headgear & Accessories'}</span>
              <div className="chip-grid">
                {hatStyles.map((hat) => (
                  <button
                    key={hat.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.hatStyle === hat.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ hatStyle: hat.id })}
                  >
                    {hat.label}
                  </button>
                ))}
                {glassesStyles.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    disabled={isLocked}
                    className={`option-chip ${draftConfig.glassesStyle === g.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ glassesStyle: g.id })}
                  >
                    {g.label}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isLocked}
                  className={`option-chip ${draftConfig.hasBackpack ? 'active' : ''}`}
                  onClick={() => updateDraftConfig({ hasBackpack: !draftConfig.hasBackpack })}
                >
                  {isKm ? '🎒 កាតាបស្ពាយ' : '🎒 Backpack'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
