import React from 'react';
import { AudioNote } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { Mic, X, ExternalLink } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';

interface AudioVoiceToastProps {
  note: AudioNote;
  onOpenPanel: () => void;
  onClose: () => void;
}

export function AudioVoiceToast({ note, onOpenPanel, onClose }: AudioVoiceToastProps) {
  const fileName = `nota-de-voz-${new Date(note.timestamp).toISOString().slice(0, 10)}.webm`;

  return (
    <div className="fixed top-16 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-96 z-50 animate-in slide-in-from-top-4 duration-200">
      <div className="bg-neutral-900 border border-emerald-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                <DeviceIcon os={note.senderOs} deviceType={note.senderDeviceType} className="w-3.5 h-3.5 text-emerald-400" />
                <span>Nota de voz de {note.senderName}</span>
              </div>
              <span className="text-[10px] text-neutral-400 font-mono">
                {note.duration}s · Recibido hace un momento
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onOpenPanel}
              className="text-neutral-400 hover:text-emerald-400 p-1 transition-colors text-xs flex items-center gap-1"
              title="Ver todas las notas de voz"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white p-1 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Audio Player embedded */}
        {note.blobUrl && (
          <AudioPlayer
            src={note.blobUrl}
            duration={note.duration}
            fileName={fileName}
            autoPlay={true}
          />
        )}
      </div>
    </div>
  );
}
