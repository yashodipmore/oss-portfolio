"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeOff } from "lucide-react";

export default function BackgroundMusic({ src }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const player = audio.current;
    player.volume = 0.22;
    player.play().catch(() => {
      // A blocked autoplay attempt leaves the play button available.
    });
    return () => player.pause();
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player.paused) {
      player.pause();
      return;
    }
    try {
      await player.play();
    } catch {
      setPlaying(false);
    }
  }

  const label = unavailable
    ? "Music unavailable"
    : playing ? "Pause background music" : "Play background music";

  return (
    <div className="soundtrack">
      <audio
        ref={audio}
        src={src}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setUnavailable(true)}
      />
      <button type="button" aria-label={label} title={label} disabled={unavailable} onClick={toggle}>
        {playing ? <Volume2 size={18} /> : <VolumeOff size={18} />}
      </button>
    </div>
  );
}
