import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  AspectRatio,
  ProjectCreateInput,
  RenderVisualMode,
  VideoResolution,
} from '../../types/project';
import type { TranslationSet } from '../../i18n/translations';
import { useSettingsStore } from '../../store/useSettingsStore';
import { KHMER_TOON_3D_STYLE } from '../../engine/prompts/promptEngine';

interface CreateProjectModalProps {
  t: TranslationSet;
  onClose: () => void;
  onCreate: (input: ProjectCreateInput) => Promise<void>;
}

export function CreateProjectModal({ t, onClose, onCreate }: CreateProjectModalProps) {
  const { settings } = useSettingsStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [renderStyle, setRenderStyle] = useState<RenderVisualMode>('khmer-toon-3d');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(settings.defaultAspectRatio);
  const [resolution, setResolution] = useState<VideoResolution>(settings.defaultResolution);
  const [targetMinutes, setTargetMinutes] = useState<number>(settings.defaultVideoDuration);
  const [submitting, setSubmitting] = useState(false);

  const isKm = t.fieldTitle.includes('រឿង');

  const formatDurationLabel = (mins: number) => {
    if (mins < 60) return isKm ? `${mins} នាទី` : `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h (${mins} min)` : `${h}h ${m}m (${mins} min)`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim(),
        aspectRatio,
        resolution,
        targetMinutes,
        renderStyle,
        visualStyle:
          renderStyle === 'khmer-toon-3d'
            ? KHMER_TOON_3D_STYLE
            : settings.defaultCartoonStyle,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-new-project-title"
    >
      <form className="modal-sheet" onSubmit={handleSubmit}>
        <div className="panel-handle" aria-hidden="true" />
        <div className="modal-header">
          <h2 id="modal-new-project-title" className="modal-title">
            {t.modalNewTitle}
          </h2>
          <button
            type="button"
            className="btn btn-soft btn-icon"
            onClick={onClose}
            aria-label={t.cancel}
          >
            <X size={20} />
          </button>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="project-title-input">
            {t.fieldTitle}
          </label>
          <input
            id="project-title-input"
            className="field-input"
            type="text"
            required
            maxLength={200}
            placeholder={t.fieldTitlePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="field-group">
          <span className="field-label">
            {isKm ? 'ស្ទីលរូបភាព 3D (3D Visual Style)' : '3D Visual Style'}
          </span>
          <div className="segmented-control segmented-2">
            <button
              type="button"
              className={`segment-option ${renderStyle === 'khmer-toon-3d' ? 'active' : ''}`}
              onClick={() => setRenderStyle('khmer-toon-3d')}
            >
              <span>🕯️ Khmer Toon 3D</span>
              <small>{isKm ? 'ស៊ុមខ្មៅច្បាស់ · រឿងខ្មែរ/រន្ធត់' : 'Ink Outlines · Khmer Night'}</small>
            </button>
            <button
              type="button"
              className={`segment-option ${renderStyle === 'cute-3d' ? 'active' : ''}`}
              onClick={() => setRenderStyle('cute-3d')}
            >
              <span>🎨 Cute 3D Cartoon</span>
              <small>{isKm ? 'ភ្លឺស្រស់ស្អាត · រឿងកុមារ' : 'Bright · Kids / Family'}</small>
            </button>
          </div>
        </div>

        <div className="field-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="field-label" htmlFor="project-desc-input">
              {t.fieldDesc}
            </label>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {description.length.toLocaleString()} {isKm ? 'តួអក្សរ' : 'chars'}
            </span>
          </div>
          <textarea
            id="project-desc-input"
            className="field-textarea"
            style={{ minHeight: 96, maxHeight: 240 }}
            placeholder={t.fieldDescPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="field-group">
          <span className="field-label">{t.fieldAspect}</span>
          <div className="segmented-control segmented-3">
            {(
              [
                { value: '16:9', hint: t.aspect169 },
                { value: '9:16', hint: t.aspect916 },
                { value: '1:1', hint: t.aspect11 },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segment-option ${aspectRatio === opt.value ? 'active' : ''}`}
                onClick={() => setAspectRatio(opt.value)}
              >
                <span>{opt.value}</span>
                <small>{opt.hint}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">{t.fieldResolution}</span>
          <div className="segmented-control segmented-2">
            <button
              type="button"
              className={`segment-option ${resolution === '720p' ? 'active' : ''}`}
              onClick={() => setResolution('720p')}
            >
              <span>720p HD</span>
              <small>{t.res720Hint}</small>
            </button>
            <button
              type="button"
              className={`segment-option ${resolution === '1080p' ? 'active' : ''}`}
              onClick={() => setResolution('1080p')}
            >
              <span>1080p Full HD</span>
              <small>{t.res1080Hint}</small>
            </button>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="project-duration-range">
            {t.fieldDuration}: <strong>{formatDurationLabel(targetMinutes)}</strong>
          </label>
          <div className="chip-grid" style={{ marginBottom: 4 }}>
            {[
              { val: 5, label: '5m' },
              { val: 6, label: '6m' },
              { val: 8, label: '8m' },
              { val: 10, label: '10m' },
              { val: 30, label: '30m' },
              { val: 60, label: '1h' },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                className={`option-chip ${targetMinutes === preset.val ? 'active' : ''}`}
                onClick={() => setTargetMinutes(preset.val)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            id="project-duration-range"
            type="range"
            min={5}
            max={180}
            step={1}
            value={targetMinutes}
            onChange={(e) => setTargetMinutes(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-coral)' }}
          />
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            id="confirm-create-project-btn"
            type="submit"
            className="btn btn-primary"
            disabled={!title.trim() || submitting}
          >
            {t.create}
          </button>
        </div>
      </form>
    </div>
  );
}
