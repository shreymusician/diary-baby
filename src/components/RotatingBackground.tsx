"use client";

import { useEffect, useState, useCallback } from "react";

const BACKGROUND_FILENAMES = [
  "Anime City Girl 4k HD Wallpaper Image.jpg",
  "Anime Girl Night City Alley Walking Wallpaper iPhone Phone 4k 1300f.jpg",
  "Anime Landscape 4k Ultra HD Wallpaper.png",
  "beautiful-anime-landscape-cartoon-scene.jpg",
  "ChatGPT Image Feb 14, 2026, 01_33_34 PM.png",
  "japan-background-digital-art.jpg",
  "Sunrise Scenery Anime City Silhouette Wallpaper 4k.jpg",
] as const;

function backgroundUrl(filename: string): string {
  return `/backgrounds/${encodeURIComponent(filename)}`;
}

const BACKGROUND_IMAGES = BACKGROUND_FILENAMES.map(backgroundUrl);

const ROTATION_INTERVAL_MS = 60_000; // 1 minute
const FADE_DURATION_MS = 1_000; // 1 second

const bgLayerStyle = (url: string): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  backgroundImage: `url(${url})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  imageRendering: "auto",
});

export default function RotatingBackground() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [topIndex, setTopIndex] = useState(1);
  const [topOpacity, setTopOpacity] = useState(0);

  // Preload all images to prevent flicker
  useEffect(() => {
    BACKGROUND_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const advance = useCallback(() => {
    const length = BACKGROUND_IMAGES.length;
    const nextIndex = (currentIndex + 1) % length;
    setTopIndex(nextIndex);
    setTopOpacity(1);

    const fadeTimeout = setTimeout(() => {
      setCurrentIndex(nextIndex);
      setTopIndex((nextIndex + 1) % length);
      setTopOpacity(0);
    }, FADE_DURATION_MS);

    return fadeTimeout;
  }, [currentIndex]);

  useEffect(() => {
    const intervalId = setInterval(advance, ROTATION_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [advance]);

  return (
    <div
      className="fixed inset-0 -z-10"
      aria-hidden
      style={{
        minHeight: "100dvh",
        minWidth: "100vw",
        backgroundColor: "#fff7fb",
      }}
    >
      {/* Bottom layer: current visible background */}
      <div
        style={bgLayerStyle(BACKGROUND_IMAGES[currentIndex])}
        className="[contain:strict]"
      />
      {/* Top layer: fades in for transition */}
      <div
        style={{
          ...bgLayerStyle(BACKGROUND_IMAGES[topIndex]),
          opacity: topOpacity,
          transition: `opacity ${FADE_DURATION_MS}ms ease-in-out`,
        }}
        className="[contain:strict]"
      />
    </div>
  );
}
