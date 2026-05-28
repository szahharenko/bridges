import { useMemo, useState } from "react";
import { getBridgePhotoMonths } from "@/lib/bridgePhotos";
import { PhotoLightbox } from "./PhotoLightbox";

export function BridgePhotos({ bridgeId }: { bridgeId: string }) {
  const months = useMemo(() => getBridgePhotoMonths(bridgeId), [bridgeId]);
  const flatPhotos = useMemo(() => months.flatMap((m) => m.photos), [months]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (months.length === 0) return null;

  const total = flatPhotos.length;

  return (
    <div className="mt-[18px]">
      <h3 className="mb-2 text-[12px] font-bold uppercase tracking-[.06em] text-brand">
        Фото · {total}
      </h3>

      {months.map((month) => {
        const startIndex = flatPhotos.indexOf(month.photos[0]);
        return (
          <div key={month.key} className="mb-3">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-[13px] font-semibold capitalize text-ink">{month.label}</span>
              <span className="text-[11px] text-muted">{month.photos.length}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {month.photos.map((photo, i) => (
                <button
                  key={photo.url}
                  type="button"
                  onClick={() => setLightboxIndex(startIndex + i)}
                  className="aspect-square overflow-hidden rounded-md bg-line transition active:opacity-70"
                  aria-label={`Открыть фото ${photo.filename}`}
                >
                  <img
                    src={photo.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={flatPhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
