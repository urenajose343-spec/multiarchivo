import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, X, Smartphone, Camera, ArrowDownToLine, Share2, Sparkles } from 'lucide-react';

interface SimpleQRModalProps {
  shareUrl: string;
  onClose: () => void;
}

export function SimpleQRModal({ shareUrl, onClose }: SimpleQRModalProps) {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (shareUrl) {
      QRCode.toDataURL(shareUrl, {
        width: 320,
        margin: 2,
        color: { dark: '#0a0a0a', light: '#ffffff' },
      }).then(setQrUrl);
    }
  }, [shareUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-700/80 rounded-3xl p-6 shadow-2xl text-center relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AirDrop para iPhone & Móviles</span>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Recibir archivos desde iPhone
        </h3>
        <p className="text-xs text-neutral-400 mt-1 max-w-xs mx-auto">
          Abre la <strong>Cámara</strong> de tu iPhone y enfoca este código para transferir fotos o documentos directamente.
        </p>

        {/* QR Image */}
        <div className="my-4 p-3.5 bg-white rounded-2xl w-fit mx-auto shadow-inner">
          {qrUrl ? (
            <img src={qrUrl} alt="Código QR para iPhone" className="w-52 h-52 sm:w-56 sm:h-56" />
          ) : (
            <div className="w-52 h-52 flex items-center justify-center text-xs text-neutral-500">
              Generando QR...
            </div>
          )}
        </div>

        {/* 3 Simple Steps */}
        <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-3.5 text-left text-xs space-y-2.5 mb-4">
          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 font-bold text-[11px] mt-0.5">
              1
            </div>
            <div>
              <span className="font-semibold text-neutral-200">Enfoca con la Cámara de tu iPhone</span>
              <p className="text-neutral-400 text-[11px]">Toca el aviso amarillo en pantalla para abrir DropLink en Safari ya emparejado.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 font-bold text-[11px] mt-0.5">
              2
            </div>
            <div>
              <span className="font-semibold text-neutral-200">Toca este receptor y elige tus archivos</span>
              <p className="text-neutral-400 text-[11px]">Envía fotos de la Fototeca (incluso HEIC), vídeos 4K o archivos de iCloud.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold text-[11px] mt-0.5">
              3
            </div>
            <div>
              <span className="font-semibold text-emerald-400">Descarga directa sin confirmación</span>
              <p className="text-neutral-400 text-[11px]">En este dispositivo el archivo se recibe y se guarda automáticamente.</p>
            </div>
          </div>
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="w-full py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-750 text-xs font-semibold text-neutral-200 hover:text-white border border-neutral-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400">¡Enlace copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-cyan-400" />
              <span>Copiar enlace directo</span>
            </>
          )}
        </button>

        {/* iOS Share Sheet tip */}
        <p className="text-[11px] text-neutral-500 mt-3 flex items-center justify-center gap-1.5">
          <Share2 className="w-3 h-3 text-neutral-400 shrink-0" />
          <span>Tip iOS: En Safari pulsa <strong>Compartir &gt; Añadir a pantalla de inicio</strong></span>
        </p>
      </div>
    </div>
  );
}
