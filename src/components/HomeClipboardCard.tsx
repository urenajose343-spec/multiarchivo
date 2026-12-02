import React, { useState } from 'react';
import { ClipboardEntry } from '../types';
import { Clipboard, Send, Copy, Check, ExternalLink, RefreshCw, ChevronRight } from 'lucide-react';

interface HomeClipboardCardProps {
  entries: ClipboardEntry[];
  onSendText: (text: string) => void;
  onFetchRemote: () => Promise<ClipboardEntry | null>;
  onOpenFull: () => void;
}

export function HomeClipboardCard({
  entries,
  onSendText,
  onFetchRemote,
  onOpenFull,
}: HomeClipboardCardProps) {
  const [text, setText] = useState('');
  const [copiedLatest, setCopiedLatest] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const latest = entries[0] || null;

  const handleSend = () => {
    if (!text.trim()) return;
    onSendText(text.trim());
    setText('');
  };

  const handlePasteAndSend = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clip = await navigator.clipboard.readText();
        if (clip && clip.trim()) {
          onSendText(clip.trim());
          return;
        }
      }
      onOpenFull();
    } catch {
      onOpenFull();
    }
  };

  const handleFetch = async () => {
    setIsFetching(true);
    try {
      const item = await onFetchRemote();
      if (item && item.text && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(item.text).catch(() => {});
        setCopiedLatest(true);
        setTimeout(() => setCopiedLatest(false), 2000);
      }
    } finally {
      setIsFetching(false);
    }
  };

  const handleCopyLatest = async () => {
    if (!latest) return;
    try {
      await navigator.clipboard.writeText(latest.text);
      setCopiedLatest(true);
      setTimeout(() => setCopiedLatest(false), 2000);
    } catch {}
  };

  return (
    <div className="w-full max-w-sm mt-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-3.5 shadow-lg">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2.5">
        <button
          type="button"
          onClick={onOpenFull}
          className="flex items-center gap-2 text-xs font-semibold text-neutral-200 hover:text-cyan-400 transition-colors cursor-pointer"
        >
          <div className="w-6 h-6 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
            <Clipboard className="w-3.5 h-3.5" />
          </div>
          <span>Portapapeles</span>
          {entries.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-mono">
              {entries.length}
            </span>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
        </button>

        <button
          type="button"
          onClick={handleFetch}
          disabled={isFetching}
          title="Obtener último texto remoto"
          className="px-2 py-1 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-[11px] font-medium text-neutral-400 hover:text-emerald-400 flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Sincronizar</span>
        </button>
      </div>

      {/* Quick Send Input */}
      <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 focus-within:border-cyan-500/50 rounded-xl p-1.5 transition-colors">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Escribe o pega texto o enlace..."
          className="flex-1 bg-transparent px-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none min-w-0"
        />

        {text.trim() ? (
          <button
            type="button"
            onClick={handleSend}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-neutral-950 text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
          >
            <Send className="w-3 h-3" />
            <span>Enviar</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePasteAndSend}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 text-xs font-medium transition-colors shrink-0 cursor-pointer"
            title="Pegar y enviar portapapeles"
          >
            Pegar
          </button>
        )}
      </div>

      {/* Latest Clipboard Item Preview */}
      {latest && (
        <div className="mt-2.5 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-neutral-500 truncate">
              Último de <span className="text-neutral-300 font-medium">{latest.senderName}</span>
            </p>
            <p className="text-xs text-neutral-200 font-mono truncate mt-0.5">
              {latest.text}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {latest.isUrl && (
              <a
                href={latest.text.startsWith('http') ? latest.text : `https://${latest.text}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir enlace"
                className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-cyan-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyLatest}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1 border transition-colors cursor-pointer ${
                copiedLatest
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-neutral-950 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
              }`}
            >
              {copiedLatest ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-cyan-400" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
