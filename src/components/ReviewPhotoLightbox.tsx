import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, ImageOff, Star, X } from 'lucide-react';
import type { ReviewGalleryPhoto } from '../types/ssa';

interface ReviewPhotoLightboxProps {
  photos: ReviewGalleryPhoto[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function ReviewPhotoLightbox({
  photos,
  activeIndex,
  onSelectIndex,
  onClose,
}: ReviewPhotoLightboxProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeIndex = Math.max(0, Math.min(photos.length - 1, activeIndex));
  const current = photos[safeIndex];

  useEffect(() => {
    setImgFailed(false);
  }, [current?.url]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        onSelectIndex((safeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        onSelectIndex((safeIndex + 1) % photos.length);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onSelectIndex, photos.length, safeIndex]);

  if (!current) return null;

  const formattedDate = new Date(current.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customer Review Photograph Viewer"
      className="fixed inset-0 z-50 bg-[#141522]/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#E7E7F0] grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph viewer"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 text-[#24243A] border border-[#E7E7F0] flex items-center justify-center hover:bg-[#F2EFFF] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Main Image Stage */}
        <div className="lg:col-span-7 bg-[#181926] relative flex flex-col items-center justify-center min-h-[280px] sm:min-h-[420px] p-4">
          {imgFailed ? (
            <div className="flex flex-col items-center justify-center text-center text-white/75 p-8 space-y-2">
              <ImageOff className="w-10 h-10 opacity-70" aria-hidden="true" />
              <p className="text-sm font-medium">Photograph could not be loaded</p>
            </div>
          ) : (
            <img
              src={current.url}
              alt={`Customer review photograph by ${current.username}: ${current.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="max-h-[60vh] lg:max-h-[72vh] w-auto max-w-full object-contain rounded-lg"
            />
          )}

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onSelectIndex((safeIndex - 1 + photos.length) % photos.length)}
                aria-label="Previous customer photograph"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#24243A] flex items-center justify-center shadow-md hover:bg-white transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectIndex((safeIndex + 1) % photos.length)}
                aria-label="Next customer photograph"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#24243A] flex items-center justify-center shadow-md hover:bg-white transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div className="mt-3 text-xs font-mono-num text-white/80">
            Photo {safeIndex + 1} of {photos.length}
          </div>

          {photos.length > 1 && (
            <div className="flex items-center gap-2 mt-3 overflow-x-auto max-w-full pb-1">
              {photos.map((p, idx) => (
                <button
                  key={`${p.reviewId}-${p.url}-${idx}`}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`w-12 h-12 rounded-md overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'border-white scale-105'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={p.url}
                    alt=""
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Associated Customer Review Panel */}
        <div className="lg:col-span-5 p-6 overflow-y-auto flex flex-col justify-between space-y-4 bg-white">
          <div className="space-y-3 pr-6">
            <div className="flex items-center gap-1" aria-label={`Rated ${current.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= current.rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-[#D6D8E4]'
                  }`}
                  aria-hidden="true"
                />
              ))}
              <span className="ml-1.5 font-mono-num text-xs font-semibold text-[#24243A]">
                {current.rating}.0
              </span>
            </div>

            <h3 className="font-display text-lg font-semibold text-[#24243A] leading-snug">
              {current.title}
            </h3>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#73758A]">
              <span className="font-semibold text-[#24243A]">{current.username}</span>
              <span aria-hidden="true">·</span>
              <span>{formattedDate}</span>
              {current.verifiedPurchase && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified Purchase
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#24243A] leading-relaxed whitespace-pre-line pt-2 border-t border-[#E7E7F0]">
              {current.comment}
            </p>
          </div>

          <div className="text-[11px] text-[#73758A] pt-3 border-t border-[#E7E7F0]">
            Use left/right arrow keys to browse customer photographs, or press Esc to close.
          </div>
        </div>
      </div>
    </div>
  );
}
