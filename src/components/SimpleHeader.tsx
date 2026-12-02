import React, { useState, useRef, useEffect } from 'react';
import {
  Radio,
  Volume2,
  VolumeX,
  Edit2,
  Check,
  Bluetooth,
  Smartphone,
  Clipboard,
  Mic,
  Settings,
  Copy,
} from 'lucide-react';
import { DeviceOS, DeviceType } from '../types';
import { DeviceIcon } from './DeviceIcons';

interface SimpleHeaderProps {
  deviceName: string;
  onUpdateDeviceName: (name: string) => void;
  deviceOs: DeviceOS;
  deviceType: DeviceType;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenQR: () => void;
  onScanBluetooth: () => void;
  onToggleClipboard?: () => void;
  isClipboardOpen?: boolean;
  clipboardCount?: number;
  onToggleAudio?: () => void;
  isAudioOpen?: boolean;
  audioCount?: number;
  shareUrl?: string;
  peersCount: number;
}

export function SimpleHeader({
  deviceName,
  onUpdateDeviceName,
  deviceOs,
  deviceType,
  isMuted,
  onToggleMute,
  onOpenQR,
  onScanBluetooth,
  onToggleClipboard,
  isClipboardOpen = false,
  clipboardCount = 0,
  onToggleAudio,
  isAudioOpen = false,
  audioCount = 0,
  shareUrl = '',
}: SimpleHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(deviceName);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSettingsOpen]);

  const handleSave = () => {
    if (tempName.trim()) {
      onUpdateDeviceName(tempName.trim());
    }
    setIsEditing(false);
  };

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  return (
    <header className="w-full border-b border-neutral-800/60 bg-neutral-950/70 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <Radio className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">
            DropLink
          </span>
        </div>

        {/* Current Device Name */}
        <div className="flex items-center gap-1.5">
          {isEditing ? (
            <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-0.5">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                  if (e.key === 'Escape') setIsEditing(false);
                }}
                autoFocus
                className="bg-transparent text-xs text-white outline-none w-28 sm:w-36"
              />
              <button
                onClick={handleSave}
                className="text-cyan-400 hover:text-cyan-300 p-0.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setTempName(deviceName);
                setIsEditing(true);
              }}
              title="Cambiar nombre de dispositivo"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60 transition-colors cursor-pointer"
            >
              <DeviceIcon os={deviceOs} deviceType={deviceType} className="w-3.5 h-3.5 text-cyan-400" />
              <span className="truncate max-w-[130px] font-medium">{deviceName}</span>
              <Edit2 className="w-2.5 h-2.5 text-neutral-500" />
            </button>
          )}
        </div>

        {/* Hidden / Discreet Settings Button */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            title="Ajustes"
            aria-label="Ajustes"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              isSettingsOpen
                ? 'bg-neutral-900 text-neutral-200 opacity-100'
                : 'text-neutral-600 hover:text-neutral-300 opacity-25 hover:opacity-90'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          {isSettingsOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-neutral-900 border border-neutral-800 rounded-2xl p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Ajustes y herramientas
              </div>

              {onToggleClipboard && (
                <button
                  onClick={() => {
                    onToggleClipboard();
                    setIsSettingsOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    isClipboardOpen
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'text-neutral-200 hover:bg-neutral-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Clipboard className="w-4 h-4 text-cyan-400" />
                    <span>Portapapeles</span>
                  </span>
                  {clipboardCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">
                      {clipboardCount}
                    </span>
                  )}
                </button>
              )}

              {onToggleAudio && (
                <button
                  onClick={() => {
                    onToggleAudio();
                    setIsSettingsOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    isAudioOpen
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'text-neutral-200 hover:bg-neutral-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Mic className="w-4 h-4 text-emerald-400" />
                    <span>Audio / Nota de voz</span>
                  </span>
                  {audioCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      {audioCount}
                    </span>
                  )}
                </button>
              )}

              <button
                onClick={() => {
                  onScanBluetooth();
                  setIsSettingsOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Bluetooth className="w-4 h-4 text-blue-400" />
                <span>Buscar por Bluetooth</span>
              </button>

              <button
                onClick={() => {
                  onOpenQR();
                  setIsSettingsOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>AirDrop iPhone (QR)</span>
              </button>

              {shareUrl && (
                <button
                  onClick={handleCopyShareLink}
                  className="w-full px-3 py-2 rounded-xl text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">¡Enlace copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-neutral-400" />
                      <span>Copiar enlace</span>
                    </>
                  )}
                </button>
              )}

              <div className="my-1 border-t border-neutral-800" />

              <button
                onClick={() => {
                  onToggleMute();
                }}
                className="w-full px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-neutral-500" />
                    <span>Activar sonido</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-neutral-300" />
                    <span>Silenciar alertas</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
