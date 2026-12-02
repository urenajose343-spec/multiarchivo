import React, { useState } from 'react';
import { ClipboardEntry, DeviceOS, DeviceType } from '../types';
import { DeviceIcon } from './DeviceIcons';
import {
  Clipboard,
  Copy,
  Check,
  Send,
  ExternalLink,
  Trash2,
  X,
  Sparkles,
  Link as LinkIcon,
  Clock,
  ArrowRight
} from 'lucide-react';

interface SimpleClipboardProps {
  entries: ClipboardEntry[];
  onSendText: (text: string) => void;
  onFetchRemote?: () => Promise<ClipboardEntry | null>;
  onClearHistory: () => void;
  onClose: () => void;
}

export function SimpleClipboard({
  entries,
  onSendText,
  onFetchRemote,
  onClearHistory,
  onClose,
}: SimpleClipboardProps) {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pastedNotice, setPastedNotice] = useState(false);
  const [remoteNotice, setRemoteNotice] = useState<string | null>(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendText(inputText.trim());
    setInputText('');
  };

  const handlePasteFromSystem = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setInputText(text.trim());
          setPastedNotice(true);
          setTimeout(() => setPastedNotice(false), 2000);
        }
      }
    } catch (err) {
      console.debug('Clipboard read permission prompt or denied:', err);
    }
  };

  const handleFetchRemote = async () => {
    if (!onFetchRemote) return;
    try {
      const latest = await onFetchRemote();
      if (latest && latest.text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(latest.text).catch(() => {});
        }
        setRemoteNotice('¡Texto obtenido y copiado!');
      } else {
        setRemoteNotice('Sin novedades remotas');
      }
      setTimeout(() => setRemoteNotice(null), 2500);
    } catch {
      setRemoteNotice('Error al consultar');
      setTimeout(() => setRemoteNotice(null), 2500);
    }
  };

  const handleCopyEntry = async (entry: ClipboardEntry) => {
    try {
      await navigator.clipboard.writeText(entry.text);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const formatTimestamp = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 10) return 'Ahora mismo';
    if (diff < 60) return `Hace ${diff}s`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `Hace ${mins}m`;
    const hours = Math.floor(mins / 60);
    return `Hace ${hours}h`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-neutral-900 border border-neutral-700/80 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Clipboard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                Portapapeles Universal
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-semibold">
                  AirDrop Text
                </span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                Copia con Ctrl+C o pega texto para sincronizar al instante
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Send Box */}
        <div className="pt-4 pb-3">
          <div className="relative bg-neutral-950 rounded-2xl border border-neutral-800 focus-within:border-cyan-500/60 transition-colors p-3">
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleSend();
                }
              }}
              placeholder="Escribe o pega texto, enlaces, notas, contraseñas o código..."
              className="w-full bg-transparent text-xs text-neutral-100 placeholder-neutral-500 outline-none resize-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-900 mt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePasteFromSystem}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-cyan-400 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Clipboard className="w-3 h-3 text-cyan-400" />
                  <span>{pastedNotice ? '¡Pegado!' : 'Pegar del sistema'}</span>
                </button>

                {onFetchRemote && (
                  <button
                    type="button"
                    onClick={handleFetchRemote}
                    className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-emerald-400 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>{remoteNotice || 'Obtener texto remoto'}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="px-3.5 py-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Enviar</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Entries List / History */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 my-2">
          {entries.length > 0 ? (
            entries.map((entry) => {
              const isCopied = copiedId === entry.id;

              return (
                <div
                  key={entry.id}
                  className="p-3 rounded-2xl bg-neutral-950/70 border border-neutral-800 hover:border-neutral-700/80 transition-colors group"
                >
                  {/* Sender & Timestamp */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <DeviceIcon
                        os={entry.senderOs}
                        deviceType={entry.senderDeviceType}
                        className="w-3 h-3 text-cyan-400"
                      />
                      <span className="font-semibold text-neutral-300">
                        {entry.senderName}
                      </span>
                    </div>

                    <span className="font-mono text-[10px] text-neutral-500">
                      {formatTimestamp(entry.timestamp)}
                    </span>
                  </div>

                  {/* Content Preview */}
                  <div className="text-xs text-neutral-200 font-mono whitespace-pre-wrap break-words line-clamp-4 bg-neutral-900/50 p-2.5 rounded-xl border border-neutral-850 select-all">
                    {entry.text}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 mt-2">
                    {entry.isUrl && (
                      <a
                        href={entry.text.startsWith('http') ? entry.text : `https://${entry.text}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-850 text-neutral-300 hover:text-cyan-400 text-[11px] font-medium flex items-center gap-1 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Abrir enlace</span>
                      </a>
                    )}

                    <button
                      onClick={() => handleCopyEntry(entry)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-neutral-800 hover:bg-neutral-750 text-white border border-neutral-700'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-cyan-400" />
                          <span>Copiar al portapapeles</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center flex flex-col items-center justify-center text-neutral-500 text-xs">
              <Clipboard className="w-8 h-8 stroke-1 text-neutral-600 mb-2" />
              <p className="font-medium text-neutral-400">El portapapeles está vacío</p>
              <p className="text-[11px] text-neutral-500 mt-1 max-w-xs">
                Copia texto en tu iPhone o en este equipo y se sincronizará automáticamente aquí.
              </p>
            </div>
          )}
        </div>

        {/* Footer / Clear History */}
        {entries.length > 0 && (
          <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-500">
            <span>{entries.length} {entries.length === 1 ? 'elemento guardado' : 'elementos guardados'}</span>
            <button
              onClick={onClearHistory}
              className="text-neutral-500 hover:text-rose-400 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpiar historial</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
