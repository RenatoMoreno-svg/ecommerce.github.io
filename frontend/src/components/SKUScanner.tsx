import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Zap, Check, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';

interface SKUScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (sku: string) => void;
}

export const SKUScanner: React.FC<SKUScannerProps> = ({ isOpen, onClose, onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const animationIdRef = useRef<number>();

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationIdRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animationIdRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
      const scannedValue = code.data;
      setScannedCode(scannedValue);
      setIsProcessing(true);
      
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      setIsScanning(false);
      
      // Chamar o callback para processar o SKU
      onScan(scannedValue);
    } else {
      animationIdRef.current = requestAnimationFrame(scanFrame);
    }
  };

  const startScanning = async () => {
    try {
      setError(null);
      setScannedCode(null);
      setIsScanning(true);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Câmera não disponível. Use HTTPS ou localhost.');
        setIsScanning(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          scanFrame();
        };
      }
    } catch (err) {
      let errorMessage = 'Erro ao acessar câmera';
      
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          errorMessage = 'Permissão negada. Clique em permitir para acessar a câmera.';
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'Câmera não encontrada neste dispositivo.';
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'Câmera já está em uso por outro aplicativo.';
        } else if (err.name === 'SecurityError') {
          errorMessage = 'Câmera não disponível. Use HTTPS ou localhost.';
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setIsScanning(false);
      console.error('Camera error:', err);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      // Resetar estados quando fechar
      setIsProcessing(false);
      setError(null);
      setScannedCode(null);
      return;
    }

    startScanning();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [isOpen, onScan]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/80 z-40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Scanner Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Camera size={24} />
                  </motion.div>
                  <h2 className="text-lg font-bold">Escanear SKU</h2>
                </div>
                <motion.button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={20} />
                </motion.button>
              </div>

              {/* Scanner Area */}
              <div className="relative bg-black p-4 aspect-square flex items-center justify-center">
                {isProcessing ? (
                  <motion.div
                    className="flex flex-col items-center justify-center h-full gap-4"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                      className="text-5xl"
                    >
                      ⏳
                    </motion.div>
                    <p className="text-gray-300 text-center font-semibold text-lg">
                      Processando...
                    </p>
                    <p className="text-gray-400 text-xs px-4">{scannedCode}</p>
                  </motion.div>
                ) : isScanning ? (
                  <>
                    <video
                      ref={videoRef}
                      className="absolute inset-0 w-full h-full object-cover"
                      playsInline
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Scanner Frame Overlay */}
                    <motion.div
                      className="absolute w-64 h-64 border-2 border-green-400 rounded-2xl"
                      animate={{
                        boxShadow: ['0 0 0 0 rgba(34, 197, 94, 0.7)', '0 0 0 20px rgba(34, 197, 94, 0)'],
                      }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />

                    {/* Scanning Line */}
                    <motion.div
                      className="absolute w-56 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent"
                      animate={{ top: ['20%', '80%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </>
                ) : scannedCode ? (
                  <motion.div
                    className="flex flex-col items-center justify-center h-full gap-4"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6 }}
                      className="text-6xl"
                    >
                      ✓
                    </motion.div>
                    <p className="text-green-400 text-center font-semibold text-lg">
                      Código Escaneado!
                    </p>
                    <p className="text-gray-300 text-sm break-all px-4">{scannedCode}</p>
                  </motion.div>
                ) : error ? (
                  <motion.div
                    className="flex flex-col items-center justify-center gap-4"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <div className="text-6xl">⚠️</div>
                    <p className="text-red-400 text-center font-semibold">{error}</p>
                    <p className="text-gray-300 text-xs px-4 text-center">
                      {error.includes('Permissão') 
                        ? 'Vá para as configurações do navegador e permita o acesso à câmera'
                        : 'Certifique-se de que a câmera está habilitada nas permissões do navegador'}
                    </p>
                    <motion.button
                      onClick={startScanning}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Tentar Novamente
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div
                    className="flex flex-col items-center justify-center gap-4"
                    animate={{ opacity: [0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Zap size={48} className="text-gray-500" />
                    <p className="text-gray-500 text-center">Carregando câmera...</p>
                  </motion.div>
                )}
              </div>

              {/* Footer */}
              <motion.div
                className="p-6 space-y-3 bg-gray-50 border-t border-gray-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex gap-3">
                  <motion.button
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Fechar
                  </motion.button>
                  {scannedCode && (
                    <motion.button
                      onClick={onClose}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Usar Este Código
                    </motion.button>
                  )}
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {isScanning ? 'Posicione o código no centro da tela' : 'Código de barras ou QR code'}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
