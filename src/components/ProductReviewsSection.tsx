import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  MessageSquarePlus,
  Star,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type {
  ProductReview,
  ProductReviewSummary,
  ReviewGalleryPhoto,
  ReviewImage,
} from '../types/ssa';
import { ReviewPhotoLightbox } from './ReviewPhotoLightbox';

interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  onSummaryChange?: (summary: ProductReviewSummary) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const EMPTY_SUMMARY: ProductReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  ratingDistribution: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 },
  photoReviewCount: 0,
  allReviewPhotos: [],
};

export function ProductReviewsSection({
  productId,
  productName,
  onSummaryChange,
}: ProductReviewsSectionProps) {
  const { user, activeCategoryTheme, showToast } = useApp();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [summary, setSummary] = useState<ProductReviewSummary>(EMPTY_SUMMARY);
  const [userReview, setUserReview] = useState<ProductReview | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & sorting
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [withPhotosOnly, setWithPhotosOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'helpful'>('newest');

  // Write / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [uploadedImages, setUploadedImages] = useState<ReviewImage[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline delete confirmation state (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Lightbox viewer state
  const [lightboxPhotos, setLightboxPhotos] = useState<ReviewGalleryPhoto[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  async function fetchReviews() {
    setLoading(true);
    try {
      const res = await ssaApi.getProductReviews(productId, {
        rating: ratingFilter !== 'all' ? ratingFilter : undefined,
        withPhotos: withPhotosOnly || undefined,
        sort: sortBy,
      });
      setReviews(res.reviews);
      setSummary(res.summary);
      setUserReview(res.userReview);
      onSummaryChange?.(res.summary);
    } catch {
      // Keep current state on transient failure
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchReviews();
  }, [productId, ratingFilter, withPhotosOnly, sortBy, user?.id]);

  function openNewReviewForm() {
    setEditingReviewId(null);
    setRating(5);
    setHoverRating(0);
    setTitle('');
    setComment('');
    setUploadedImages([]);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditReviewForm(rev: ProductReview) {
    setEditingReviewId(rev.id);
    setRating(rev.rating);
    setHoverRating(0);
    setTitle(rev.title);
    setComment(rev.comment);
    setUploadedImages([...rev.images]);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = 5 - uploadedImages.length;
    if (remainingSlots <= 0) {
      setFormError('Maximum 5 photographs allowed per review.');
      e.target.value = '';
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      setFormError(`"${oversized.name}" exceeds the 5 MB per-photo limit.`);
      e.target.value = '';
      return;
    }

    setUploadingPhotos(true);
    setFormError(null);
    try {
      const res = await ssaApi.uploadReviewImages(files);
      setUploadedImages((prev) => [...prev, ...res.images].slice(0, 5));
      showToast(
        `${res.images.length} photograph${res.images.length > 1 ? 's' : ''} uploaded.`,
        'success',
      );
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  }

  function removeUploadedPhoto(idx: number) {
    setUploadedImages((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const trimmedTitle = title.trim();
    const trimmedComment = comment.trim();

    if (rating < 1 || rating > 5) {
      setFormError('Please select a rating from 1 to 5 stars.');
      return;
    }
    if (trimmedTitle.length < 3) {
      setFormError('Please enter a review title (at least 3 characters).');
      return;
    }
    if (trimmedComment.length < 10) {
      setFormError('Please share at least 10 characters about your product experience.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingReviewId) {
        await ssaApi.updateProductReview(editingReviewId, {
          rating,
          title: trimmedTitle,
          comment: trimmedComment,
          images: uploadedImages,
        });
        showToast('Your product review was updated.', 'success');
      } else {
        await ssaApi.createProductReview(productId, {
          rating,
          title: trimmedTitle,
          comment: trimmedComment,
          images: uploadedImages,
        });
        showToast('Thank you! Your customer review is now live.', 'success');
      }
      setFormOpen(false);
      setEditingReviewId(null);
      await fetchReviews();
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    setDeletingId(reviewId);
    try {
      await ssaApi.deleteProductReview(reviewId);
      setConfirmDeleteId(null);
      if (editingReviewId === reviewId) {
        setFormOpen(false);
        setEditingReviewId(null);
      }
      showToast('Your review was deleted.', 'success');
      await fetchReviews();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleHelpful(reviewId: string) {
    if (!user) {
      showToast('Sign in to mark customer reviews as helpful.', 'error');
      return;
    }
    try {
      const res = await ssaApi.toggleReviewHelpful(reviewId);
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, helpfulCount: res.helpfulCount, hasMarkedHelpful: res.hasMarkedHelpful }
            : r,
        ),
      );
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  function openPhotoInLightbox(url: string, reviewId: string) {
    const gallery = summary.allReviewPhotos;
    const foundIdx = gallery.findIndex((p) => p.url === url && p.reviewId === reviewId);
    if (foundIdx >= 0) {
      setLightboxPhotos(gallery);
      setLightboxIndex(foundIdx);
      return;
    }
    // Fallback to photos from currently loaded review
    const rev = reviews.find((r) => r.id === reviewId);
    if (!rev) return;
    const localGallery: ReviewGalleryPhoto[] = rev.images.map((img) => ({
      url: img.url,
      reviewId: rev.id,
      username: rev.username,
      rating: rev.rating,
      title: rev.title,
      comment: rev.comment,
      verifiedPurchase: rev.verifiedPurchase,
      createdAt: rev.createdAt,
    }));
    const idx = Math.max(
      0,
      localGallery.findIndex((p) => p.url === url),
    );
    setLightboxPhotos(localGallery);
    setLightboxIndex(idx);
  }

  const displayedStar = hoverRating || rating;

  return (
    <section
      id="customer-reviews"
      className="bg-white rounded-2xl border p-6 sm:p-8 space-y-6 shadow-xs theme-surface-transition"
      style={{ borderColor: activeCategoryTheme.border }}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E7F0] pb-5">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: activeCategoryTheme.accentDeep }}
          >
            Genuine Customer Feedback
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A] mt-0.5">
            Customer Reviews
          </h2>
          <p className="text-xs text-[#73758A] mt-1">
            Only genuine user-submitted reviews appear here. Verified Purchase badges are granted exclusively to confirmed account orders.
          </p>
        </div>

        <div className="shrink-0">
          {user ? (
            userReview ? (
              <button
                type="button"
                onClick={() => openEditReviewForm(userReview)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: activeCategoryTheme.accentDeep }}
              >
                <Edit3 className="w-4 h-4" aria-hidden="true" />
                Edit Your Review
              </button>
            ) : (
              <button
                type="button"
                onClick={openNewReviewForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: activeCategoryTheme.accentDeep }}
              >
                <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                Write a Review
              </button>
            )
          ) : (
            <Link
              to="/login"
              state={{
                from: `${location.pathname}#customer-reviews`,
                message: 'Sign in to write a verified customer review and upload product photographs.',
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: activeCategoryTheme.accentDeep }}
            >
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              Write a Review
            </Link>
          )}
        </div>
      </div>

      {/* Rating Summary + Star Distribution + Customer Photos Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Average Rating */}
        <div
          className="lg:col-span-4 rounded-xl p-5 border space-y-2"
          style={{
            backgroundColor: activeCategoryTheme.secondary,
            borderColor: activeCategoryTheme.border,
          }}
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-num text-4xl font-semibold text-[#24243A] tabular-nums">
              {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '—'}
            </span>
            <span className="text-sm text-[#73758A]">out of 5</span>
          </div>
          <div className="flex items-center gap-1" aria-label={`Average rating ${summary.averageRating} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= Math.round(summary.averageRating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-[#C9CCD9]'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="text-xs text-[#24243A] font-medium font-mono-num">
            {summary.totalReviews === 0
              ? 'No customer reviews yet'
              : `${summary.totalReviews} customer review${summary.totalReviews === 1 ? '' : 's'}`}
            {summary.photoReviewCount > 0 ? ` · ${summary.photoReviewCount} with photos` : ''}
          </div>
        </div>

        {/* Star Distribution Bars */}
        <div className="lg:col-span-4 space-y-2">
          {(['5', '4', '3', '2', '1'] as const).map((starKey) => {
            const count = summary.ratingDistribution[starKey] || 0;
            const pct = summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
            const isSelected = ratingFilter === starKey;
            return (
              <button
                key={starKey}
                type="button"
                onClick={() => setRatingFilter(isSelected ? 'all' : starKey)}
                className={`w-full flex items-center gap-2.5 text-xs py-1 px-1.5 rounded-md transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#F2EFFF]' : 'hover:bg-[#F8F9FC]'
                }`}
              >
                <span className="w-14 text-left font-mono-num font-medium text-[#24243A] whitespace-nowrap shrink-0">
                  {starKey} star
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-[#ECEEF5] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: activeCategoryTheme.accentDeep,
                    }}
                  />
                </div>
                <span className="w-16 text-right font-mono-num text-[#73758A] tabular-nums shrink-0">
                  {pct}% ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Customer Review Photographs Strip */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#24243A] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: activeCategoryTheme.accentDeep }} aria-hidden="true" />
              Customer Photographs ({summary.allReviewPhotos.length})
            </span>
          </div>
          {summary.allReviewPhotos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D6D8E4] p-4 text-xs text-[#73758A] text-center">
              No customer photographs uploaded yet. Attach up to 5 real photos when you review this product.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {summary.allReviewPhotos.slice(0, 8).map((photo, idx) => (
                <button
                  key={`${photo.reviewId}-${photo.url}-${idx}`}
                  type="button"
                  onClick={() => openPhotoInLightbox(photo.url, photo.reviewId)}
                  aria-label={`Open customer photograph ${idx + 1} by ${photo.username}`}
                  className="relative aspect-square rounded-lg overflow-hidden border border-[#E7E7F0] bg-[#F8F9FC] group cursor-pointer"
                >
                  <img
                    src={photo.url}
                    alt={`Customer photo by ${photo.username}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Write / Edit Review Form */}
      {formOpen && user && (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-xl border p-5 sm:p-6 space-y-5 animate-fade-in"
          style={{
            backgroundColor: activeCategoryTheme.bg,
            borderColor: activeCategoryTheme.border,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#24243A]">
                {editingReviewId ? 'Edit Your Review' : `Review ${productName}`}
              </h3>
              <p className="text-xs text-[#73758A]">
                Posting as <strong className="text-[#24243A]">{user.username || user.name}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close review form"
              className="p-1.5 rounded-lg text-[#73758A] hover:text-[#24243A] hover:bg-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {formError}
            </div>
          )}

          {/* Star Selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#24243A]">Overall Rating *</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starNum) => (
                  <button
                    key={starNum}
                    type="button"
                    aria-label={`Rate ${starNum} star${starNum > 1 ? 's' : ''}`}
                    onMouseEnter={() => setHoverRating(starNum)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(starNum)}
                    className="p-1 rounded-md hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        starNum <= displayedStar
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#C9CCD9]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-[#24243A]">
                {displayedStar} / 5 · {RATING_LABELS[displayedStar]}
              </span>
            </div>
          </div>

          {/* Review Title */}
          <div className="space-y-1">
            <label htmlFor="review-title-input" className="block text-xs font-semibold text-[#24243A]">
              Review Title *
            </label>
            <input
              id="review-title-input"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience in a headline..."
              className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3.5 py-2.5 text-sm text-[#24243A] focus:outline-none focus:border-[var(--theme-accent)]"
            />
          </div>

          {/* Detailed Experience */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="review-comment-input" className="block text-xs font-semibold text-[#24243A]">
                Detailed Experience *
              </label>
              <span className="text-[11px] font-mono-num text-[#73758A]">
                {comment.length} / 2000
              </span>
            </div>
            <textarea
              id="review-comment-input"
              required
              minLength={10}
              maxLength={2000}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share build quality, performance, value for money, delivery experience, and pros/cons..."
              className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3.5 py-2.5 text-sm text-[#24243A] focus:outline-none focus:border-[var(--theme-accent)]"
            />
          </div>

          {/* Multi-Photo Upload */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#24243A]">
                Upload Product Photographs (Optional · up to 5 photos, max 5 MB each)
              </label>
              <span className="text-[11px] font-mono-num text-[#73758A]">
                {uploadedImages.length} / 5 attached
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={(e) => void handleFileSelect(e)}
                aria-label="Upload customer review photographs"
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingPhotos || uploadedImages.length >= 5}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#D6D8E4] text-xs font-medium text-[#24243A] hover:border-[var(--theme-accent)] disabled:opacity-50 cursor-pointer"
              >
                {uploadingPhotos ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-4 h-4" style={{ color: activeCategoryTheme.accentDeep }} aria-hidden="true" />
                    Add Photographs
                  </>
                )}
              </button>
              <span className="text-[11px] text-[#73758A]">
                Supported: JPG, PNG, WebP, GIF
              </span>
            </div>

            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {uploadedImages.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#E7E7F0] bg-white shadow-xs"
                  >
                    <img
                      src={img.url}
                      alt={`Uploaded preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => removeUploadedPhoto(idx)}
                      aria-label={`Remove photograph ${idx + 1}`}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#24243A]/85 text-white flex items-center justify-center hover:bg-rose-600 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting || uploadingPhotos}
              className="px-5 py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-55 cursor-pointer"
              style={{ backgroundColor: activeCategoryTheme.accentDeep }}
            >
              {submitting
                ? 'Saving Review...'
                : editingReviewId
                  ? 'Save Review Changes'
                  : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-lg bg-white border border-[#E7E7F0] text-sm font-medium text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#E7E7F0]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter reviews by rating">
          {[
            { value: 'all', label: 'All Ratings' },
            { value: '5', label: '5 Stars' },
            { value: '4', label: '4 Stars' },
            { value: '3', label: '3 Stars' },
            { value: '2', label: '2 Stars' },
            { value: '1', label: '1 Star' },
          ].map((tab) => {
            const active = ratingFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setRatingFilter(tab.value)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap"
                style={
                  active
                    ? {
                        backgroundColor: activeCategoryTheme.accentDeep,
                        color: '#FFFFFF',
                        borderColor: activeCategoryTheme.accentDeep,
                      }
                    : {
                        backgroundColor: '#FFFFFF',
                        color: '#24243A',
                        borderColor: '#E7E7F0',
                      }
                }
              >
                {tab.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setWithPhotosOnly((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap"
            style={
              withPhotosOnly
                ? {
                    backgroundColor: activeCategoryTheme.secondary,
                    color: activeCategoryTheme.accentDeep,
                    borderColor: activeCategoryTheme.accent,
                  }
                : {
                    backgroundColor: '#FFFFFF',
                    color: '#24243A',
                    borderColor: '#E7E7F0',
                  }
            }
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            With Photos ({summary.photoReviewCount})
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="review-sort-select" className="text-xs font-medium text-[#73758A]">
            Sort by:
          </label>
          <select
            id="review-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'helpful')}
            className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-1.5 text-xs font-medium text-[#24243A]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>
      </div>

      {/* View All Reviews List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-[#F8F9FC] animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#24243A]">
            {summary.totalReviews === 0
              ? 'No customer reviews yet for this product.'
              : 'No customer reviews match the active filter.'}
          </p>
          <p className="text-xs text-[#73758A] max-w-md mx-auto">
            {summary.totalReviews === 0
              ? 'We never display fake sample reviews. Be the first verified shopper to share your real experience and product photographs.'
              : 'Try clearing the star rating or photo filter to view all customer reviews.'}
          </p>
          {summary.totalReviews > 0 && (
            <button
              type="button"
              onClick={() => {
                setRatingFilter('all');
                setWithPhotosOnly(false);
              }}
              className="px-4 py-1.5 rounded-lg bg-white border border-[#E7E7F0] text-xs font-medium text-[#24243A] hover:border-[var(--theme-accent)] cursor-pointer"
            >
              Show All Reviews
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#E7E7F0]">
          {reviews.map((rev) => {
            const dateLabel = new Date(rev.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            const isEdited = rev.updatedAt && rev.updatedAt !== rev.createdAt;
            return (
              <article key={rev.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs text-white shrink-0"
                        style={{ backgroundColor: activeCategoryTheme.accentDeep }}
                      >
                        {rev.username.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="font-semibold text-sm text-[#24243A]">{rev.username}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Verified Purchase
                        </span>
                      )}
                      <span className="text-[#73758A]" aria-hidden="true">·</span>
                      <span className="text-[#73758A]">
                        {dateLabel}
                        {isEdited ? ' (edited)' : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <div className="flex items-center gap-0.5" aria-label={`Rated ${rev.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#D6D8E4]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <h3 className="font-semibold text-sm text-[#24243A]">{rev.title}</h3>
                    </div>
                  </div>

                  {/* Owner Controls (Strictly shown only for author's own review) */}
                  {rev.isOwner && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditReviewForm(rev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E7E7F0] text-xs font-medium text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      {confirmDeleteId === rev.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === rev.id}
                            onClick={() => void handleDeleteReview(rev.id)}
                            className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                          >
                            {deletingId === rev.id ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-md border border-[#E7E7F0] text-xs text-[#73758A] hover:bg-[#F8F9FC] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rev.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-sm text-[#24243A] leading-relaxed whitespace-pre-line">
                  {rev.comment}
                </p>

                {/* Review Photographs Gallery */}
                {rev.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {rev.images.map((img, idx) => (
                      <button
                        key={`${rev.id}-img-${idx}`}
                        type="button"
                        onClick={() => openPhotoInLightbox(img.url, rev.id)}
                        aria-label={`View photo ${idx + 1} from ${rev.username}'s review`}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden border border-[#E7E7F0] bg-[#F8F9FC] group cursor-pointer"
                      >
                        <img
                          src={img.url}
                          alt={`Review photo ${idx + 1} by ${rev.username}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Helpful Toggle */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => void handleToggleHelpful(rev.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      rev.hasMarkedHelpful
                        ? 'bg-[#EEF4FF] border-[#6254E8]/40 text-[#6254E8]'
                        : 'bg-white border-[#E7E7F0] text-[#73758A] hover:text-[#24243A] hover:bg-[#F8F9FC]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    Helpful
                    <span className="font-mono-num">({rev.helpfulCount})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Review Photograph Lightbox Viewer */}
      {lightboxIndex !== null && lightboxPhotos.length > 0 && (
        <ReviewPhotoLightbox
          photos={lightboxPhotos}
          activeIndex={lightboxIndex}
          onSelectIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </section>
  );
}
