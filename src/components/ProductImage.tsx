import { useEffect, useState } from 'react';
import {
  Baby,
  BookOpen,
  Car,
  Dumbbell,
  Gamepad2,
  Home,
  Laptop,
  Package,
  Shirt,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import { resolveCategoryTheme } from '../utils/categoryThemes';

interface ProductImageProps {
  src: string;
  alt: string;
  title: string;
  category?: string;
  className?: string;
}

function getCategoryIcon(category?: string) {
  const c = (category || '').toLowerCase();
  if (c.includes('electronic')) return Laptop;
  if (c.includes('fashion')) return Shirt;
  if (c.includes('beauty')) return Sparkles;
  if (c.includes('home') || c.includes('kitchen')) return Home;
  if (c.includes('grocery') || c.includes('food')) return ShoppingBasket;
  if (c.includes('baby') || c.includes('kid')) return Baby;
  if (c.includes('toy') || c.includes('game')) return Gamepad2;
  if (c.includes('sport') || c.includes('fitness')) return Dumbbell;
  if (c.includes('book') || c.includes('stationery')) return BookOpen;
  if (c.includes('auto')) return Car;
  return Package;
}

export function isRenderableImageSrc(src: string | undefined): boolean {
  if (!src || !src.trim()) return false;
  const trimmed = src.trim();
  if (trimmed.startsWith('/')) return !trimmed.includes('..');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }
  return false;
}

export function ProductImage({
  src,
  alt,
  title,
  category,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  // Always reset failure state when the image src changes (e.g., pagination, angle switch, or filtering)
  useEffect(() => {
    setFailed(false);
  }, [src]);

  const validSrc = isRenderableImageSrc(src);

  if (failed || !validSrc) {
    const theme = resolveCategoryTheme(category);
    const Icon = getCategoryIcon(category);
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${className}`}
        style={{ backgroundColor: theme.secondary, color: theme.accentDeep }}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-9 h-9 mb-2 opacity-85" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#24243A] line-clamp-2 max-w-[85%]">
          {title}
        </span>
        {category && (
          <span className="text-[10px] text-[#73758A] mt-1">{category}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
