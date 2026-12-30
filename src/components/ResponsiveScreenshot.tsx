import React from 'react';

const dimensions: Record<string, [number, number]> = {
  '01-editor-workspace': [1912, 1020],
  '02-vip-themes': [1917, 1021],
  '03-page-setup': [1917, 1030],
  '04-pro-tools': [1917, 1018],
  '05-plan-entitlements': [1722, 913],
  '06-document-templates': [1917, 1016],
};

export function ResponsiveScreenshot({ src, sizes = '(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 33vw', loading = 'lazy', ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const name = src.split('/').pop()?.replace(/\.png$/, '') ?? '';
  const dim = dimensions[name];
  if (!dim) return <img src={src} loading={loading} decoding="async" {...props} />;
  const base = '/images/software/optimized/' + name;
  return (
    <picture className="contents">
      <source type="image/webp" srcSet={[480, 960, 1440].map(width => base + '-' + width + '.webp ' + width + 'w').join(', ')} sizes={sizes} />
      <img src={src} width={dim[0]} height={dim[1]} loading={loading} decoding="async" {...props} />
    </picture>
  );
}
