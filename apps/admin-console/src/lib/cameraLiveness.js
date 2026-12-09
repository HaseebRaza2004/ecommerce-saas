export function extractHardwareMetadata(stream, videoEl) {
  const track = stream?.getVideoTracks?.()[0];
  const settings = track?.getSettings?.() || {};
  return {
    deviceLabel: track?.label || "Live Camera Stream",
    isLiveMediaStream: track?.readyState === "live",
    frameRate: Math.round(settings.frameRate || 30),
    width: Math.round(settings.width || videoEl?.videoWidth || 1280),
    height: Math.round(settings.height || videoEl?.videoHeight || 720),
  };
}

export function sampleCenterRgb(videoEl, canvasEl) {
  const ctx = canvasEl.getContext("2d", { willReadFrequently: true });
  const w = Math.max(320, videoEl.videoWidth || 640);
  const h = Math.max(240, videoEl.videoHeight || 480);
  canvasEl.width = w;
  canvasEl.height = h;
  ctx.drawImage(videoEl, 0, 0, w, h);

  const boxW = Math.floor(w * 0.4);
  const boxH = Math.floor(h * 0.4);
  const { data } = ctx.getImageData(
    Math.floor((w - boxW) / 2),
    Math.floor((h - boxH) / 2),
    boxW,
    boxH,
  );

  let rSum = 0;
  let bSum = 0;
  const pixels = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    rSum += data[i];
    bSum += data[i + 2];
  }
  return { r: rSum / Math.max(1, pixels), b: bSum / Math.max(1, pixels) };
}

export function captureSelfieFile(videoEl, canvasEl) {
  return new Promise((resolve, reject) => {
    const ctx = canvasEl.getContext("2d");
    canvasEl.width = videoEl.videoWidth || 1280;
    canvasEl.height = videoEl.videoHeight || 720;
    ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);

    canvasEl.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not capture selfie frame."));
          return;
        }
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        resolve(
          new File([blob], `live-selfie-${Date.now()}.${ext}`, {
            type: blob.type || "image/jpeg",
          }),
        );
      },
      "image/webp",
      0.86,
    );
  });
}

export const sleepMs = (ms) => new Promise((r) => window.setTimeout(r, ms));