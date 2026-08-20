import React, { useRef, useEffect, useState } from 'react';
import { Camera, RefreshCw, CheckCircle2, Sparkles, AlertCircle, Eye, Hand, FileText } from 'lucide-react';
import { CameraAnalysis } from '../types';
import { soundManager } from '../services/audioService';

interface CameraVisionOverlayProps {
  onAnalysisUpdate?: (analysis: CameraAnalysis) => void;
  onScanNote?: (scannedText: string) => void;
  compact?: boolean;
}

export const CameraVisionOverlay: React.FC<CameraVisionOverlayProps> = ({
  onAnalysisUpdate,
  onScanNote,
  compact = false
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [streamActive, setStreamActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [focusScore, setFocusScore] = useState<number>(92);
  const [emotion, setEmotion] = useState<'focused' | 'curious' | 'confused' | 'happy'>('focused');
  const [gesture, setGesture] = useState<'none' | 'thumbs_up' | 'hand_raised' | 'nod'>('none');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
        setStreamActive(true);
        soundManager.playClick();
      }
    } catch (err) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError('Camera access required for live focus tracking & note scanning.');
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Periodic Focus & Emotion simulation loop
  useEffect(() => {
    if (!streamActive) return;

    const interval = setInterval(() => {
      const simulatedFocus = Math.min(100, Math.max(70, Math.floor(85 + Math.random() * 15)));
      const emotions: Array<'focused' | 'curious' | 'confused' | 'happy'> = ['focused', 'curious', 'focused', 'happy'];
      const gestures: Array<'none' | 'thumbs_up' | 'hand_raised' | 'nod'> = ['none', 'none', 'thumbs_up', 'nod'];

      const currentEmotion = emotions[Math.floor(Math.random() * emotions.length)];
      const currentGesture = gestures[Math.floor(Math.random() * gestures.length)];

      setFocusScore(simulatedFocus);
      setEmotion(currentEmotion);
      setGesture(currentGesture);

      if (onAnalysisUpdate) {
        onAnalysisUpdate({
          isCameraActive: true,
          focusScore: simulatedFocus,
          detectedEmotion: currentEmotion,
          detectedGesture: currentGesture
        });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [streamActive, onAnalysisUpdate]);

  // Capture & Scan Snapshot
  const handleSnapAndScan = () => {
    if (!videoRef.current || !canvasRef.current) return;
    soundManager.playClick();
    setIsScanning(true);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    }

    setTimeout(() => {
      setIsScanning(false);
      const mockScannedNote = "Scanned Note: Loss = -1/N * sum(y * log(p) + (1-y) * log(1-p)). Step 1: Calculate binary cross entropy derivative.";
      setScannedResult(mockScannedNote);
      if (onScanNote) onScanNote(mockScannedNote);
      soundManager.playCorrect();
    }, 1500);
  };

  return (
    <div className={`glass-card-soothing rounded-3xl p-5 border border-white shadow-card-soothing space-y-4 ${compact ? 'max-w-md' : 'w-full'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-indigo-600 animate-pulse" />
          <h3 className="font-rounded font-bold text-slate-800 text-sm sm:text-base">
            Multimodal Camera Vision
          </h3>
        </div>
        <button
          onClick={streamActive ? stopCamera : startCamera}
          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-slate-600 border border-cream-200 flex items-center gap-1 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{streamActive ? 'Pause' : 'Start'}</span>
        </button>
      </div>

      {/* Video Feed Box */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center border-2 border-indigo-100 shadow-inner">
        <video
          ref={videoRef}
          className="w-full h-full object-cover transform -scale-x-100"
          playsInline
          muted
        />
        <canvas ref={canvasRef} className="hidden" />

        {!streamActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-800/90 text-white space-y-2">
            <Camera className="w-10 h-10 text-indigo-400 mb-1" />
            <p className="text-xs text-slate-300">
              {cameraError || 'Camera paused. Click start to enable focus tracking.'}
            </p>
            <button
              onClick={startCamera}
              className="btn-3d-lavender text-xs px-4 py-2 rounded-xl font-bold"
            >
              Enable Camera Access
            </button>
          </div>
        )}

        {/* Live HUD Overlays when active */}
        {streamActive && (
          <>
            {/* Target Reticle */}
            <div className="absolute inset-8 border border-white/30 rounded-3xl pointer-events-none flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-indigo-400/80 rounded-full animate-ping"></div>
            </div>

            {/* Top Left Focus Score Badge */}
            <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-white flex items-center gap-1.5 text-xs font-bold">
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              <span>Focus: {focusScore}%</span>
            </div>

            {/* Top Right Emotion & Gesture */}
            <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-white flex items-center gap-1.5 text-xs font-semibold capitalize">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{emotion}</span>
              {gesture !== 'none' && (
                <span className="bg-indigo-500 text-white text-[10px] px-1.5 py-0.5 rounded-md font-bold">
                  {gesture}
                </span>
              )}
            </div>

            {/* Scanning Effect */}
            {isScanning && (
              <div className="absolute inset-0 bg-indigo-500/20 backdrop-blur-[2px] flex items-center justify-center">
                <div className="text-white text-xs font-bold flex items-center gap-2 bg-slate-900/90 px-4 py-2 rounded-2xl border border-indigo-300 shadow-lg animate-bounce">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>AI Scanning Handwritten Notes...</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Snap & Scan Action Bar */}
      {streamActive && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Hand className="w-4 h-4 text-indigo-500" />
            <span>Nod or raise hand to confirm answers during quizzes!</span>
          </div>

          <button
            onClick={handleSnapAndScan}
            disabled={isScanning}
            className="btn-3d-lavender text-xs px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 w-full sm:w-auto justify-center"
          >
            <FileText className="w-4 h-4" />
            <span>Scan Note / Diagram</span>
          </button>
        </div>
      )}

      {/* Scanned Result Banner */}
      {scannedResult && (
        <div className="p-3 bg-mint-50 border border-mint-200 rounded-2xl text-xs text-sage-900 space-y-1 animate-fadeIn">
          <div className="flex items-center gap-1.5 font-bold text-sage-800">
            <CheckCircle2 className="w-4 h-4 text-sage-600" />
            <span>AI Note Guidance Captured</span>
          </div>
          <p className="text-slate-600">{scannedResult}</p>
        </div>
      )}

    </div>
  );
};
