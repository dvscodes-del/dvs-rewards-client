import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, RefreshCw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (slugOrUrl: string) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({ isOpen, onClose, onScanSuccess }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (isOpen) {
      setErrorMsg(null);
      setIsScanning(true);

      const scannerId = "client-qr-reader";
      const scanner = new Html5Qrcode(scannerId);
      scannerRef.current = scanner;

      scanner
        .start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 240, height: 240 },
          },
          (decodedText) => {
            if (isMounted) {
              onScanSuccess(decodedText);
              handleStop();
              onClose();
            }
          },
          () => {
            // ignore scan frame errors
          }
        )
        .catch((err) => {
          if (isMounted) {
            console.error("Camera access error:", err);
            setErrorMsg("Não foi possível acessar a câmera. Verifique as permissões do seu navegador.");
            setIsScanning(false);
          }
        });
    }

    return () => {
      isMounted = false;
      handleStop();
    };
  }, [isOpen]);

  const handleStop = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (e) {
        console.warn("Error stopping scanner:", e);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl text-center overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Camera className="w-4 h-4" />
                ESCANEAR RESTAURANTE
              </div>
              <button
                onClick={() => {
                  handleStop();
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-400 mb-4">
              Aponte sua câmera para o QR Code do restaurante no balcão para entrar no clube de vantagens.
            </p>

            {/* Video preview target */}
            <div className="relative w-full aspect-square bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
              <div id="client-qr-reader" className="w-full h-full" />

              {/* Scanning visual overlay */}
              {isScanning && !errorMsg && (
                <div className="absolute inset-8 border-2 border-amber-400/80 rounded-xl pointer-events-none animate-pulse">
                  <div className="w-full h-0.5 bg-amber-400 shadow-[0_0_12px_#f59e0b] animate-bounce mt-10" />
                </div>
              )}

              {errorMsg && (
                <div className="p-4 text-center">
                  <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
                  <p className="text-xs text-red-300">{errorMsg}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                handleStop();
                onClose();
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-zinc-900 text-zinc-300 font-semibold text-xs border border-zinc-800 hover:bg-zinc-800"
            >
              Fechar Câmera
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
