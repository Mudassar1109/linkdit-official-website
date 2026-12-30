import { ResponsiveScreenshot } from './ResponsiveScreenshot';
import React from 'react';
import { ScreenshotItem } from '../types';
import { Maximize2, FileText } from 'lucide-react';

interface ScreenshotCardProps {
  screenshot: ScreenshotItem;
  onClick: (screenshot: ScreenshotItem) => void;
}

export const ScreenshotCard: React.FC<ScreenshotCardProps> = ({ screenshot, onClick }) => {
  return (
    <button
      onClick={() => onClick(screenshot)}
      className="card-base card-hover group text-left overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fg-accent"
      aria-label={`View "${screenshot.title}"`}
    >
      {/* Window bar */}
      <div className="flex items-center justify-between border-b border-line dark:border-line-dark bg-paper-2/70 dark:bg-ink-900/70 px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 font-mono text-[10px] text-fg-subtle truncate">
            {screenshot.filename}
          </span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider text-fg-subtle">
          {screenshot.category}
        </span>
      </div>

      {/* Product screenshot */}
      <div className="bg-surface-scene overflow-hidden p-2">
        <ResponsiveScreenshot src={screenshot.imageSrc} alt={screenshot.title} loading="lazy" decoding="async" className="h-auto max-h-72 w-full object-contain object-center" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-line dark:border-line-dark px-3.5 py-3">
        <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed">{screenshot.description}</p>
        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-fg-accent">
          View
          <Maximize2 className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );
};