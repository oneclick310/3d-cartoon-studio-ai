import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AspectRatio, ProjectCreateInput, VideoResolution } from '../../types/project';
import type { TranslationSet } from '../../i18n/translations';

interface CreateProjectModalProps {
  t: TranslationSet;
  onClose: () => void;
  onCreate: (input: ProjectCreateInput) => Promise<void>;
}

export function CreateProjectModal({ t, onClose, onCreate }: CreateProjectModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [resolution, setResolution] = useState<VideoResolution>('720p');
  const [targetMinutes, setTargetMinutes] = useState<number>(10);
  const [submitting, setSubmitting] = useState(false);

  const formatDurationLabel = (mins: number) => {
    if (mins < 60) return `${mins} min`;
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
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-new-project-title">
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="field-label" htmlFor="project-desc-input">
              {t.fieldDesc}
            </label>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {description.length.toLocaleString()} {t.fieldTitle.includes('រឿង') ? 'តួអក្សរ (គ្មានដែនកំណត់)' : 'chars (unlimited)'}
            </span>
          </div>
          <textarea
            id="project-desc-input"
            className="field-textarea"
            style={{ minHeight: 130, maxHeight: 280 }}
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
              { val: 10, label: '10m' },
              { val: 30, label: '30m' },
              { val: 60, label: '1h' },
              { val: 120, label: '2h' },
              { val: 180, label: '3h' },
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
            step={5}
            value={targetMinutes}
            onChange={(e) => setTargetMinutes(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-coral)' }}
          />
          {targetMinutes >= 30 && (
            <small style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              💡 រឿងវែង (៣០ នាទី – ៣ ម៉ោង) នឹងត្រូវថតចេញជាភាគ (១០–១៥ នាទី/ភាគ) ដើម្បីការពារ RAM iPhone កុំឱ្យគាំង។
            </small>
          )}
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
