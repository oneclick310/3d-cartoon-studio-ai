import { useState } from 'react';
import { Moon, Plus, Sun, Sunrise, Sunset, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import type {
  EnvironmentPresetId,
  PropTypeId,
  SceneItem,
  TimeOfDay,
} from '../../types/project';

interface EnvironmentCreatorPanelProps {
  scene: SceneItem;
}

export function EnvironmentCreatorPanel({ scene }: EnvironmentCreatorPanelProps) {
  const {
    language,
    selectedPropId,
    setSelectedPropId,
    updateActiveScene,
    addPropToActiveScene,
    updatePropInActiveScene,
    deletePropFromActiveScene,
    showToast,
  } = useProjectStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'world' | 'props'>('world');

  const worlds: { id: EnvironmentPresetId; label: string }[] = [
    { id: 'khmer-funeral-village', label: isKm ? '🕯️ រោងបុណ្យភូមិខ្មែរ' : '🕯️ Khmer Funeral' },
    { id: 'khmer-night-well', label: isKm ? '🪣 អណ្ដូងទឹកពេលយប់' : '🪣 Night Well' },
    { id: 'sunny-meadow', label: isKm ? '🌿 វាលស្មៅ' : '🌿 Meadow' },
    { id: 'cozy-village', label: isKm ? '🏡 ភូមិកក់ក្តៅ' : '🏡 Village' },
    { id: 'magic-forest', label: isKm ? '🌲 ព្រៃវេទមន្ត' : '🌲 Forest' },
    { id: 'bedroom-studio', label: isKm ? '🛏️ បន្ទប់គេង' : '🛏️ Bedroom' },
    { id: 'sunny-beach', label: isKm ? '🏖️ ឆ្នេរសមុទ្រ' : '🏖️ Beach' },
    { id: 'classroom', label: isKm ? '🏫 ថ្នាក់រៀន' : '🏫 Classroom' },
  ];

  const times: { id: TimeOfDay; label: string; icon: typeof Sun }[] = [
    { id: 'morning', label: isKm ? 'ព្រឹក' : 'Morning', icon: Sunrise },
    { id: 'day', label: isKm ? 'ថ្ងៃ' : 'Day', icon: Sun },
    { id: 'sunset', label: isKm ? 'ល្ងាច' : 'Sunset', icon: Sunset },
    { id: 'night', label: isKm ? 'យប់' : 'Night', icon: Moon },
  ];

  const propCatalog: { id: PropTypeId; label: string }[] = [
    { id: 'loudspeaker-pole', label: isKm ? '📢 មេក្រូបង្គោលឫស្សី' : '📢 Loudspeaker' },
    { id: 'khmer-coffin', label: isKm ? '🕯️ ក្ដារមឈូសខ្មែរ' : '🕯️ Khmer Coffin' },
    { id: 'village-well', label: isKm ? '🪣 អណ្ដូងទឹកភូមិ' : '🪣 Village Well' },
    { id: 'stilt-house', label: isKm ? '🏚️ ផ្ទះឈើខ្មែរ' : '🏚️ Stilt House' },
    { id: 'tamarind-tree', label: isKm ? '🌳 ដើមអម្ពិលយប់' : '🌳 Night Tree' },
    { id: 'woven-mat', label: isKm ? '🧺 កន្ទេលខ្មែរ' : '🧺 Woven Mat' },
    { id: 'cottage', label: isKm ? '🏠 ផ្ទះតូច' : '🏠 Cottage' },
    { id: 'round-tree', label: isKm ? '🌳 ដើមឈើ' : '🌳 Tree' },
    { id: 'pine-tree', label: isKm ? '🌲 ដើមស្រល់' : '🌲 Pine' },
    { id: 'flowers', label: isKm ? '🌸 ផ្កា' : '🌸 Flowers' },
    { id: 'bench', label: isKm ? '🪑 កៅអីឈើ' : '🪑 Bench' },
    { id: 'campfire', label: isKm ? '🔥 ភ្លើងជំរំ' : '🔥 Campfire' },
    { id: 'table-set', label: isKm ? '☕ តុ' : '☕ Table' },
    { id: 'street-lamp', label: isKm ? '💡 បង្គោលភ្លើង' : '💡 Lamp' },
    { id: 'rock', label: isKm ? '🪨 ថ្ម' : '🪨 Rocks' },
    { id: 'gift-box', label: isKm ? '🎁 កាដូ' : '🎁 Gift' },
  ];

  const selectedProp = scene.props.find((p) => p.id === selectedPropId) ?? null;

  return (
    <div className="creator-panel">
      <div className="pill-tabs" role="tablist">
        <button
          type="button"
          className={`pill-tab ${subTab === 'world' ? 'active' : ''}`}
          onClick={() => setSubTab('world')}
        >
          {isKm ? 'បរិយាកាស & ពន្លឺ' : 'World & Lighting'}
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'props' ? 'active' : ''}`}
          onClick={() => setSubTab('props')}
        >
          {isKm ? `វត្ថុតុបតែង (${scene.props.length})` : `3D Props (${scene.props.length})`}
        </button>
      </div>

      {subTab === 'world' ? (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">{isKm ? 'ជ្រើសទីតាំងឆាក 3D' : '3D Environment World'}</span>
            <div className="chip-grid">
              {worlds.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`option-chip ${scene.environmentPreset === w.id ? 'active' : ''}`}
                  onClick={() =>
                    void updateActiveScene({
                      environmentPreset: w.id,
                      ...(w.id === 'khmer-funeral-village' || w.id === 'khmer-night-well'
                        ? { timeOfDay: 'night' }
                        : {}),
                    })
                  }
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-row">
            <span className="control-label">{isKm ? 'ពេលវេលា និងពន្លឺមេឃ' : 'Time of Day & Sky'}</span>
            <div className="chip-grid">
              {times.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`option-chip ${scene.timeOfDay === id ? 'active' : ''}`}
                  onClick={() => void updateActiveScene({ timeOfDay: id })}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">{isKm ? 'ចុចបន្ថែមវត្ថុចូលឆាក' : 'Tap to Add 3D Prop'}</span>
            <div className="chip-grid">
              {propCatalog.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="option-chip"
                  onClick={async () => {
                    await addPropToActiveScene(item.id);
                    showToast(
                      isKm ? `បានបន្ថែម ${item.label} ចូលឆាក` : `Added ${item.label} to scene`
                    );
                  }}
                >
                  <Plus size={12} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {scene.props.length > 0 && (
            <div className="control-row">
              <span className="control-label">
                {isKm ? 'វត្ថុក្នុងឈុតនេះ (ចុចដើម្បីរំកិល)' : 'Placed Props (Tap to Move)'}
              </span>
              <div className="chip-grid">
                {scene.props.map((pr, idx) => (
                  <button
                    key={pr.id}
                    type="button"
                    className={`option-chip ${selectedPropId === pr.id ? 'active' : ''}`}
                    onClick={() => setSelectedPropId(pr.id)}
                  >
                    #{idx + 1} {pr.type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedProp && (
            <div className="surface-inline-box">
              <div className="section-header" style={{ marginBottom: 6 }}>
                <strong style={{ fontSize: 13 }}>
                  {isKm ? `កែសម្រួលវត្ថុ៖ ${selectedProp.type}` : `Edit Prop: ${selectedProp.type}`}
                </strong>
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px' }}
                  onClick={() => void deletePropFromActiveScene(selectedProp.id)}
                >
                  <Trash2 size={13} />
                  <span>{isKm ? 'លុប' : 'Remove'}</span>
                </button>
              </div>
              <div className="slider-grid">
                <label className="slider-item">
                  <span>X: {selectedProp.x.toFixed(1)}</span>
                  <input
                    type="range"
                    min={-3.6}
                    max={3.6}
                    step={0.1}
                    value={selectedProp.x}
                    onChange={(e) =>
                      void updatePropInActiveScene(selectedProp.id, {
                        x: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label className="slider-item">
                  <span>Z: {selectedProp.z.toFixed(1)}</span>
                  <input
                    type="range"
                    min={-3.4}
                    max={2.6}
                    step={0.1}
                    value={selectedProp.z}
                    onChange={(e) =>
                      void updatePropInActiveScene(selectedProp.id, {
                        z: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label className="slider-item">
                  <span>{isKm ? 'ទំហំ' : 'Scale'}: {selectedProp.scale.toFixed(1)}x</span>
                  <input
                    type="range"
                    min={0.5}
                    max={1.8}
                    step={0.1}
                    value={selectedProp.scale}
                    onChange={(e) =>
                      void updatePropInActiveScene(selectedProp.id, {
                        scale: Number(e.target.value),
                      })
                    }
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
