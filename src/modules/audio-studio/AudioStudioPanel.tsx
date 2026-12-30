import { useRef, useState, type ChangeEvent } from 'react';
import {
  Copy,
  FileAudio,
  Info,
  MessageSquareText,
  Mic,
  Music,
  Play,
  Plus,
  Sparkles,
  Square,
  Subtitles,
  Trash2,
} from 'lucide-react';
import { makeStudioId, useProjectStore } from '../../store/useProjectStore';
import { useAudioStore } from '../../store/useAudioStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { studioAudioEngine } from '../../engine/audio/AudioEngine';
import { buildProjectSrt } from '../../engine/prompts/promptEngine';
import type { CharacterAsset, CharacterExpression } from '../../types/character';
import type {
  BgmTrackId,
  CartoonProject,
  DialogueLine,
  SceneItem,
  StoredAudioClip,
  VoiceEffectId,
} from '../../types/project';

interface AudioStudioPanelProps {
  project: CartoonProject;
  scene: SceneItem;
  castCharacters: CharacterAsset[];
  sceneClips: StoredAudioClip[];
}

export function AudioStudioPanel({
  project,
  scene,
  castCharacters,
  sceneClips,
}: AudioStudioPanelProps) {
  const { language, updateActiveScene, showToast } = useProjectStore();
  const { addAudioBlobClip, updateAudioClip, deleteAudioClip } = useAudioStore();
  const { currentTimeSec } = useTimelineStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'dialogue' | 'voice' | 'music'>('dialogue');
  const [speakerId, setSpeakerId] = useState<string>(castCharacters[0]?.id ?? '');
  const [effect, setEffect] = useState<VoiceEffectId>('cute-kid');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [newLineCharId, setNewLineCharId] = useState<string>(castCharacters[0]?.id ?? '');
  const [newLineKm, setNewLineKm] = useState('');
  const [newLineEn, setNewLineEn] = useState('');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const voiceEffects: { id: VoiceEffectId; label: string }[] = [
    { id: 'normal', label: isKm ? 'ធម្មតា' : 'Normal' },
    { id: 'cute-kid', label: isKm ? 'កូនក្មេង' : 'Cute Kid' },
    { id: 'chipmunk', label: isKm ? 'ស្រួចកំប្លែង' : 'Chipmunk' },
    { id: 'deep-giant', label: isKm ? 'សំឡេងធំ' : 'Deep Giant' },
    { id: 'robot', label: isKm ? 'មនុស្សយន្ត' : 'Robot' },
  ];

  const bgmOptions: { id: BgmTrackId; label: string }[] = [
    { id: 'none', label: isKm ? 'គ្មានភ្លេង' : 'None' },
    { id: 'khmer-horror-drone', label: isKm ? '🕯️ រន្ធត់ខ្មែរ (Horror)' : '🕯️ Khmer Horror' },
    { id: 'happy-day', label: isKm ? '☀️ ថ្ងៃសប្បាយ' : '☀️ Happy Day' },
    { id: 'gentle-lullaby', label: isKm ? '🌙 ទន់ភ្លន់' : '🌙 Lullaby' },
    { id: 'adventure', label: isKm ? '🚀 ផ្សងព្រេង' : '🚀 Adventure' },
    { id: 'playful-mystery', label: isKm ? '🔍 អាថ៌កំបាំង' : '🔍 Mystery' },
  ];

  const handleAddDialogueLine = async () => {
    if (!newLineKm.trim() && !newLineEn.trim()) return;
    const char = castCharacters.find((c) => c.id === newLineCharId);
    const line: DialogueLine = {
      id: makeStudioId('dlg'),
      characterId: char?.id ?? null,
      characterName: char?.name ?? (isKm ? 'អ្នកនិទានរឿង' : 'Narrator'),
      textKm: newLineKm.trim(),
      textEn: newLineEn.trim(),
      emotion: 'happy',
    };
    const nextDialogue = [...scene.dialogue, line];
    await updateActiveScene({
      dialogue: nextDialogue,
      notes: line.textKm || line.textEn,
      subtitleText: line.textKm || line.textEn,
    });
    setNewLineKm('');
    setNewLineEn('');
    showToast(isKm ? 'បានបន្ថែមប៉ារ៉ូលសន្ទនា!' : 'Dialogue line added!');
  };

  const handleUpdateDialogueLine = async (
    lineId: string,
    partial: Partial<DialogueLine>
  ) => {
    const next = scene.dialogue.map((l) => (l.id === lineId ? { ...l, ...partial } : l));
    await updateActiveScene({ dialogue: next });
  };

  const handleDeleteDialogueLine = async (lineId: string) => {
    await updateActiveScene({
      dialogue: scene.dialogue.filter((l) => l.id !== lineId),
    });
  };

  const buildSceneVoiceScript = (targetScene: SceneItem): string => {
    const parts = [`[SCENE ${targetScene.order}: ${targetScene.title} (${targetScene.durationSec}s)]`];
    if (targetScene.narrationKm) parts.push(`Narration (KM): ${targetScene.narrationKm}`);
    if (targetScene.narrationEn) parts.push(`Narration (EN): ${targetScene.narrationEn}`);
    for (const d of targetScene.dialogue) {
      parts.push(`${d.characterName} (${d.emotion}):`);
      if (d.textKm) parts.push(`  KM: ${d.textKm}`);
      if (d.textEn) parts.push(`  EN: ${d.textEn}`);
    }
    return parts.join('\n');
  };

  const copyScript = async (text: string, labelKm: string, labelEn: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(isKm ? labelKm : labelEn);
    } catch {
      showToast(isKm ? 'មិនអាចចម្លងបានទេ' : 'Clipboard blocked');
    }
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast(
        isKm
          ? 'Browser នេះមិនគាំទ្រការថតមីក្រូហ្វូនទេ (សូមនាំចូលឯកសារសំឡេងជំនួស)'
          : 'Microphone recording unavailable here — try importing an audio file'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const charName =
          castCharacters.find((c) => c.id === speakerId)?.name ??
          (isKm ? 'សំឡេងនិយាយ' : 'Voice');

        await addAudioBlobClip({
          sceneId: scene.id,
          label: `${charName} #${sceneClips.length + 1}`,
          characterId: speakerId || null,
          startTimeSec: currentTimeSec,
          effect,
          blob,
        });
        showToast(
          isKm
            ? 'បានថតសំឡេង និងវិភាគ Auto Lip-Sync រួចរាល់!'
            : 'Voice recorded & Auto Lip-Sync analyzed!'
        );
      };

      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      showToast(
        isKm
          ? 'សូមអនុញ្ញាតសិទ្ធិមីក្រូហ្វូនលើ Safari ជាមុនសិន'
          : 'Please allow microphone access in browser settings'
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleImportAudio = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await addAudioBlobClip({
      sceneId: scene.id,
      label: file.name.replace(/\.[^.]+$/, ''),
      characterId: speakerId || null,
      startTimeSec: currentTimeSec,
      effect,
      blob: file,
    });
    showToast(
      isKm
        ? 'បាននាំចូលសំឡេង និងវិភាគ Lip-Sync រួចរាល់!'
        : 'Audio imported & Lip-Sync analyzed!'
    );
  };

  return (
    <div className="creator-panel">
      <div className="pill-tabs" role="tablist">
        <button
          id="audio-tab-dialogue"
          type="button"
          className={`pill-tab ${subTab === 'dialogue' ? 'active' : ''}`}
          onClick={() => setSubTab('dialogue')}
        >
          <MessageSquareText size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm
            ? `ប៉ារ៉ូលខ្មែរ & Subtitles (${scene.dialogue.length})`
            : `Khmer Dialogue & SRT (${scene.dialogue.length})`}
        </button>
        <button
          id="audio-tab-voice"
          type="button"
          className={`pill-tab ${subTab === 'voice' ? 'active' : ''}`}
          onClick={() => setSubTab('voice')}
        >
          <Mic size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? `ថតសំឡេង & Lip-Sync (${sceneClips.length})` : `Record Voice (${sceneClips.length})`}
        </button>
        <button
          id="audio-tab-music"
          type="button"
          className={`pill-tab ${subTab === 'music' ? 'active' : ''}`}
          onClick={() => setSubTab('music')}
        >
          <Music size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'ភ្លេង & SFX' : 'BGM & SFX'}
        </button>
      </div>

      {subTab === 'dialogue' && (
        <div className="creator-controls">
          {/* Honest Khmer TTS Status Notice */}
          <div
            className="surface-inline-box"
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
              background: 'var(--accent-sky-soft)',
              borderColor: 'rgba(37,137,245,0.22)',
              fontSize: 11.5,
              color: '#164f8a',
            }}
          >
            <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {isKm
                ? 'សម្គាល់ស្មោះត្រង់៖ មិនទាន់ភ្ជាប់ម៉ាស៊ីន Khmer Neural TTS ទេ។ អ្នកអាចកែ និងចម្លងអត្ថបទខ្មែរ-អង់គ្លេសខាងក្រោម, នាំចេញឯកសារអក្សររត់ .SRT ឬចូលផ្ទាំង "ថតសំឡេង" ដើម្បីថតសំឡេងខ្មែរផ្ទាល់ដោយមីក្រូហ្វូន (មាន Auto Lip-Sync)!'
                : 'Honest TTS status: No external Khmer Neural TTS provider is configured. Edit & copy Khmer/English scripts below, export .SRT subtitles, or switch to "Record Voice" to record live Khmer voice-over with Auto Lip-Sync.'}
            </span>
          </div>

          {/* Quick Copy Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                void copyScript(
                  buildSceneVoiceScript(scene),
                  `បានចម្លងអត្ថបទសំឡេងឈុតទី ${scene.order}!`,
                  `Copied Scene ${scene.order} Voice Script!`
                )
              }
            >
              <Copy size={13} />
              <span>{isKm ? 'ចម្លងប៉ារ៉ូលឈុតនេះ' : 'Copy Scene Script'}</span>
            </button>

            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() =>
                void copyScript(
                  project.scenes.map(buildSceneVoiceScript).join('\n\n'),
                  'បានចម្លងប៉ារ៉ូលសំឡេងគ្រប់ឈុតទាំងអស់!',
                  'Copied Full Project Voice Script!'
                )
              }
            >
              <Copy size={13} />
              <span>{isKm ? 'ចម្លងប៉ារ៉ូលទាំងរឿង' : 'Copy All Scenes Script'}</span>
            </button>

            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() =>
                void copyScript(
                  buildProjectSrt(project, 'bilingual'),
                  'បានចម្លងអក្សររត់ SRT!',
                  'Copied Bilingual SRT Subtitles!'
                )
              }
            >
              <Subtitles size={13} />
              <span>{isKm ? 'ចម្លង SRT Subtitles' : 'Copy SRT'}</span>
            </button>
          </div>

          {/* Scene Narration KM & EN */}
          <div className="form-grid-2">
            <label className="control-row">
              <span className="control-label">{isKm ? 'ការនិទានរឿង (ភាសាខ្មែរ)' : 'Narration (Khmer)'}</span>
              <textarea
                className="field-textarea"
                style={{ minHeight: 54, fontSize: 13 }}
                value={scene.narrationKm}
                onChange={(e) =>
                  void updateActiveScene({
                    narrationKm: e.target.value,
                    notes: e.target.value || scene.notes,
                  })
                }
              />
            </label>
            <label className="control-row">
              <span className="control-label">{isKm ? 'ការនិទានរឿង (English)' : 'Narration (English)'}</span>
              <textarea
                className="field-textarea"
                style={{ minHeight: 54, fontSize: 12.5 }}
                value={scene.narrationEn}
                onChange={(e) => void updateActiveScene({ narrationEn: e.target.value })}
              />
            </label>
          </div>

          {/* Character-Specific Dialogue Lines */}
          <div className="control-row">
            <span className="control-label">
              {isKm
                ? `ការសន្ទនាតួអង្គក្នុងឈុតទី ${scene.order}`
                : `Character Dialogue Lines — Scene ${scene.order}`}
            </span>

            {scene.dialogue.map((line) => (
              <div
                key={line.id}
                className="surface-inline-box"
                style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div className="section-header">
                  <strong style={{ fontSize: 12.5 }}>{line.characterName}</strong>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                    <select
                      className="mini-select"
                      style={{ minHeight: 28, fontSize: 11.5 }}
                      value={line.emotion}
                      onChange={(e) =>
                        void handleUpdateDialogueLine(line.id, {
                          emotion: e.target.value as CharacterExpression,
                        })
                      }
                    >
                      {(['happy', 'excited', 'surprised', 'shy', 'sad', 'angry'] as const).map(
                        (em) => (
                          <option key={em} value={em}>
                            {em}
                          </option>
                        )
                      )}
                    </select>
                    <button
                      type="button"
                      className="btn btn-danger-soft btn-icon"
                      style={{ width: 28, height: 28 }}
                      onClick={() => void handleDeleteDialogueLine(line.id)}
                      aria-label="Delete dialogue line"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 34, fontSize: 13 }}
                  placeholder="ប៉ារ៉ូលភាសាខ្មែរ..."
                  value={line.textKm}
                  onChange={(e) =>
                    void handleUpdateDialogueLine(line.id, { textKm: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="field-input"
                  style={{ minHeight: 32, fontSize: 12.5, color: 'var(--text-secondary)' }}
                  placeholder="English dialogue..."
                  value={line.textEn}
                  onChange={(e) =>
                    void handleUpdateDialogueLine(line.id, { textEn: e.target.value })
                  }
                />
              </div>
            ))}

            {/* Add New Dialogue Line */}
            <div className="surface-inline-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="creator-top-row">
                <select
                  className="mini-select"
                  value={newLineCharId}
                  onChange={(e) => setNewLineCharId(e.target.value)}
                >
                  {castCharacters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  <option value="">{isKm ? 'អ្នកនិទានរឿង' : 'Narrator'}</option>
                </select>
                <input
                  type="text"
                  className="field-input creator-name-input"
                  placeholder={isKm ? 'បន្ថែមប៉ារ៉ូលខ្មែរ...' : 'Add Khmer dialogue line...'}
                  value={newLineKm}
                  onChange={(e) => setNewLineKm(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void handleAddDialogueLine()}
                >
                  <Plus size={14} />
                  <span>{isKm ? 'បន្ថែម' : 'Add'}</span>
                </button>
              </div>
              <input
                type="text"
                className="field-input"
                style={{ minHeight: 34, fontSize: 12.5 }}
                placeholder={isKm ? 'ប៉ារ៉ូល English (ស្រេចចិត្ត)...' : 'English translation (optional)...'}
                value={newLineEn}
                onChange={(e) => setNewLineEn(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {subTab === 'voice' && (
        <div className="creator-controls">
          <div className="section-header" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              {isRecording ? (
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={stopRecording}
                >
                  <Square size={14} />
                  <span>
                    {isKm ? 'ឈប់ថត' : 'Stop'} ({recordSeconds}s)
                  </span>
                </button>
              ) : (
                <button
                  id="record-voice-btn"
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void startRecording()}
                >
                  <Mic size={14} />
                  <span>{isKm ? 'ថតសំឡេងខ្មែរផ្ទាល់' : 'Record Voice'}</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileAudio size={14} />
                <span>{isKm ? 'Upload MP3/WAV' : 'Import Audio'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                style={{ display: 'none' }}
                onChange={(e) => void handleImportAudio(e)}
              />
            </div>

            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              @ {currentTimeSec.toFixed(1)}s
            </span>
          </div>

          {castCharacters.length > 0 && (
            <div className="control-row">
              <span className="control-label">
                {isKm ? 'តួអង្គដែលនិយាយ (Auto Lip-Sync)' : 'Speaking Character (Auto Lip-Sync)'}
              </span>
              <div className="chip-grid">
                {castCharacters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`option-chip ${speakerId === c.id ? 'active' : ''}`}
                    onClick={() => setSpeakerId(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="control-row">
            <span className="control-label">
              {isKm ? 'បែបផែនប្តូរសំឡេងគំនូរជីវចល (Web Audio)' : 'Cartoon Voice Effect'}
            </span>
            <div className="chip-grid">
              {voiceEffects.map((ef) => (
                <button
                  key={ef.id}
                  type="button"
                  className={`option-chip ${effect === ef.id ? 'active' : ''}`}
                  onClick={() => setEffect(ef.id)}
                >
                  {ef.label}
                </button>
              ))}
            </div>
          </div>

          {sceneClips.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sceneClips.map((clip) => (
                <div key={clip.id} className="surface-inline-box audio-clip-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{clip.label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {clip.startTimeSec.toFixed(1)}s · {clip.durationSec.toFixed(1)}s · {clip.effect}
                    </div>
                  </div>
                  <select
                    className="mini-select"
                    value={clip.effect}
                    onChange={(e) =>
                      void updateAudioClip(clip.id, {
                        effect: e.target.value as VoiceEffectId,
                      })
                    }
                    aria-label="Voice effect"
                  >
                    {voiceEffects.map((ef) => (
                      <option key={ef.id} value={ef.id}>
                        {ef.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-soft btn-icon"
                    style={{ width: 32, height: 32 }}
                    onClick={() => void studioAudioEngine.playSingleClip(clip)}
                    aria-label="Play clip"
                  >
                    <Play size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-icon"
                    style={{ width: 32, height: 32 }}
                    onClick={() => void deleteAudioClip(clip.id)}
                    aria-label="Delete clip"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'music' && (
        <div className="creator-controls">
          <div className="control-row">
            <span className="control-label">
              {isKm
                ? 'ភ្លេងផ្ទៃក្រោយគ្មានកម្មសិទ្ធិបញ្ញា (Web Audio Offline)'
                : 'Royalty-Free Procedural Background Music'}
            </span>
            <div className="chip-grid">
              {bgmOptions.map((bgm) => (
                <button
                  key={bgm.id}
                  type="button"
                  className={`option-chip ${scene.bgmTrack === bgm.id ? 'active' : ''}`}
                  onClick={() => {
                    void updateActiveScene({ bgmTrack: bgm.id });
                    studioAudioEngine.stopAll();
                    if (bgm.id !== 'none') {
                      studioAudioEngine.scheduleProceduralBgm(bgm.id, scene.bgmVolume, 4);
                    }
                  }}
                >
                  {bgm.label}
                </button>
              ))}
            </div>
          </div>

          <label className="slider-item">
            <span>
              {isKm ? 'កម្រិតសំឡេងភ្លេង' : 'BGM Volume'}: {Math.round(scene.bgmVolume * 100)}%
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={scene.bgmVolume}
              onChange={(e) => void updateActiveScene({ bgmVolume: Number(e.target.value) })}
            />
          </label>

          <div className="control-row">
            <span className="control-label">
              <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              {isKm ? 'សំឡេងបែបផែនកំប្លែង (SFX)' : 'Cartoon Sound Effects'}
            </span>
            <div className="chip-grid">
              {(
                [
                  { id: 'pop', label: '🫧 Pop' },
                  { id: 'boing', label: '🌀 Boing' },
                  { id: 'sparkle', label: '✨ Sparkle' },
                  { id: 'chime', label: '🔔 Chime' },
                  { id: 'knock', label: isKm ? '🚪 គោះទ្វារ/មឈូស' : '🚪 Knock' },
                  { id: 'speaker-buzz', label: isKm ? '📢 មេក្រូរោទិ៍' : '📢 Speaker Buzz' },
                  { id: 'heartbeat', label: isKm ? '💓 បេះដូងលោត' : '💓 Heartbeat' },
                  { id: 'thunder', label: isKm ? '🌩️ ផ្គរលាន់' : '🌩️ Thunder' },
                ] as const
              ).map((sfx) => (
                <button
                  key={sfx.id}
                  type="button"
                  className="option-chip"
                  onClick={() => studioAudioEngine.playSfx(sfx.id)}
                >
                  {sfx.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
