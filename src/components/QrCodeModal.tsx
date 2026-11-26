import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, QrCode as QrIcon, ShieldCheck } from 'lucide-react';
import { LoyaltyCard } from '../types';
import { generateQrDataUrl } from '../lib/qr';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: LoyaltyCard | null;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose, card }) => {
  const [qrSrc, setQrSrc] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (card && isOpen) {
      // The QR code contains the customer's unique card token or code for the merchant counter scanner
      const qrPayload = card.token || card.shortCode || card.id;
      generateQrDataUrl(qrPayload, {
        width: 320,
        margin: 2,
        color: {
          dark: '#090a0f',
          light: '#ffffff'
        }
      }).then(setQrSrc);
    }
  }, [card, isOpen]);

  const handleCopyCode = () => {
    if (!card) return;
    navigator.clipboard.writeText(card.shortCode || card.token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && card && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md">
          {/* Backdrop Click */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose}
            className="absolute inset-0" 
          />

          {/* Modal Bottom Sheet on Mobile / Centered on Desktop */}
          <motion.div
            initial={{ y: '100%', opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl z-10 text-center"
          >
            {/* Header / Close button */}
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                AO VIVO NO BALCÃO
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-xl font-black text-white tracking-tight">
              Apresente ao Atendente
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              O atendente escaneará para registrar seus carimbos instantaneamente.
            </p>

            {/* QR Code Container */}
            <div className="my-5 p-4 bg-white rounded-2xl shadow-xl mx-auto w-fit relative group">
              {qrSrc ? (
                <img 
                  src={qrSrc} 
                  alt="QR Code do Cliente" 
                  className="w-56 h-56 object-contain rounded-lg"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-zinc-400">
                  <QrIcon className="w-12 h-12 animate-pulse text-zinc-300" />
                </div>
              )}

              {/* Establishment watermark in the center */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-amber-500 border-2 border-white shadow flex items-center justify-center text-zinc-950 font-black text-sm">
                {card.establishmentName ? card.establishmentName.charAt(0).toUpperCase() : 'D'}
              </div>
            </div>

            {/* Short Code Backup */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between">
              <div className="text-left">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Código Manual</p>
                <p className="font-mono text-lg font-black text-amber-400 tracking-wider">
                  {card.shortCode || 'DVS-8492'}
                </p>
              </div>
              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Sincronização em tempo real via Firebase
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
