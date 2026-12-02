import React, { useState, useRef, useEffect } from 'react';
import { AudioNote, PeerInfo, DeviceOS, DeviceType } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { AudioPlayer } from './AudioPlayer';
import { VoiceRecorder, RecordingResult } from '../utils/audioRecorder';
import {
  Mic,
  Square,
  Send,
  Trash2,
  X,
  Volume2,
  Users,
  Radio,
  Clock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface AudioVoiceModalProps {
  notes: AudioNote[];
  peers: PeerInfo[];
  myDeviceName: string;
  onSendAudioNote: (result: RecordingResult, targetPeerId: string) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export function AudioVoiceModal({
  notes,
  peers,
  myDeviceName,
  onSendAudioNote,
  onClearHistory,
  onClose,
}: AudioVoiceModalProps) {
  const [recorder] = useState(() => new VoiceRecorder());
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedResult, setRecordedResult] = useState<RecordingResult | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string>('all');
  const [recordingError, setRecordingError] = useState<string | null>(null);

  // Clean up recorder on unmount
  useEffect(() => {
    return () => {
      recorder.cancel();
    };
  }, [recorder]);

  const handleStartRecording = async () => {
    try {
      setRecordingError(null);
      setRecordedResult(null);
      setRecordingSeconds(0);
      await recorder.start((secs) => {
        setRecordingSeconds(Math.floor(secs));
      });
      setIsRecording(true);
    } catch (err: any) {
      console.error('Failed to start recording:', err);
      setRecordingError('No se pudo acceder al micrófono. Por favor permite los permisos.');
      setIsRecording(false);
    }
  };

  const handleStopRecording = async () => {
    try {
      const res = await recorder.stop();
      setIsRecording(false);
      if (res && res.duration >= 1) {
        setRecordedResult(res);
      } else if (res) {
        setRecordingError('La nota de voz fue demasiado corta.');
      }
    } catch (err) {
      setIsRecording(false);
    }
  };

  const handleDiscard = () => {
    setRecordedResult(null);
    setRecordingSeconds(0);
  };

  const handleSend = () => {
    if (!recordedResult) return;
    onSendAudioNote(recordedResult, selectedTarget);
    setRecordedResult(null);
    setRecordingSeconds(0);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Notas de Voz
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Audio P2P
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Graba y envía audio al instante entre dispositivos
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Recording Studio Section */}
        <div className="p-6 border-b border-neutral-800/80 bg-neutral-950/60 flex flex-col items-center">
          {recordingError && (
            <div className="w-full mb-4 px-3 py-2 bg-red-950/40 border border-red-500/30 rounded-xl text-red-400 text-xs text-center">
              {recordingError}
            </div>
          )}

          {!isRecording && !recordedResult && (
            <div className="flex flex-col items-center gap-3 py-2">
              <button
                type="button"
                onClick={handleStartRecording}
                className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 hover:from-emerald-500 hover:to-teal-300 text-neutral-950 flex flex-col items-center justify-center shadow-lg shadow-emerald-500/30 transition-transform active:scale-95 cursor-pointer group"
              >
                <Mic className="w-8 h-8 group-hover:scale-110 transition-transform" />
              </button>
              <span className="text-xs font-medium text-neutral-300">
                Presiona para grabar nota de voz
              </span>
            </div>
          )}

          {isRecording && (
            <div className="flex flex-col items-center gap-4 py-2 w-full">
              {/* Pulse & Audio Wave Animation */}
              <div className="relative flex items-center justify-center">
                <span className="absolute w-24 h-24 rounded-full bg-red-500/20 animate-ping" />
                <span className="absolute w-20 h-20 rounded-full bg-red-500/30 animate-pulse" />
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="relative z-10 w-20 h-20 rounded-full bg-red-500 hover:bg-red-400 text-white flex flex-col items-center justify-center shadow-lg shadow-red-500/40 transition-transform active:scale-95 cursor-pointer"
                  title="Detener grabación"
                >
                  <Square className="w-7 h-7 fill-current" />
                </button>
              </div>

              {/* Timer */}
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <span className="font-mono text-lg font-bold text-red-400">
                  {formatTimer(recordingSeconds)}
                </span>
                <span className="text-xs text-neutral-400">Grabando...</span>
              </div>

              {/* Waveform bars */}
              <div className="flex items-center gap-1 h-8">
                {[40, 75, 55, 90, 60, 85, 45, 100, 70, 50, 80, 65, 90, 45].map((h, i) => (
                  <div
                    key={i}
                    className="w-1 bg-red-400/80 rounded-full animate-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 70}ms`,
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleStopRecording}
                className="px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold cursor-pointer"
              >
                Listo / Detener
              </button>
            </div>
          )}

          {recordedResult && !isRecording && (
            <div className="w-full flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
                <span className="font-medium text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Audio listo para enviar
                </span>
                <span className="font-mono">
                  {recordedResult.duration} seg
                </span>
              </div>

              {/* Preview Player */}
              <AudioPlayer
                src={recordedResult.blobUrl}
                duration={recordedResult.duration}
                fileName={`nota-voz-${Date.now()}.webm`}
              />

              {/* Recipient Selector */}
              <div className="flex items-center gap-2 pt-2">
                <span className="text-xs text-neutral-400 shrink-0 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  Enviar a:
                </span>
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value)}
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">Todos los dispositivos ({peers.length})</option>
                  {peers.map((p) => (
                    <option key={p.peerId} value={p.peerId}>
                      {p.name} ({p.os.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDiscard}
                  className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-neutral-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-transform active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  Enviar audio
                </button>
              </div>
            </div>
          )}
        </div>

        {/* History / Received Audio Notes Section */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Historial de Audios ({notes.length})
            </h3>
            {notes.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-[11px] text-neutral-500 hover:text-red-400 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Vaciar
              </button>
            )}
          </div>

          {notes.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center text-neutral-500 text-xs">
              <div className="w-12 h-12 rounded-2xl bg-neutral-800/50 flex items-center justify-center text-neutral-600 mb-3">
                <Volume2 className="w-6 h-6" />
              </div>
              <p className="font-medium text-neutral-400">Sin notas de voz aún</p>
              <p className="text-[11px] mt-1 text-neutral-600">
                Graba una nota de voz arriba para enviarla a tu iPhone, Mac, PC o Android.
              </p>
            </div>
          ) : (
            notes.map((note) => {
              const isMine = note.senderName === myDeviceName;
              return (
                <div
                  key={note.id}
                  className={`p-3.5 rounded-2xl border transition-colors ${
                    isMine
                      ? 'bg-neutral-900/60 border-neutral-800'
                      : 'bg-emerald-950/20 border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <DeviceIcon
                        os={note.senderOs}
                        deviceType={note.senderDeviceType}
                        className={`w-3.5 h-3.5 ${isMine ? 'text-neutral-400' : 'text-emerald-400'}`}
                      />
                      <span className="text-xs font-semibold text-neutral-200">
                        {isMine ? 'Tú (Enviado)' : note.senderName}
                      </span>
                    </div>

                    <span className="text-[10px] text-neutral-500 font-mono">
                      {new Date(note.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {note.blobUrl && (
                    <AudioPlayer
                      src={note.blobUrl}
                      duration={note.duration}
                      fileName={`audio-${note.id.slice(0, 6)}.webm`}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
