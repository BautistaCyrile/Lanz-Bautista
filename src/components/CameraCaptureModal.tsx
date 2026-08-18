import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, X, Check, Upload, AlertCircle } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoCaptured: (base64Image: string) => void;
  choreTitle?: string;
  room?: string;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onPhotoCaptured,
  choreTitle,
  room
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize or restart camera
  useEffect(() => {
    if (!isOpen || capturedPhoto) {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode, capturedPhoto]);

  const startCamera = async () => {
    setIsStartingCamera(true);
    setCameraError(null);
    stopCamera();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported by your browser environment. You can upload a photo below.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(e => console.log('Video play error:', e));
      }
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access in your browser or upload an image file.'
          : 'Could not access live camera. You can upload a photo file directly.'
      );
    } finally {
      setIsStartingCamera(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const takeSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');

    const width = video.videoWidth || 800;
    const height = video.videoHeight || 600;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flash effect
    setIsFlashActive(true);
    setTimeout(() => setIsFlashActive(false), 200);

    ctx.drawImage(video, 0, 0, width, height);

    // Add watermarked timestamp & room tag to proof photo
    ctx.fillStyle = 'rgba(76, 5, 25, 0.85)';
    ctx.fillRect(16, height - 48, width - 32, 36);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px sans-serif';
    const timestamp = new Date().toLocaleString();
    const tag = `EduClean Proof: ${room || 'Campus Area'} | ${timestamp}`;
    ctx.fillText(tag, 28, height - 25);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setCapturedPhoto(dataUrl);
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCapturedPhoto(event.target.result as string);
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleFacingMode = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  const retake = () => {
    setCapturedPhoto(null);
    setCameraError(null);
  };

  const confirmPhoto = () => {
    if (capturedPhoto) {
      onPhotoCaptured(capturedPhoto);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white border border-stone-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#4C0519] bg-[#6B0D28] text-white flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-[#4C0519] flex items-center justify-center font-extrabold shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                {capturedPhoto ? 'Review Cleaning Proof' : 'Take Progress Photo'}
              </h3>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 text-amber-200 hover:text-white hover:bg-black/20 rounded-lg transition-colors shrink-0 cursor-pointer"
            title="Close camera"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder / Preview Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[280px] sm:min-h-[360px] overflow-hidden">
          {isFlashActive && (
            <div className="absolute inset-0 bg-white z-20 pointer-events-none transition-opacity duration-200" />
          )}

          {capturedPhoto ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={capturedPhoto}
                alt="Captured Proof"
                className="max-h-[380px] sm:max-h-[420px] w-full object-contain bg-black"
              />
              <div className="absolute top-3 left-3 bg-[#6B0D28] text-amber-300 text-[11px] px-3 py-1 rounded-full font-bold flex items-center space-x-1 backdrop-blur-md shadow-md border border-amber-400/40">
                <Check className="w-3.5 h-3.5" />
                <span>Photo Proof Captured</span>
              </div>
            </div>
          ) : cameraError ? (
            <div className="p-6 text-center max-w-sm flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-950/80 border border-rose-800 flex items-center justify-center text-rose-400 mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-white mb-1">Camera Unavailable</p>
              <p className="text-xs text-stone-300 mb-5 leading-relaxed">{cameraError}</p>

              <button
                id="btn-upload-file-fallback"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-[#4C0519] text-xs font-black rounded-xl flex items-center justify-center space-x-2 transition-colors shadow-md active:scale-[0.98] cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Cleaning Photo from Device</span>
              </button>
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center bg-stone-950">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover max-h-[380px] sm:max-h-[420px]"
              />

              {/* Viewfinder Target Framing */}
              <div className="absolute inset-5 sm:inset-8 pointer-events-none border-2 border-dashed border-amber-400/60 rounded-2xl flex flex-col justify-between p-3">
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-t-2 border-l-2 border-amber-400" />
                  <div className="w-4 h-4 border-t-2 border-r-2 border-amber-400" />
                </div>
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-b-2 border-l-2 border-amber-400" />
                  <div className="w-4 h-4 border-b-2 border-r-2 border-amber-400" />
                </div>
              </div>

              {/* Camera Switch button */}
              <button
                type="button"
                onClick={toggleFacingMode}
                className="absolute top-3 right-3 p-2.5 bg-black/75 hover:bg-black text-amber-300 rounded-full backdrop-blur-md border border-amber-400/40 transition-colors z-10 cursor-pointer shadow-md"
                title="Switch Camera (Front/Rear)"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Hidden Canvas & File Input */}
          <canvas ref={canvasRef} className="hidden" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-3.5 bg-stone-50 border-t border-stone-200">
          {capturedPhoto ? (
            <div className="flex items-center space-x-2">
              <button
                id="btn-retake-photo"
                onClick={retake}
                className="flex-1 py-2.5 px-3 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold border border-stone-300 rounded-xl flex items-center justify-center space-x-1.5 transition-colors min-h-[40px] active:scale-[0.98] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>

              <button
                id="btn-confirm-photo"
                onClick={confirmPhoto}
                className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-[#4C0519] text-xs font-extrabold rounded-xl flex items-center justify-center space-x-1.5 transition-colors shadow-sm min-h-[40px] active:scale-[0.98] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Use Photo</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <button
                id="btn-snap-camera"
                onClick={takeSnapshot}
                disabled={Boolean(cameraError) || isStartingCamera}
                className="w-full py-3 px-4 bg-[#6B0D28] hover:bg-[#520A1F] text-amber-300 text-xs font-black rounded-xl flex items-center justify-center space-x-2 transition-all shadow-md disabled:opacity-50 min-h-[42px] active:scale-[0.98] cursor-pointer"
              >
                <div className="w-4 h-4 rounded-full border-2 border-amber-300 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-amber-300 rounded-full" />
                </div>
                <span>Take Photo</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
