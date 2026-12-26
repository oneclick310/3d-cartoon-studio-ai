import { useRef, useState, type ChangeEvent } from 'react';
import {
  FileAudio,
  Mic,
  Music,
  Play,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useAudioStore } from '../../store/useAudioStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { studioAudioEngine } from '../../engine/audio/AudioEngine';
import type { CharacterAsset } from '../../types/character';
import type {
  BgmTrackId,
  SceneItem,
  StoredAudioClip,
  VoiceEffectId,
} from '../../types/project';

interface AudioStudioPanelProps {
  scene: SceneItem;
  castCharacters: CharacterAsset[];
  sceneClips: StoredAudioClip[];
}

export function AudioStudioPanel({
  scene,
  castCharacters,
  sceneClips,
}: AudioStudioPanelProps) {
  const { language, updateActiveScene, showToast } = useProjectStore();
  const { addAudioBlobClip, updateAudioClip, deleteAudioClip } = useAudioStore();
  const { currentTimeSec } = useTimelineStore();

  const isKm = language === 'km';
  const [subTab, setSubTab] = useState<'voice' | 'music'>('voice');
  const [speakerId, setSpeakerId] = useState<string>(castCharacters[0]?.id ?? '');
  const [effect, setEffect] = useState<VoiceEffectId>('cute-kid');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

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
    { id: 'happy-day', label: isKm ? '☀️ ថ្ងៃសប្បាយ' : '☀️ Happy Day' },
    { id: 'gentle-lullaby', label: isKm ? '🌙 ទន់ភ្លន់' : '🌙 Lullaby' },
    { id: 'adventure', label: isKm ? '🚀 ផ្សងព្រេង' : '🚀 Adventure' },
    { id: 'playful-mystery', label: isKm ? '🔍 អាថ៌កំបាំង' : '🔍 Mystery' },
  ];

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
          : 'Please allow microphone access in Safari settings'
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
          type="button"
          className={`pill-tab ${subTab === 'voice' ? 'active' : ''}`}
          onClick={() => setSubTab('voice')}
        >
          <Mic size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? `ថតសំឡេង & Lip-Sync (${sceneClips.length})` : `Voice & Lip-Sync (${sceneClips.length})`}
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'music' ? 'active' : ''}`}
          onClick={() => setSubTab('music')}
        >
          <Music size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          {isKm ? 'ភ្លេង & SFX ឥតគិតថ្លៃ' : 'Free BGM & SFX'}
        </button>
      </div>

      {subTab === 'voice' ? (
        <div className="creator-controls">
          {/* Speaker + Record Row */}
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
                  <span>{isKm ? 'ថតសំឡេងខ្មែរ/ផ្ទាល់' : 'Record Voice'}</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileAudio size={14} />
                <span>{isKm ? 'នាំចូល MP3/WAV' : 'Import Audio'}</span>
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

          {/* Assign Character for Auto Lip-Sync */}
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

          {/* Voice Changer Preset */}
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

          {/* Saved Clips List */}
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
      ) : (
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
