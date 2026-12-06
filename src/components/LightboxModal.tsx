import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ScreenshotItem } from '../types';
import { X, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

interface LightboxProps {
  screenshot: ScreenshotItem | null;
  screenshotsList: ScreenshotItem[];
  onClose: () => void;
  onNavigate: (screenshot: ScreenshotItem) => void;
}

export const LightboxModal: React.FC<LightboxProps> = ({
  screenshot,
  screenshotsList,
  onClose,
  onNavigate,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const isOpen = Boolean(screenshot);

  useEffect(() => {
    setZoomLevel(1);
  }, [screenshot?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!screenshot) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenshot, screenshotsList]);

  if (!screenshot) return null;

  const currentIndex = screenshotsList.findIndex((item) => item.id === screenshot.id);

  const handlePrev = () => {
    const prevIndex = (currentIndex - 1 + screenshotsList.length) % screenshotsList.length;
    onNavigate(screenshotsList[prevIndex]);
  };

  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % screenshotsList.length;
    onNavigate(screenshotsList[nextIndex]);
  };

  return createPortal(
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] bg-ink-950/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-kd-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={screenshot.title}
    >
      <div className="w-full max-w-4xl max-h-full flex flex-col overflow-hidden animate-kd-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between text-paper pb-3 gap-4">
          <div className="space-y-0.5">
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-accent/20 text-blue-400">
              {screenshot.filename}
            </span>
            <h3 className="font-bold text-lg leading-tight">{screenshot.title}</h3>
            <span className="text-xs text-paper/70">
              {currentIndex + 1} of {screenshotsList.length} · {screenshot.category}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-md bg-ink-900 hover:bg-ink-850 text-paper/80 transition-colors"
              aria-label="Previous scene"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-md bg-ink-900 hover:bg-ink-850 text-paper/80 transition-colors"
              aria-label="Next scene"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-md bg-ink-900 hover:bg-ink-850 text-paper/80 transition-colors"
              aria-label="Close preview (Esc)" title="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scene */}
        <div className="relative border border-line-dark overflow-hidden rounded-lg bg-ink-900/60">
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-md bg-ink-850/90 hover:bg-ink-850 text-paper/80"
            aria-label="Previous scene"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Full-size product screenshot */}
          <div className="flex max-h-[72vh] items-center justify-center overflow-auto bg-black/20 p-2 sm:p-4">
            <img src={screenshot.imageSrc} alt={screenshot.title} className="max-h-[68vh] max-w-full rounded-lg object-contain shadow-xl" />
          </div>

          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-md bg-ink-850/90 hover:bg-ink-850 text-paper/80"
            aria-label="Next scene"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Caption */}
        <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-paper/60">
          <p className="leading-relaxed">{screenshot.description}</p>
          <div className="flex items-center gap-3 shrink-0 font-mono text-paper/65 text-[10px]">
            <span>← → : navigate</span>
            <span>Esc : close</span>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};