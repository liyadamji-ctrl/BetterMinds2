"use client";

import { useEffect, useRef } from "react";
import { createFaceTracker, type FaceTracker } from "../lib/faceTracker";
import type { CameraMessage } from "../types";

type AppWindow = Window & {
  ReactNativeWebView?: { postMessage: (message: string) => void };
  /** Called by the app at the start and end of each answer. */
  preppedCamera?: { start: () => void; stop: () => void };
};

/** A full-screen camera preview that measures eye contact and steadiness for the iPhone app. */
export function CameraCheck() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const app = window as AppWindow;
    const send = (message: CameraMessage) => app.ReactNativeWebView?.postMessage(JSON.stringify(message));
    let stream: MediaStream | null = null;
    let tracker: FaceTracker | null = null;
    let closed = false;

    function close() {
      tracker?.dispose();
      tracker = null;
      stream?.getTracks().forEach((t) => t.stop());
      delete app.preppedCamera;
    }

    async function open(video: HTMLVideoElement) {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      if (closed) return close();
      video.srcObject = stream;
      await video.play();
      tracker = await createFaceTracker(video);
      if (closed) return close();
      app.preppedCamera = {
        start: () => tracker?.start(),
        stop: () => send({ type: "metrics", camera: tracker?.stop() ?? null }),
      };
      send({ type: "ready" });
    }

    if (videoRef.current) {
      open(videoRef.current).catch(() => {
        if (closed) return;
        close();
        send({ type: "failed" });
      });
    }
    return () => {
      closed = true;
      close();
    };
  }, []);

  return <video ref={videoRef} muted playsInline className="fixed inset-0 h-full w-full -scale-x-100 bg-black object-cover" />;
}
