"use client";

import { useEffect, useRef } from "react";

export default function BackgroundMusic({ src }) {
  const audio = useRef(null);

  useEffect(() => {
    const player = audio.current;
    player.volume = 0.22;
    player.play().catch(() => {
      // Browsers can block autoplay until the visitor interacts with the page.
    });
    return () => player.pause();
  }, []);

  return <audio ref={audio} src={src} loop preload="none" />;
}
