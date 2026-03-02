"use client";

import { useRef, useState } from "react";

interface VideoPlayerProps {
  url: string;
  onComplete: () => void;
  isCompleted: boolean;
}

export function VideoPlayer({
  url,
  onComplete,
  isCompleted,
}: VideoPlayerProps) {
  const [hasCompleted, setHasCompleted] = useState(false);

  function handleEnded() {
    if (!isCompleted && !hasCompleted) {
      setHasCompleted(true);
      onComplete();
    }
  }

  return (
    <div className="relative aspect-video bg-black">
      <video
        src={url}
        controls
        className="h-full w-full"
        onEnded={handleEnded}
        controlsList="nodownload"
      />
      {isCompleted && (
        <div className="absolute right-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-sm font-semibold text-white">
          Complété
        </div>
      )}
      {!isCompleted && !hasCompleted && (
        <p className="absolute bottom-4 left-4 text-sm text-white/80">
          La progression sera enregistrée à la fin
        </p>
      )}
    </div>
  );
}
