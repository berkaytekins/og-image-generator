"use client";

import { ogSize } from "@/lib/brand";

interface OgPreviewProps {
  imageUrl: string | null;
}

export function OgPreview({ imageUrl }: OgPreviewProps) {
  return (
    <div className="w-full space-y-3">
      <div
        className="w-full relative overflow-hidden rounded-2xl border border-gray-200 shadow-sm bg-gray-100"
        style={{ aspectRatio: `${ogSize.width}/${ogSize.height}` }}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="OG Image Preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-gray-300 text-[15px]">
              Click &quot;Generate&quot; to preview
            </p>
          </div>
        )}
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center justify-between gap-4 text-sm">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
              Format
            </p>
            <p className="mt-1 font-medium text-gray-900">PNG</p>
          </div>
          <div className="h-9 w-px bg-gray-200" />
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
              Resolution
            </p>
            <p className="mt-1 font-medium text-gray-900">
              {ogSize.width} x {ogSize.height}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
