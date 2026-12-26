import { useState } from 'react';
import { Dices, Plus, Save, Sparkles } from 'lucide-react';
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

type CreatorTab = 'base' | 'face' | 'hair' | 'outfit' | 'extras';

export function CharacterCreatorPanel() {
  const {
    editingCharacterId,
    draftName,
    draftRole,
    draftConfig,
    setDraftName,
    setDraftRole,
    updateDraftConfig,
    randomizeDraft,
    startNewCharacter,
    saveDraftCharacter,
  } = useCharacterStore();

  const { language, projects, activeProjectId, toggleCharacterInActiveProject, showToast } =
    useProjectStore();
  const isKm = language === 'km';
  const [tab, setTab] = useState<CreatorTab>('base');
  const [saving, setSaving] = useState(false);

  const activeProject = projects.find((p) => p.id === activeProjectId);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = await saveDraftCharacter();
      if (activeProject && !activeProject.characterIds.includes(saved.id)) {
        await toggleCharacterInActiveProject(saved.id);
      }
      showToast(
        isKm
          ? `បានរក្សាទុកតួអង្គ "${saved.name}" ក្នុងឃ្លាំង និងដាក់ចូលរឿង!`
          : `Saved "${saved.name}" to Library & added to project!`
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: CreatorTab; label: string }[] = [
    { id: 'base', label: isKm ? 'មូលដ្ឋាន' : 'Base' },
    { id: 'face', label: isKm ? 'ទឹកមុខ' : 'Face' },
    { id: 'hair', label: isKm ? 'សក់' : 'Hair' },
    { id: 'outfit', label: isKm ? 'សម្លៀកបំពាក់' : 'Outfit' },
    { id: 'extras', label: isKm ? 'គ្រឿងតុបតែង' : 'Extras' },
  ];

  const speciesList: { id: CharacterSpecies; label: string }[] = [
    { id: 'human', label: isKm ? 'ក្មេងតូច' : 'Kid' },
    { id: 'bunny', label: isKm ? 'ទន្សាយ' : 'Bunny' },
    { id: 'bear', label: isKm ? 'ខ្លាឃ្មុំ' : 'Bear' },
    { id: 'cat', label: isKm ? 'កូនឆ្មា' : 'Kitty' },
    { id: 'robot', label: isKm ? 'មនុស្សយន្ត' : 'Bot' },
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
    { id: 'sparkle', label: isKm ? 'ភ្លឺថ្លា' : 'Sparkle' },
    { id: 'wide-cute', label: isKm ? 'ភ្នែកធំ' : 'Wide' },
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
    { id: 'overalls', label: isKm ? 'ខោអៀម' : 'Overalls' },
    { id: 'tshirt-shorts', label: isKm ? 'អាវយឺត' : 'T-Shirt' },
    { id: 'dress-tunic', label: isKm ? 'រ៉ូបខ្លី' : 'Tunic' },
    { id: 'hoodie', label: isKm ? 'អាវរងា' : 'Hoodie' },
    { id: 'explorer-vest', label: isKm ? 'អាវផ្សងព្រេង' : 'Explorer' },
  ];

  const hatStyles: { id: HatStyle; label: string }[] = [
    { id: 'none', label: isKm ? 'គ្មាន' : 'None' },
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
      {/* Header Row: Name + Quick Actions */}
      <div className="creator-top-row">
        <input
          id="char-name-input"
          type="text"
          className="field-input creator-name-input"
          value={draftName}
          maxLength={40}
          placeholder={isKm ? 'ឈ្មោះតួអង្គ...' : 'Character name...'}
          onChange={(e) => setDraftName(e.target.value)}
        />

        <button
          id="char-randomize-btn"
          type="button"
          className="btn btn-soft btn-sm"
          onClick={randomizeDraft}
          title={isKm ? 'បង្កើតចៃដន្យ' : 'Randomize'}
        >
          <Dices size={15} />
          <span>{isKm ? 'ចៃដន្យ' : 'Random'}</span>
        </button>

        {editingCharacterId && (
          <button
            type="button"
            className="btn btn-soft btn-icon"
            style={{ width: 36, height: 36 }}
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
          <span>{isKm ? 'រក្សាទុក' : 'Save'}</span>
        </button>
      </div>

      {/* Category Sub-Tabs */}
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

      {/* Tab Body */}
      <div className="creator-controls">
        {tab === 'base' && (
          <>
            <div className="control-row">
              <span className="control-label">{isKm ? 'ប្រភេទតួអង្គ (Original)' : 'Species'}</span>
              <div className="chip-grid">
                {speciesList.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    className={`option-chip ${draftConfig.species === sp.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ species: sp.id })}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌ស្បែក / រោម' : 'Skin / Fur Tone'}</span>
              <div className="swatch-row">
                {SKIN_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draftConfig.skinColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ skinColor: hex })}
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
                  min={0.85}
                  max={1.22}
                  step={0.02}
                  value={draftConfig.bodyWidth}
                  onChange={(e) => updateDraftConfig({ bodyWidth: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'តួនាទីក្នុងរឿង' : 'Story Role'}</span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 38, fontSize: 13.5 }}
                value={draftRole}
                maxLength={40}
                onChange={(e) => setDraftRole(e.target.value)}
                placeholder={isKm ? 'ឧ. តួឯក, មិត្តភក្តិ, គ្រូ...' : 'e.g. Hero, Best Friend'}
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
                    className={`color-swatch ${draftConfig.eyeColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ eyeColor: hex })}
                    aria-label={hex}
                  />
                ))}
                <button
                  type="button"
                  className={`option-chip ${draftConfig.blushEnabled ? 'active' : ''}`}
                  onClick={() => updateDraftConfig({ blushEnabled: !draftConfig.blushEnabled })}
                >
                  <Sparkles size={13} />
                  <span>{isKm ? 'ថ្ពាល់ក្រហម' : 'Blush'}</span>
                </button>
              </div>
            </div>
          </>
        )}

        {tab === 'hair' && (
          <>
            <div className="control-row">
              <span className="control-label">{isKm ? 'ម៉ូដសក់' : 'Hair Style'}</span>
              <div className="chip-grid">
                {hairStyles.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`option-chip ${draftConfig.hairStyle === h.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ hairStyle: h.id })}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌សក់' : 'Hair Color'}</span>
              <div className="swatch-row">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draftConfig.hairColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ hairColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'outfit' && (
          <>
            <div className="control-row">
              <span className="control-label">{isKm ? 'ម៉ូដសម្លៀកបំពាក់' : 'Outfit Style'}</span>
              <div className="chip-grid">
                {outfitStyles.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`option-chip ${draftConfig.outfitStyle === o.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ outfitStyle: o.id })}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌អាវ / ពណ៌មេ' : 'Primary Color'}</span>
              <div className="swatch-row">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draftConfig.outfitPrimaryColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ outfitPrimaryColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌ខោ / ពណ៌បន្ទាប់' : 'Secondary Color'}</span>
              <div className="swatch-row">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draftConfig.outfitSecondaryColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ outfitSecondaryColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="control-row">
              <span className="control-label">{isKm ? 'ពណ៌ស្បែកជើង' : 'Shoes'}</span>
              <div className="swatch-row">
                {['#FFFFFF', '#FF6B4A', '#F5A623', '#2589F5', '#22B573', '#2D3648'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draftConfig.shoeColor === hex ? 'active' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => updateDraftConfig({ shoeColor: hex })}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'extras' && (
          <>
            <div className="control-row">
              <span className="control-label">{isKm ? 'មួក / គ្រឿងលើក្បាល' : 'Headgear'}</span>
              <div className="chip-grid">
                {hatStyles.map((hat) => (
                  <button
                    key={hat.id}
                    type="button"
                    className={`option-chip ${draftConfig.hatStyle === hat.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ hatStyle: hat.id })}
                  >
                    {hat.label}
                  </button>
                ))}
              </div>
            </div>

            {draftConfig.hatStyle !== 'none' && (
              <div className="control-row">
                <span className="control-label">{isKm ? 'ពណ៌មួក' : 'Hat Color'}</span>
                <div className="swatch-row">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`color-swatch ${draftConfig.hatColor === hex ? 'active' : ''}`}
                      style={{ backgroundColor: hex }}
                      onClick={() => updateDraftConfig({ hatColor: hex })}
                      aria-label={hex}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="control-row">
              <span className="control-label">{isKm ? 'វ៉ែនតា & កាតាប' : 'Glasses & Backpack'}</span>
              <div className="chip-grid">
                {glassesStyles.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`option-chip ${draftConfig.glassesStyle === g.id ? 'active' : ''}`}
                    onClick={() => updateDraftConfig({ glassesStyle: g.id })}
                  >
                    {g.label}
                  </button>
                ))}
                <button
                  type="button"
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
