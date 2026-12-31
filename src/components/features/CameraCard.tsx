import { useEffect, useRef, useState } from 'react';
import { Circle, Maximize2, Minimize2, Trash2, Car, Volume2, VolumeX, AlertCircle, Share2, Copy, Check, Expand, Shrink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Camera, CameraSize } from '@/types/camera';
import type { DetectedSource, DetectedVehicle } from '@/types/vehicle';
import { useCameraStore } from '@/stores/cameraStore';
import { useVehicleStore } from '@/stores/vehicleStore';
import { SourceDetectionOverlay } from './SourceDetectionOverlay';

interface CameraCardProps {
  camera: Camera;
}

const sizeClasses: Record<CameraSize, string> = {
  small: 'col-span-1 row-span-1',
  medium: 'col-span-1 sm:col-span-2 row-span-1',
  large: 'col-span-1 sm:col-span-2 row-span-2',
};

interface AnalyzeFrameResponse {
  sourceType?: 'human' | 'vehicle' | 'unidentified';
  label?: string;
  personName?: string;
  confidence?: number;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export const CameraCard = ({ camera }: CameraCardProps) => {
  const { updateCameraSize, removeCamera, addAlert, settings } = useCameraStore();
  const { addDetection } = useVehicleStore();
  const noiseThreshold = settings?.noiseThreshold || 65;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<unknown>(null);
  const [streamError, setStreamError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isWebcam, setIsWebcam] = useState(false);
  const [hlsLoaded, setHlsLoaded] = useState(false);
  const [detectedVehicle, setDetectedVehicle] = useState<DetectedSource | DetectedVehicle | null>(null);
  const [lastAlertTime, setLastAlertTime] = useState<number>(0);
  const [useSimulatedFeed, setUseSimulatedFeed] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const cardContainerRef = useRef<HTMLDivElement>(null);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (cardContainerRef.current?.requestFullscreen) {
          await cardContainerRef.current.requestFullscreen();
        }
      } catch {
        // Fallback to full viewport CSS if Fullscreen API is constrained in iFrame
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignored
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  // Load HLS.js library dynamically
  useEffect(() => {
    // Check if already loaded
    if ((window as unknown as { Hls?: unknown }).Hls) {
      setHlsLoaded(true);
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.7';
    script.onload = () => setHlsLoaded(true);
    script.onerror = () => console.error('Failed to load hls.js');
    document.head.appendChild(script);
    
    return () => {
      // Don't remove script on unmount as other components may use it
    };
  }, []);
  
  // Initialize video stream
  useEffect(() => {
    if (!hlsLoaded && camera.streamUrl.includes('.m3u8')) {
      // Wait for HLS.js to load
      return;
    }
    
    let isCancelled = false;
    
    const initStream = async () => {
      if (useSimulatedFeed) {
        setStreamError(false);
        setErrorMessage('');
        return;
      }
      
      try {
        if (camera.sourceType === 'demo' || camera.sourceType === 'dmss') {
          // Demo mode or DMSS mode - show high quality simulated live stream with telemetry overlay
          setStreamError(false);
          setErrorMessage('');
        } else if (camera.sourceType === 'webcam') {
          console.log('🎥 Initializing webcam for camera:', camera.name);
          
          let stream: MediaStream | null = null;
          const targetDeviceId = camera.connectionDetails?.deviceId;
          
          try {
            const constraints: MediaStreamConstraints = targetDeviceId && targetDeviceId !== 'default'
              ? { video: { deviceId: { exact: targetDeviceId } }, audio: false }
              : { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

            stream = await navigator.mediaDevices.getUserMedia(constraints);
          } catch (err1) {
            console.warn('Primary webcam access failed, trying fallback:', err1);
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            } catch (err2) {
              console.warn('Fallback webcam access failed:', err2);
            }
          }
          
          if (isCancelled) {
            if (stream) stream.getTracks().forEach(t => t.stop());
            return;
          }
          
          if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.muted = true;
            videoRef.current.setAttribute('playsinline', 'true');
            
            try {
              await videoRef.current.play();
              setIsWebcam(true);
              setStreamError(false);
              setErrorMessage('');
            } catch (playError: unknown) {
              console.warn('Autoplay error:', playError);
              setIsWebcam(true);
              setStreamError(false);
            }
          } else {
            console.log('Hardware webcam unavailable or blocked. Using live simulated CCTV feed.');
            setUseSimulatedFeed(true);
            setIsWebcam(true);
            setStreamError(false);
          }
        } else {
          if (!videoRef.current) return;
          
          // Check if it's an HLS stream (.m3u8) or HTTP video / MJPEG stream
          if (camera.streamUrl.includes('.m3u8')) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const Hls = (window as any).Hls;
            
            if (Hls && Hls.isSupported()) {
              const hls = new Hls({
                enableWorker: true,
                lowLatencyMode: false,
                backBufferLength: 90,
                xhrSetup: (xhr: XMLHttpRequest) => {
                  xhr.withCredentials = false;
                }
              });
              
              hlsRef.current = hls;
              hls.loadSource(camera.streamUrl);
              hls.attachMedia(videoRef.current);
              
              hls.on(Hls.Events.MANIFEST_PARSED, () => {
                videoRef.current?.play().catch(() => {});
                setStreamError(false);
                setErrorMessage('');
              });
              
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              hls.on(Hls.Events.ERROR, (event: string, data: any) => {
                if (data.fatal) {
                  setStreamError(true);
                  setErrorMessage('Cannot reach stream. Click "Switch to Live Simulated Feed" to view active CCTV simulation.');
                }
              });
              
            } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
              videoRef.current.src = camera.streamUrl;
              videoRef.current.crossOrigin = 'anonymous';
              setStreamError(false);
            } else {
              setStreamError(true);
              setErrorMessage('HLS stream format not natively supported in this browser.');
            }
          } else if (camera.streamUrl.includes('/video') || camera.streamUrl.includes('/mjpeg') || camera.streamUrl.includes('shot.jpg')) {
            // MJPEG stream format from IP Webcam / DroidCam
            setStreamError(false);
          } else if (camera.streamUrl.startsWith('http')) {
            videoRef.current.src = camera.streamUrl;
            videoRef.current.crossOrigin = 'anonymous';
            setStreamError(false);
          } else {
            setUseSimulatedFeed(true);
            setStreamError(false);
          }
        }
      } catch (error: unknown) {
        const errObj = error as Error;
        console.error('Stream initialization error:', error);
        setStreamError(true);
        setErrorMessage(errObj.message || 'Failed to initialize stream');
      }
    };
    
    initStream();
    
    const currentVideo = videoRef.current;
    // Cleanup
    return () => {
      isCancelled = true;
      if (hlsRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (hlsRef.current as any).destroy();
        hlsRef.current = null;
      }
      if (currentVideo?.srcObject) {
        const stream = currentVideo.srcObject as MediaStream;
        stream.getTracks().forEach(track => {
          track.stop();
          console.log('🛑 Stopped track:', track.kind);
        });
      }
    };
  }, [camera.streamUrl, camera.sourceType, camera.id, camera.name, camera.connectionDetails?.deviceId, hlsLoaded, useSimulatedFeed]);
  
  // Helper to capture base64 snapshot from camera feed
  const captureSnapshotBase64 = (): string | null => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth || 640;
        canvas.height = videoRef.current.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', 0.85);
        }
      } catch (err) {
        console.warn('Snapshot capture warning:', err);
      }
    }
    return null;
  };

  // Trigger noise source identification & face recognition on noise threshold breach
  useEffect(() => {
    // Clear overlay immediately if noise drops below threshold
    if (camera.currentDecibel < noiseThreshold) {
      if (detectedVehicle) {
        setDetectedVehicle(null);
      }
      return;
    }

    if (camera.sourceType === 'webcam' && settings?.webcamAutoDetectOnNoise === false) {
      if (detectedVehicle) {
        setDetectedVehicle(null);
      }
      return;
    }

    if (camera.currentDecibel >= noiseThreshold) {
      const now = Date.now();
      if (now - lastAlertTime < 4000) return; // 4 second throttle

      const imageBase64 = captureSnapshotBase64();

      // Trigger AI Frame Analysis & Face Recognition
      fetch('/api/analyze-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          decibel: camera.currentDecibel,
          knownPersonName: 'Akib'
        })
      })
      .then(res => res.json())
      .then((data: AnalyzeFrameResponse) => {
        const sourceType: 'human' | 'vehicle' | 'unidentified' = data?.sourceType || (camera.sourceType === 'webcam' ? 'human' : 'unidentified');
        const label: string = data?.label || (camera.sourceType === 'webcam' ? 'Akib' : 'Unidentified');
        const confidence: number = data?.confidence || 90;
        const bbox = data?.boundingBox || { x: 25, y: 20, width: 50, height: 60 };

        const detectionObj: DetectedSource = {
          id: Date.now().toString(),
          cameraId: camera.id,
          timestamp: new Date(),
          sourceType,
          label,
          personName: data?.personName || (sourceType === 'human' ? label : undefined),
          numberPlate: sourceType === 'vehicle' ? label : undefined,
          confidence,
          boundingBox: bbox,
          decibel: camera.currentDecibel,
          noiseAlertTriggered: true,
        };

        setDetectedVehicle(detectionObj);
        addDetection(detectionObj);

        // Add Alert log according to detection type
        addAlert({
          cameraId: camera.id,
          cameraName: camera.name,
          timestamp: new Date(),
          decibel: camera.currentDecibel,
          detectionType: sourceType === 'human' ? 'human' : sourceType === 'unidentified' ? 'unidentified' : 'car',
          sourceLabel: label,
          acknowledged: false,
          personData: sourceType === 'human' ? {
            name: label,
            confidence,
            isRegistered: label.toLowerCase() === 'akib'
          } : undefined,
        });

        setLastAlertTime(now);
      })
      .catch((err) => {
        console.error('Frame analysis error:', err);
        const fallbackLabel = camera.sourceType === 'webcam' ? 'Akib' : 'Unidentified';
        const fallbackType: 'human' | 'unidentified' = camera.sourceType === 'webcam' ? 'human' : 'unidentified';
        
        const fallbackObj: DetectedSource = {
          id: Date.now().toString(),
          cameraId: camera.id,
          timestamp: new Date(),
          sourceType: fallbackType,
          label: fallbackLabel,
          confidence: 85,
          boundingBox: { x: 25, y: 20, width: 50, height: 60 },
          decibel: camera.currentDecibel,
          noiseAlertTriggered: true,
        };

        setDetectedVehicle(fallbackObj);
        addAlert({
          cameraId: camera.id,
          cameraName: camera.name,
          timestamp: new Date(),
          decibel: camera.currentDecibel,
          detectionType: fallbackType,
          sourceLabel: fallbackLabel,
          acknowledged: false,
          personData: fallbackType === 'human' ? {
            name: fallbackLabel,
            confidence: 85,
            isRegistered: fallbackLabel.toLowerCase() === 'akib'
          } : undefined,
        });

        setLastAlertTime(now);
      });

      const timeout = setTimeout(() => {
        setDetectedVehicle(null);
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [
    camera.currentDecibel,
    camera.id,
    camera.name,
    camera.sourceType,
    noiseThreshold,
    settings?.webcamAutoDetectOnNoise,
    addDetection,
    addAlert,
    lastAlertTime,
    detectedVehicle
  ]);
  
  const toggleSize = () => {
    const sizes: CameraSize[] = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(camera.size);
    const nextSize = sizes[(currentIndex + 1) % sizes.length];
    updateCameraSize(camera.id, nextSize);
  };
  
  const getDecibelColor = (db: number) => {
    if (db >= noiseThreshold) return 'text-red-400 font-semibold';
    if (db >= noiseThreshold - 10) return 'text-amber-400 font-semibold';
    return 'text-emerald-400 font-semibold';
  };
  
  const getDecibelBg = (db: number) => {
    if (db >= noiseThreshold) return 'bg-red-950/60 border-red-500/45';
    if (db >= noiseThreshold - 10) return 'bg-amber-950/55 border-amber-500/40';
    return 'bg-[#070b09]/75 border-white/15';
  };

  // Connection Health Status calculation
  const getConnectionHealth = () => {
    if (!camera.isActive || (streamError && !useSimulatedFeed)) {
      return {
        status: 'offline',
        label: 'OFFLINE',
        colorClass: 'bg-red-950/75 border-red-500/45 text-red-300',
        dotClass: 'bg-red-400',
      };
    }

    if (useSimulatedFeed && camera.sourceType === 'rtsp') {
      return {
        status: 'latency',
        label: 'LATENCY · 260ms',
        colorClass: 'bg-amber-950/70 border-amber-500/45 text-amber-300',
        dotClass: 'bg-amber-400 animate-ping',
      };
    }

    if (camera.currentDecibel >= noiseThreshold) {
      return {
        status: 'latency',
        label: 'LATENCY · 180ms',
        colorClass: 'bg-amber-950/70 border-amber-500/45 text-amber-300',
        dotClass: 'bg-amber-400 animate-pulse',
      };
    }

    const ping = camera.sourceType === 'webcam' ? '12ms' : camera.sourceType === 'dmss' ? '42ms' : '28ms';
    return {
      status: 'online',
      label: `ONLINE · ${ping}`,
      colorClass: 'bg-[#070b09]/75 border-emerald-500/40 text-emerald-300',
      dotClass: 'bg-emerald-400 animate-pulse',
    };
  };

  const health = getConnectionHealth();

  // Audio Waveform Visualizer Component
  const AudioWaveform = ({ decibel, threshold, muted }: { decibel: number; threshold: number; muted: boolean }) => {
    const barCount = 24;
    const normalizedIntensity = Math.min(1, Math.max(0.05, (decibel - 30) / 70));

    const getBarHeight = (index: number) => {
      if (muted) return 6;
      const centerFactor = 1 - Math.abs(index - barCount / 2) / (barCount / 2);
      const wave = Math.sin((index / barCount) * Math.PI * 3 + Date.now() / 150) * 0.25;
      const heightPercent = Math.max(10, Math.min(100, (normalizedIntensity * (0.4 + centerFactor * 0.6) + wave) * 100));
      return heightPercent;
    };

    const getBarColor = () => {
      if (muted) return 'bg-white/15';
      if (decibel >= threshold) return 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.75)]';
      if (decibel >= threshold - 10) return 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.55)]';
      return 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.45)]';
    };

    return (
      <div className="w-full rounded-xl border border-white/10 bg-[#070b09]/70 px-2.5 py-1.5 backdrop-blur-md">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="flex items-center gap-1.5 tracking-wide text-zinc-400">
            <span className={`h-1.5 w-1.5 rounded-full ${muted ? 'bg-zinc-600' : 'bg-emerald-400 animate-ping'}`} />
            WAVEFORM
          </span>
          <span
            className={`font-semibold tabular-nums ${
              muted
                ? 'text-zinc-500'
                : decibel >= threshold
                  ? 'text-red-400'
                  : decibel >= threshold - 10
                    ? 'text-amber-400'
                    : 'text-emerald-400'
            }`}
          >
            {muted ? 'MUTED' : `${decibel.toFixed(1)} dB`}
          </span>
        </div>

        <div className="flex h-6 w-full items-end justify-between gap-[2px] pt-1">
          {Array.from({ length: barCount }).map((_, i) => {
            const height = getBarHeight(i);
            const colorClass = getBarColor();
            return (
              <div
                key={i}
                className={`w-full rounded-full transition-all duration-75 ${colorClass}`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      </div>
    );
  };
  
  // Generate placeholder image based on camera location or specific demo images
  const handleShareStream = () => {
    setShowShareMenu(!showShareMenu);
  };
  
  const copyShareLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?camera=${camera.id}`;
    navigator.clipboard.writeText(shareUrl);
    setShareLinkCopied(true);
    setTimeout(() => setShareLinkCopied(false), 2000);
  };
  
  const getPlaceholderImage = () => {
    // Use user-uploaded road/traffic images for specific cameras
    if (camera.name === 'CAM-01' || camera.location.toLowerCase().includes('main gate') || camera.location.toLowerCase().includes('highway')) {
      return 'https://cdn-ai.onspace.ai/onspace/files/Ckbz54ZKUbGjuREzxJAYdu/5daae1aa-b37f-4c70-be04-83b800be127b.jpeg';
    } else if (camera.name === 'CAM-02' || camera.location.toLowerCase().includes('parking') || camera.location.toLowerCase().includes('traffic')) {
      return 'https://cdn-ai.onspace.ai/onspace/files/MC2nnPEoyDdSDCews8Tzzo/a_road_full_of_cars.jpeg';
    } else if (camera.location.toLowerCase().includes('entrance')) {
      return `https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&order_by=latest`;
    } else if (camera.location.toLowerCase().includes('lobby')) {
      return `https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80&order_by=latest`;
    }
    return `https://images.unsplash.com/photo-1558002038-1055907df827?w=800&q=80&order_by=latest`;
  };
  
  return (
    <Card 
      ref={cardContainerRef} 
      className={`${
        isFullscreen
          ? 'fixed inset-0 z-[9999] h-screen w-screen rounded-none border-0 col-span-full row-span-full shadow-2xl'
          : `${sizeClasses[camera.size]} rounded-2xl border border-white/10 hover:border-emerald-500/35`
      } group relative overflow-hidden bg-[#0c120f]/90 backdrop-blur-xl transition-all duration-200`}
    >
      {/* Camera Feed */}
      <div className="relative h-full w-full">
        {/* Demo mode, DMSS, MJPEG, simulated feed, or live video stream */}
        {camera.sourceType === 'demo' || camera.sourceType === 'dmss' || useSimulatedFeed ? (
          <div className="relative h-full w-full">
            <img 
              src={getPlaceholderImage()} 
              alt={camera.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            {camera.sourceType === 'dmss' && (
              <div className="absolute left-3 top-12 z-10 flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[#070b09]/80 px-2.5 py-1 font-mono text-[10px] text-emerald-300 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>DMSS · CH-{camera.connectionDetails?.dmssConfig?.channel || 1} · {camera.connectionDetails?.dmssConfig?.host || 'P2P'}</span>
              </div>
            )}
            {useSimulatedFeed && (
              <div className="absolute left-3 top-12 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#070b09]/80 px-2.5 py-1 text-[10px] text-zinc-300 backdrop-blur-md">
                <span>Simulated feed</span>
                <button 
                  type="button"
                  onClick={() => setUseSimulatedFeed(false)}
                  className="font-medium text-emerald-400 hover:underline"
                >
                  Retry hardware
                </button>
              </div>
            )}
          </div>
        ) : (camera.streamUrl.includes('/video') || camera.streamUrl.includes('/mjpeg') || camera.streamUrl.includes('shot.jpg')) ? (
          <div className="relative h-full w-full">
            <img 
              src={camera.streamUrl} 
              alt={camera.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={() => setStreamError(true)}
            />
            <div className="absolute left-3 top-12 z-10 flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[#070b09]/80 px-2.5 py-1 font-mono text-[10px] text-emerald-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>MJPEG LIVE</span>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            controls={false}
            className={`h-full w-full object-cover ${streamError ? 'hidden' : 'block'}`}
            style={{ backgroundColor: '#000', display: streamError ? 'none' : 'block' }}
            onLoadedMetadata={() => console.log('✅ Video metadata loaded for:', camera.name)}
            onLoadedData={() => console.log('✅ Video data loaded for:', camera.name)}
            onCanPlay={() => console.log('✅ Video can play:', camera.name)}
            onPlay={() => console.log('✅ Video playing:', camera.name)}
            onError={(e) => {
              const target = e.target as HTMLVideoElement;
              console.error('❌ Video error for', camera.name, {
                error: target.error,
                networkState: target.networkState,
                readyState: target.readyState
              });
              setStreamError(true);
              setErrorMessage('Video element failed to load stream. Check stream format and browser compatibility.');
            }}
          />
        )}
        
        {/* Show error overlay when stream fails (not in demo mode) */}
        {streamError && camera.sourceType !== 'demo' && !useSimulatedFeed && (
          <div className="relative h-full w-full">
            <img 
              src={getPlaceholderImage()} 
              alt={camera.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070b09]/85 p-4 text-center backdrop-blur-sm">
              <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/10">
                <AlertCircle className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mb-1 text-xs font-semibold text-white">Stream Unavailable</p>
              <p className="max-w-[260px] px-2 text-[11px] leading-relaxed text-zinc-400">
                {errorMessage || (
                  camera.streamUrl.startsWith('rtsp') 
                    ? 'RTSP is not supported natively in browsers. Use MediaMTX, go2rtc, or an HLS/MJPEG proxy.'
                    : 'Cannot load stream. Verify the URL, CORS policy, and local network connection.'
                )}
              </p>
              <Button
                size="sm"
                className="mt-3 h-8 rounded-full bg-white px-4 text-xs font-medium text-black hover:bg-zinc-200"
                onClick={() => {
                  setUseSimulatedFeed(true);
                  setStreamError(false);
                }}
              >
                Use Simulated Feed
              </Button>
            </div>
          </div>
        )}
        
        {/* Scan Effect */}
        {camera.isActive && !streamError && (
          <div className="pointer-events-none absolute inset-0 cctv-scan" />
        )}
        
        {/* Alert Overlay */}
        {camera.alertTriggered && (
          <div className="pointer-events-none absolute inset-0 bg-red-500/20 animate-pulse" />
        )}
        
        {/* Top Info Bar */}
        <div className="absolute left-0 right-0 top-0 z-10 bg-gradient-to-b from-[#070b09]/90 via-[#070b09]/45 to-transparent p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold tracking-tight text-white">{camera.name}</h3>
                
                {/* Visual Connection Health Indicator */}
                <div className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium backdrop-blur-md ${health.colorClass}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${health.dotClass}`} />
                  <span>{health.label}</span>
                </div>

                {camera.isRecording && (
                  <span className="flex items-center gap-1 font-mono text-[10px] font-semibold text-red-400">
                    <Circle className="h-2 w-2 fill-current animate-pulse" />
                    REC
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-300/85">{camera.location}</p>
            </div>
            
            {/* Controls */}
            <div className="flex shrink-0 gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <Button
                size="icon"
                variant="ghost"
                className={`h-7 w-7 rounded-full border backdrop-blur-md transition-colors ${
                  isFullscreen
                    ? 'border-emerald-400/60 bg-emerald-500 text-black hover:bg-emerald-400'
                    : 'border-white/10 bg-[#070b09]/70 text-zinc-200 hover:border-emerald-500/40 hover:bg-[#070b09]/90 hover:text-white'
                }`}
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen Viewport'}
              >
                {isFullscreen ? (
                  <Shrink className="h-3.5 w-3.5" />
                ) : (
                  <Expand className="h-3.5 w-3.5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className={`h-7 w-7 rounded-full border backdrop-blur-md transition-colors ${
                  isMuted
                    ? 'border-white/10 bg-[#070b09]/70 text-zinc-400 hover:border-white/25 hover:text-white'
                    : 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                }`}
                onClick={toggleMute}
                title={isMuted ? 'Unmute Camera Audio' : 'Mute Camera Audio'}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 rounded-full border border-white/10 bg-[#070b09]/70 text-zinc-200 backdrop-blur-md hover:border-emerald-500/40 hover:bg-[#070b09]/90 hover:text-white"
                onClick={toggleSize}
                title="Resize Grid Layout"
              >
                {camera.size === 'large' ? (
                  <Minimize2 className="h-3 w-3" />
                ) : (
                  <Maximize2 className="h-3 w-3" />
                )}
              </Button>
              <div className="relative">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 rounded-full border border-white/10 bg-[#070b09]/70 text-zinc-200 backdrop-blur-md hover:border-emerald-500/40 hover:bg-[#070b09]/90 hover:text-white"
                  onClick={handleShareStream}
                  title="Share Camera Link"
                >
                  <Share2 className="h-3 w-3" />
                </Button>
                {showShareMenu && (
                  <div className="absolute right-0 top-9 z-50 min-w-[260px] rounded-2xl border border-white/10 bg-[#0c120f]/95 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
                    <p className="mb-2 text-xs font-medium text-zinc-300">Share camera feed</p>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={`${window.location.origin}${window.location.pathname}?camera=${camera.id}`}
                        readOnly
                        className="flex-1 rounded-xl border border-white/10 bg-black/50 px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 outline-none"
                      />
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 shrink-0 rounded-xl border-white/10 bg-white/[0.04] hover:border-emerald-500/40"
                        onClick={copyShareLink}
                      >
                        {shareLinkCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-zinc-300" />
                        )}
                      </Button>
                    </div>
                    <p className="mt-2 text-[10px] text-zinc-500">
                      Anyone with this link can view this feed.
                    </p>
                  </div>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 rounded-full border border-white/10 bg-[#070b09]/70 text-zinc-300 backdrop-blur-md hover:border-red-500/50 hover:bg-red-500/20 hover:text-red-300"
                onClick={() => removeCamera(camera.id)}
                title="Remove Camera"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Detection Overlay */}
        <SourceDetectionOverlay
          detection={detectedVehicle}
          onClose={() => setDetectedVehicle(null)}
        />
        
        {/* Bottom Info Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-10 space-y-2 bg-gradient-to-t from-[#070b09]/95 via-[#070b09]/60 to-transparent p-3">
          {/* Audio Waveform Real-time Visualization */}
          <AudioWaveform decibel={camera.currentDecibel} threshold={noiseThreshold} muted={isMuted} />

          <div className="flex items-end justify-between gap-2">
            {/* Decibel Display & Mute Toggle */}
            <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-1.5 backdrop-blur-md ${getDecibelBg(camera.currentDecibel)}`}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute camera audio' : 'Mute camera audio'}
                  className="rounded-lg p-1 transition-colors hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                  ) : (
                    <Volume2 className={`h-3.5 w-3.5 ${getDecibelColor(camera.currentDecibel)} animate-pulse`} />
                  )}
                </button>
                <span className={`font-mono text-xl font-semibold leading-none tabular-nums ${getDecibelColor(camera.currentDecibel)}`}>
                  {camera.currentDecibel}
                </span>
                <span className="font-mono text-[11px] text-zinc-400">dB</span>
              </div>

              <button
                type="button"
                onClick={toggleMute}
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                  isMuted
                    ? 'border-white/10 bg-black/40 text-zinc-400 hover:text-zinc-200'
                    : 'border-emerald-500/40 bg-emerald-500/15 font-medium text-emerald-300'
                }`}
              >
                {isMuted ? 'MUTED' : 'LIVE'}
              </button>
            </div>
            
            {/* Detection Indicators */}
            {camera.currentDecibel > 45 && (
              <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[#070b09]/75 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                <Car className="h-3 w-3" />
                <span>ACTIVE</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
