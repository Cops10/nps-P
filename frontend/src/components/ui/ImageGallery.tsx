"use client";

import React, { useState, useEffect, useCallback } from "react";
import { OptimizedImage } from "./OptimizedImage";
import { Button } from "./Button";

interface ImageGalleryProps {
  images: Array<{
    src: string;
    alt: string;
    caption?: string;
  }>;
  className?: string;
  showThumbnails?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function ImageGallery({
  images,
  className,
  showThumbnails = true,
  autoPlay = false,
  autoPlayInterval = 3000,
}: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);

  const nextImage = useCallback(() => {
    const nextIndex = (currentIndex + 1) % images.length;
    setCurrentIndex(nextIndex);
  }, [currentIndex, images.length]);

  const previousImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index: number) => {
    setCurrentIndex(index);
  };

  const toggleAutoPlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Auto-play logic
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(nextImage, autoPlayInterval);
    return () => clearInterval(interval);
  }, [isPlaying, autoPlayInterval, nextImage]);

  if (images.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-100 rounded-xl">
        <p className="text-slate-500">Aucune image à afficher</p>
      </div>
    );
  }

  const currentImage = images[currentIndex];

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main image */}
      <div className="relative group">
        <OptimizedImage
          src={currentImage.src}
          alt={currentImage.alt}
          className="w-full"
          aspectRatio="landscape"
          priority={currentIndex === 0}
        />
        
        {/* Navigation buttons */}
        {images.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white"
              onClick={previousImage}
              disabled={images.length === 1}
            >
              ←
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white"
              onClick={nextImage}
              disabled={images.length === 1}
            >
              →
            </Button>
          </>
        )}

        {/* Auto-play toggle */}
        {images.length > 1 && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white"
            onClick={toggleAutoPlay}
          >
            {isPlaying ? "⏸" : "▶"}
          </Button>
        )}
      </div>

      {/* Caption */}
      {currentImage.caption && (
        <p className="text-center text-sm text-slate-600 italic">
          {currentImage.caption}
        </p>
      )}

      {/* Thumbnails */}
      {showThumbnails && images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto py-2">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => goToImage(index)}
              className={`flex-shrink-0 transition-all ${
                index === currentIndex
                  ? "ring-2 ring-brand-500 scale-105"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <OptimizedImage
                src={image.src}
                alt={image.alt}
                width={80}
                height={60}
                className="rounded"
                aspectRatio="video"
              />
            </button>
          ))}
        </div>
      )}

      {/* Image counter */}
      {images.length > 1 && (
        <div className="text-center text-sm text-slate-500">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}
