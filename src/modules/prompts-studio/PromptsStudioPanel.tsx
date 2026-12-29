import { useState } from 'react';
import {
  Clapperboard,
  Copy,
  Image as ImageIcon,
  Info,
  Lock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useCharacterStore } from '../../store/useCharacterStore';
import {
  buildAllImagePromptsTxt,
  buildAllVideoPromptsTxt,
  buildSceneImagePrompt,
  buildSceneVideoPrompt,
  getSceneCharacters,
} from '../../engine/prompts/promptEngine';
import type { CartoonProject, SceneItem } from '../../types/project';

interface PromptsStudioPanelProps {
  project: CartoonProject;
  scene: SceneItem;
}

export function PromptsStudioPanel({ project, scene }: PromptsStudioPanelProps) {
  const {
    language,
    selectScene,
    updateActiveScene,
    updateActiveProjectMeta,
    regenerateScenePrompts,
    rebuildAllScenePrompts,
    showToast,
  } = useProjectStore();
  const { characters } = useCharacterStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'image' | 'video'>('image');

  const sceneChars = getSceneCharacters(scene, characters, project.characterIds);

  const computedImg = buildSceneImagePrompt({
    scene,
    characters: sceneChars,
    aspectRatio: project.aspectRatio,
    visualStyle: project.visualStyle,
  });
  const computedVid = buildSceneVideoPrompt({
    scene,
    characters: sceneChars,
  });

  const activeImgPrompt = scene.imagePrompt || computedImg.prompt;
  const activeImgNeg = scene.imageNegativePrompt || computedImg.negativePrompt;
  const activeVidPrompt = scene.videoPrompt || computedVid.prompt;
  const activeVidNeg = scene.videoNegativePrompt || computedVid.negativePrompt;

  const copyText = async (text: string, labelKm: string, labelEn: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(isKm ? labelKm : labelEn);
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ' : 'Clipboard access blocked');
    }
  };

  return (
    <div className="creator-panel">
      {/* Sub-Tabs: Image Prompts vs Image-to-Video Prompts */}
      <div className="pill-tabs" role="tablist">
        <button
          id="prompts-tab-image"
          type="button"
          className={`pill-tab ${subTab === 'image' ? 'active' : ''}`}
          onClick={() => setSubTab('image')}
        >
          <ImageIcon size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'Image Prompt (បង្កើតរូប 3D)' : 'Image Prompts'}
        </button>
        <button
          id="prompts-tab-video"
          type="button"
          className={`pill-tab ${subTab === 'video' ? 'active' : ''}`}
          onClick={() => setSubTab('video')}
        >
          <Clapperboard size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'Image-to-Video Prompt (បង្កើតចលនា)' : 'Image-to-Video Prompts'}
        </button>
      </div>

      {/* Scene Selector Strip + Rebuild All Consistency */}
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div className="track-strip" style={{ flex: 1, paddingTop: 0 }}>
          {project.scenes.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              className={`track-block ${sc.id === scene.id ? 'active' : ''}`}
              onClick={() => selectScene(sc.id)}
            >
              #{idx + 1} · {sc.durationSec}s
            </button>
          ))}
        </div>

        <button
          id="rebuild-all-prompts-btn"
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={async () => {
            await rebuildAllScenePrompts(characters);
            showToast(
              isKm
                ? `បានបង្កើត Prompts ទាំង ${project.scenes.length} ឈុតឡើងវិញដោយរក្សាមុខតួអង្គដូចគ្នា ១០០%!`
                : `Rebuilt all ${project.scenes.length} scene prompts with locked characters!`
            );
          }}
        >
          <Sparkles size={13} />
          <span>{isKm ? 'Sync គ្រប់ឈុត' : 'Rebuild All'}</span>
        </button>
      </div>

      {/* Character Consistency Guarantee Bar */}
      <div
        className="surface-inline-box"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 6,
          background: 'var(--accent-leaf-soft)',
          borderColor: 'rgba(30,166,109,0.28)',
          padding: '7px 10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 12 }}>
          <Lock size={13} color="var(--accent-leaf)" />
          <strong>
            {isKm ? 'តួអង្គក្នុងឈុតនេះ (Consistency Lock)៖' : 'Consistent Cast Injected:'}
          </strong>
          {sceneChars.map((c) => (
            <span key={c.id} className="badge badge-leaf" style={{ fontSize: 11 }}>
              {c.name} {c.profile?.isLocked ? '🔒' : ''}
            </span>
          ))}
        </div>
        <span className="badge badge-sky">Aspect {project.aspectRatio}</span>
      </div>

      {subTab === 'image' ? (
        <div className="creator-controls">
          {/* Honest External Image Generation Notice */}
          <div
            className="surface-inline-box"
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
              fontSize: 11.5,
              color: 'var(--text-secondary)',
            }}
          >
            <Info size={14} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-sky)' }} />
            <span>
              {isKm
                ? 'កម្មវិធីមិនបង្កើតរូបក្លែងក្លាយទេ — សូមចម្លង Image Prompt ខាងក្រោមទៅបង្កើតរូប 3D លើឧបករណ៍ AI ហ្វ្រី (ដូចជា Bing/Microsoft Designer, Leonardo AI ឬ Gemini) រួច Upload រូបចូលក្នុង Storyboard ឬ Production Workspace!'
                : 'Honest workflow: No image provider is faked. Copy this consistent prompt to any free 3D image generator, then upload the generated frame into Storyboard or Production Workspace.'}
            </span>
          </div>

          <div className="control-row">
            <span className="control-label">
              {isKm ? 'រចនាបថរូបភាព 3D (Visual Style)' : 'Project Visual Style'}
            </span>
            <input
              type="text"
              className="field-input"
              style={{ minHeight: 36, fontSize: 12.5 }}
              value={project.visualStyle}
              onChange={(e) => void updateActiveProjectMeta({ visualStyle: e.target.value })}
            />
          </div>

          <div className="control-row">
            <div className="section-header" style={{ flexWrap: 'wrap' }}>
              <span className="control-label">
                {isKm
                  ? `Image Prompt · ឈុតទី ${scene.order}: ${scene.title}`
                  : `Image Prompt · Scene ${scene.order}: ${scene.title}`}
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={async () => {
                    await regenerateScenePrompts(scene.id, characters);
                    showToast(isKm ? 'បានបង្កើត Image Prompt ថ្មី!' : 'Regenerated Image Prompt!');
                  }}
                >
                  <RefreshCw size={12} />
                  <span>{isKm ? 'បង្កើតឡើងវិញ' : 'Regen'}</span>
                </button>
                <button
                  id="copy-image-prompt-btn"
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() =>
                    void copyText(
                      activeImgPrompt,
                      `បានចម្លង Image Prompt ឈុតទី ${scene.order}!`,
                      `Copied Scene ${scene.order} Image Prompt!`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>{isKm ? 'ចម្លង Prompt' : 'Copy Prompt'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() =>
                    void copyText(
                      buildAllImagePromptsTxt(project, characters, true),
                      `បានចម្លង Image Prompts ទាំង ${project.scenes.length} ឈុត!`,
                      `Copied all ${project.scenes.length} Image Prompts!`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>{isKm ? 'ចម្លងទាំងអស់' : 'Copy All'}</span>
                </button>
              </div>
            </div>
            <textarea
              id="scene-image-prompt-textarea"
              className="field-textarea"
              style={{ minHeight: 105, fontSize: 12.5, fontFamily: 'var(--font-mono)' }}
              value={activeImgPrompt}
              onChange={(e) => void updateActiveScene({ imagePrompt: e.target.value })}
            />
          </div>

          <div className="control-row">
            <div className="section-header">
              <span className="control-label">
                {isKm ? 'Negative Prompt (អ្វីដែលមិនចង់ឱ្យកើតឡើង)' : 'Negative Prompt'}
              </span>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                onClick={() =>
                  void copyText(activeImgNeg, 'បានចម្លង Negative Prompt!', 'Negative Prompt copied!')
                }
              >
                <Copy size={11} />
                <span>{isKm ? 'ចម្លង' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              className="field-textarea"
              style={{ minHeight: 52, fontSize: 12, fontFamily: 'var(--font-mono)' }}
              value={activeImgNeg}
              onChange={(e) => void updateActiveScene({ imageNegativePrompt: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <div className="creator-controls">
          {/* Quick Motion Controls */}
          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">
                {isKm ? 'ចលនាបរិស្ថាន (Environmental Movement)' : 'Environmental Movement'}
              </span>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 36, fontSize: 12.5 }}
                value={scene.environmentalMovement}
                onChange={(e) =>
                  void updateActiveScene({ environmentalMovement: e.target.value })
                }
              />
            </label>

            <label className="control-row">
              <span className="control-label">
                {isKm ? 'ការផ្លាស់ប្តូរឈុត / រយៈពេល' : 'Transition & Duration'}
              </span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="badge badge-sky">{scene.transition}</span>
                <span className="badge badge-amber">{scene.animationSpeed}</span>
                <span className="badge badge-coral">{scene.durationSec}s</span>
              </div>
            </label>
          </div>

          <div className="control-row">
            <div className="section-header" style={{ flexWrap: 'wrap' }}>
              <span className="control-label">
                {isKm
                  ? `Image-to-Video Prompt · ឈុតទី ${scene.order}: ${scene.title}`
                  : `Image-to-Video Prompt · Scene ${scene.order}: ${scene.title}`}
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ minHeight: 28, padding: '0 8px', fontSize: 11.5 }}
                  onClick={async () => {
                    await regenerateScenePrompts(scene.id, characters);
                    showToast(isKm ? 'បានបង្កើត Video Prompt ថ្មី!' : 'Regenerated Video Prompt!');
                  }}
                >
                  <RefreshCw size={12} />
                  <span>{isKm ? 'បង្កើតឡើងវិញ' : 'Regen'}</span>
                </button>
                <button
                  id="copy-video-prompt-btn"
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() =>
                    void copyText(
                      activeVidPrompt,
                      `បានចម្លង Video Prompt ឈុតទី ${scene.order}!`,
                      `Copied Scene ${scene.order} Video Prompt!`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>{isKm ? 'ចម្លង Video Prompt' : 'Copy Video Prompt'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() =>
                    void copyText(
                      buildAllVideoPromptsTxt(project, characters, true),
                      `បានចម្លង Video Prompts ទាំង ${project.scenes.length} ឈុត!`,
                      `Copied all ${project.scenes.length} Video Prompts!`
                    )
                  }
                >
                  <Copy size={12} />
                  <span>{isKm ? 'ចម្លងទាំងអស់' : 'Copy All'}</span>
                </button>
              </div>
            </div>
            <textarea
              id="scene-video-prompt-textarea"
              className="field-textarea"
              style={{ minHeight: 105, fontSize: 12.5, fontFamily: 'var(--font-mono)' }}
              value={activeVidPrompt}
              onChange={(e) => void updateActiveScene({ videoPrompt: e.target.value })}
            />
          </div>

          <div className="control-row">
            <div className="section-header">
              <span className="control-label">
                {isKm ? 'Negative Instructions (ហាមប្រែមុខ / ហាមញ័រ)' : 'Negative Animation Instructions'}
              </span>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                onClick={() =>
                  void copyText(
                    activeVidNeg,
                    'បានចម្លង Negative Instructions!',
                    'Negative Instructions copied!'
                  )
                }
              >
                <Copy size={11} />
                <span>{isKm ? 'ចម្លង' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              className="field-textarea"
              style={{ minHeight: 52, fontSize: 12, fontFamily: 'var(--font-mono)' }}
              value={activeVidNeg}
              onChange={(e) => void updateActiveScene({ videoNegativePrompt: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
