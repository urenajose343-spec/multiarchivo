import React, { useState } from 'react';
import { ClipboardEntry } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { Clipboard, Copy, Check, ExternalLink, X } from 'lucide-react';

interface ClipboardToastProps {
  entry: ClipboardEntry;
  onClose: () => void;
}

export function ClipboardToast({ entry, onClose }: ClipboardToastProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(entry.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  return (
    <div className="fixed top-16 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-96 z-50 animate-in slide-in-from-top-4 duration-200">
      <div className="bg-neutral-900 border border-cyan-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Clipboard className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
              <DeviceIcon os={entry.senderOs} deviceType={entry.senderDeviceType} className="w-3.5 h-3.5 text-cyan-400" />
              <span>Copiado desde {entry.senderName}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Text preview */}
        <p className="text-xs text-neutral-300 font-mono bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 line-clamp-2 select-all mb-3">
          {entry.text}
        </p>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-2">
          {entry.isUrl && (
            <a
              href={entry.text.startsWith('http') ? entry.text : `https://${entry.text}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 hover:text-cyan-400 text-[11px] font-medium flex items-center gap-1 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Abrir</span>
            </a>
          )}

          <button
            onClick={handleCopy}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              copied
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 shadow-sm'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
