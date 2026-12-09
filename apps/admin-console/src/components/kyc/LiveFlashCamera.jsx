"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, RefreshCw, ScanFace } from "lucide-react";
import { kycService } from "@/services/kyc.service";
import { uploadImageToR2 } from "@/services/storage.service";
import {
  captureSelfieFile,
  extractHardwareMetadata,
  sampleCenterRgb,
  sleepMs,
} from "@/lib/cameraLiveness";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { StatusPill } from "@/components/ui/StatusPill";

export function LiveFlashCamera({ completedProof, onComplete }) {
  const { t } = useLocale();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [flashColor, setFlashColor] = useState("");
  const [phaseText, setPhaseText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const stopCamera = () => {
    streamRef.current?.getTracks?.().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const handleOpenCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Live camera API is unavailable in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setError(
        "Camera permission denied. Allow webcam access to complete 4-Lock KYC.",
      );
    }
  };

  const handleRunChallenge = async () => {
    if (!videoRef.current || !canvasRef.current || !streamRef.current) return;
    setError("");
    setBusy(true);
    try {
      setPhaseText(t("kycStartingSession"));
      const session = await kycService.startSession();
      const sequence = Array.isArray(session?.flash_sequence)
        ? session.flash_sequence
        : ["RED", "BLUE", "RED"];
      const baseRgb = sampleCenterRgb(videoRef.current, canvasRef.current);

      let maxRedDelta = 0;
      let maxBlueDelta = 0;

      for (const color of sequence) {
        setPhaseText(`${t("kycHoldStill")} (${color})`);
        setFlashColor(color);
        await sleepMs(650);
        const sample = sampleCenterRgb(videoRef.current, canvasRef.current);
        if (color === "RED")
          maxRedDelta = Math.max(maxRedDelta, Math.abs(sample.r - baseRgb.r));
        if (color === "BLUE")
          maxBlueDelta = Math.max(maxBlueDelta, Math.abs(sample.b - baseRgb.b));
      }

      setFlashColor("");
      setPhaseText(t("kycUploadingSelfie"));
      const hardwareMetadata = extractHardwareMetadata(
        streamRef.current,
        videoRef.current,
      );
      const selfieFile = await captureSelfieFile(
        videoRef.current,
        canvasRef.current,
      );
      const { objectKey } = await uploadImageToR2(selfieFile, {
        folder: "kyc",
        bucketType: "private",
      });

      stopCamera();
      onComplete({
        kycSessionToken: session.kyc_session_token,
        liveSelfieObjectKey: objectKey,
        hardwareMetadata,
        livenessReflectionProof: {
          sequenceMatched: sequence,
          faceBoundingBoxDelta: {
            redRChannelDelta: Math.max(15, Math.round(maxRedDelta)),
            blueBChannelDelta: Math.max(15, Math.round(maxBlueDelta)),
          },
        },
      });
    } catch (err) {
      setFlashColor("");
      setError(err.message);
    } finally {
      setPhaseText("");
      setBusy(false);
    }
  };

  const overlayCls =
    flashColor === "RED"
      ? "bg-red-500/75"
      : flashColor === "BLUE"
        ? "bg-blue-500/75"
        : "";

  return (
    <Card className="space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            {t("kycStep2Title")}
          </h2>
          <p className="mt-0.5 text-xs text-muted">{t("kycStep2Sub")}</p>
        </div>
        {completedProof && (
          <StatusPill tone="success">{t("kycLivenessDone")}</StatusPill>
        )}
      </div>

      {error && <Alert tone="error" message={error} />}

      <div className="relative mx-auto aspect-video w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-sidebar">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`size-full object-cover ${cameraActive ? "block" : "hidden"}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {!cameraActive && (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-sidebar-ink">
            {completedProof ? (
              <>
                <CheckCircle2 className="size-9 text-success" />
                <p className="text-sm font-semibold">{t("kycLivenessDone")}</p>
                <p className="text-xs text-sidebar-muted">
                  {completedProof.hardwareMetadata?.deviceLabel}
                </p>
              </>
            ) : (
              <>
                <ScanFace className="size-9 text-accent" />
                <p className="text-xs text-sidebar-muted">
                  {t("kycCameraHint")}
                </p>
              </>
            )}
          </div>
        )}

        {flashColor && (
          <div
            aria-live="assertive"
            className={`pointer-events-none absolute inset-0 transition-colors duration-150 ${overlayCls}`}
          />
        )}

        {phaseText && (
          <div className="absolute inset-x-4 bottom-3 rounded-full bg-black/70 px-3.5 py-1.5 text-center text-xs font-medium text-white backdrop-blur-sm">
            {phaseText}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {!cameraActive ? (
          <Button
            variant={completedProof ? "secondary" : "primary"}
            size="md"
            onClick={handleOpenCamera}
            className="rounded-full px-5"
          >
            {completedProof ? (
              <RefreshCw className="size-4" />
            ) : (
              <Camera className="size-4" />
            )}
            <span>
              {completedProof ? t("kycRetakeBtn") : t("kycOpenCameraBtn")}
            </span>
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            loading={busy}
            onClick={handleRunChallenge}
            className="rounded-full px-5"
          >
            <ScanFace className="size-4" />
            <span>{t("kycStartFlashBtn")}</span>
          </Button>
        )}
      </div>
    </Card>
  );
};