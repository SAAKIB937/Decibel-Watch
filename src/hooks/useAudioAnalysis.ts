import { useEffect, useRef, useState } from 'react';
import { useCameraStore } from '@/stores/cameraStore';
import type { Camera } from '@/types/camera';

export const useAudioAnalysis = (cameras: Camera[]) => {
  const intervalRef = useRef<NodeJS.Timeout>();
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const realMicDecibelRef = useRef<number | null>(null);
  const [isMicConnected, setIsMicConnected] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Initialize Real WebAudio Analysis for Phone / Device Microphone
  useEffect(() => {
    let micInterval: NodeJS.Timeout | null = null;

    const startMicrophoneAnalysis = async () => {
      try {
        // Request real phone / device microphone audio stream
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });

        micStreamRef.current = stream;
        setIsMicConnected(true);
        setMicError(null);

        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;

        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.3; // Low smoothing for ultra-fast reaction speed
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const timeData = new Uint8Array(analyser.fftSize);

        const analyzeAudioFrame = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteTimeDomainData(timeData);

          // Calculate Root Mean Square (RMS) from waveform time domain
          let sum = 0;
          for (let i = 0; i < timeData.length; i++) {
            const normalized = (timeData[i] - 128) / 128;
            sum += normalized * normalized;
          }
          const rms = Math.sqrt(sum / timeData.length);

          // Accurate conversion to dB SPL scale (30 dB ambient quiet to 110+ dB loud)
          let db = 30;
          if (rms > 0.0001) {
            db = Math.min(115, Math.max(30, 20 * Math.log10(rms) + 92));
          }

          // Smooth floor for quiet room
          if (rms < 0.01) {
            db = 32 + Math.random() * 2;
          }

          realMicDecibelRef.current = Math.round(db * 10) / 10;
        };

        // Ultra-fast 50ms audio analysis frame loop (20 fps)
        micInterval = setInterval(analyzeAudioFrame, 50);
      } catch (err: unknown) {
        const error = err as Error;
        console.warn('Real microphone access not granted:', error);
        setIsMicConnected(false);
        setMicError(error.message || 'Microphone blocked');
        realMicDecibelRef.current = null;
      }
    };

    startMicrophoneAnalysis();

    return () => {
      if (micInterval) clearInterval(micInterval);
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Periodic High-Speed Store Updates & Real-time Threshold Enforcement (100ms Ticks = Instant Reaction)
  useEffect(() => {
    let tickCount = 0;

    intervalRef.current = setInterval(() => {
      const { settings, addAlert, addDecibelLog } = useCameraStore.getState();
      const currentThreshold = settings.noiseThreshold || 65;
      const sensitivity = settings.sensitivity || 1.0;
      tickCount++;

      cameras.forEach((camera) => {
        let currentDecibel = 35;
        let detectionType: 'car' | 'honk' | 'general' = 'general';

        if (realMicDecibelRef.current !== null) {
          // Direct real phone / device microphone measurement
          currentDecibel = Math.round(realMicDecibelRef.current * sensitivity * 10) / 10;
          if (currentDecibel >= currentThreshold) {
            detectionType = 'honk';
          }
        } else if (camera.sourceType === 'webcam') {
          // Fallback webcam quiet baseline
          currentDecibel = 32 + Math.random() * 4;
          if (currentDecibel >= currentThreshold) {
            detectionType = 'honk';
          }
        } else {
          // Demo / IP camera feeds fallback
          if (settings.enableSimulatedNoise) {
            const baseDecibel = 35;
            const isSpike = Math.random() > 0.98; // Occasional spike
            const variation = isSpike ? 30 + Math.random() * 25 : Math.random() * 10;
            currentDecibel = baseDecibel + variation;

            if (currentDecibel >= currentThreshold) {
              detectionType = Math.random() > 0.5 ? 'honk' : 'car';
            }
          } else {
            currentDecibel = 34 + Math.random() * 3;
          }
        }

        const roundedDb = Math.round(currentDecibel * 10) / 10;
        camera.currentDecibel = roundedDb;

        const isExceeded = roundedDb >= currentThreshold;
        const isElevated = roundedDb >= currentThreshold - 10;
        const status: 'ALERT_EXCEEDED' | 'ELEVATED' | 'NORMAL' = isExceeded
          ? 'ALERT_EXCEEDED'
          : isElevated
          ? 'ELEVATED'
          : 'NORMAL';

        // Log to session history every 2 seconds (20 ticks at 100ms) or immediately on alert
        if (tickCount % 20 === 0 || isExceeded) {
          addDecibelLog({
            cameraId: camera.id,
            cameraName: camera.name,
            location: camera.location,
            timestamp: new Date(),
            decibel: roundedDb,
            threshold: currentThreshold,
            status,
            sourceLabel: isExceeded
              ? realMicDecibelRef.current !== null
                ? 'Phone Microphone'
                : detectionType.toUpperCase()
              : undefined,
          });
        }

        // Trigger alert instantly when noise exceeds threshold
        if (isExceeded && !camera.alertTriggered) {
          camera.alertTriggered = true;

          addAlert({
            cameraId: camera.id,
            cameraName: camera.name,
            timestamp: new Date(),
            decibel: roundedDb,
            detectionType,
            acknowledged: false,
          });

          // Reset alert trigger flag after 2.5 seconds
          setTimeout(() => {
            camera.alertTriggered = false;
          }, 2500);
        }
      });

      // Rapid state update for ultra-fast needle & meter reaction
      useCameraStore.setState((state) => ({
        cameras: [...state.cameras],
      }));
    }, 100); // 100ms fast tick rate = instant reaction speed

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [cameras]);

  return {
    isMicConnected,
    micError,
    currentMicDb: realMicDecibelRef.current,
  };
};

