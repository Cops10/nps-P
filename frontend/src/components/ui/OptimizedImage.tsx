import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
  fallback?: string;
  aspectRatio?: "square" | "video" | "portrait" | "landscape";
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  fill = false,
  sizes,
  quality = 75,
  placeholder = "empty",
  blurDataURL,
  fallback = "/images/placeholder.jpg",
  aspectRatio,
  ...props
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Dimensions par défaut selon l'aspect ratio
  const getDefaultDimensions = () => {
    if (aspectRatio === "square") return { width: 400, height: 400 };
    if (aspectRatio === "video") return { width: 640, height: 360 };
    if (aspectRatio === "portrait") return { width: 300, height: 450 };
    if (aspectRatio === "landscape") return { width: 600, height: 400 };
    return { width: 400, height: 300 };
  };

  const dimensions = fill ? {} : (width && height ? { width, height } : getDefaultDimensions());

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
  };

  // Si erreur, afficher l'image de fallback
  if (hasError) {
    return (
      <div className={cn(
        "flex items-center justify-center bg-slate-100 rounded-xl",
        className
      )} style={dimensions}>
        <div className="text-center p-4">
          <div className="text-slate-400 text-2xl mb-2">🖼️</div>
          <p className="text-slate-500 text-sm">Image non disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-xl", className)} style={dimensions}>
      <Image
        src={hasError ? fallback : src}
        alt={alt}
        priority={priority}
        fill={fill}
        sizes={sizes}
        quality={quality}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        className={cn(
          "transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
        onLoad={handleLoad}
        onError={handleError}
        {...(fill ? {} : dimensions)}
        {...props}
      />
      
      {/* Skeleton pendant le chargement */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse rounded-xl" />
      )}
    </div>
  );
}

// Composant pour les avatars avec fallback automatique
export function AvatarImage({
  src,
  alt,
  firstName,
  lastName,
  size = 64,
  className,
}: {
  src?: string | null;
  alt: string;
  firstName?: string;
  lastName?: string;
  size?: number;
  className?: string;
}) {
  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-brand-100 text-brand-600 rounded-full font-semibold",
          className
        )}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {initials || "?"}
      </div>
    );
  }

  return (
    <OptimizedImage
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={cn("rounded-full object-cover", className)}
      priority={size <= 100}
      aspectRatio="square"
    />
  );
}

// Composant pour les images de cours avec aspect ratio 16:9
export function CourseImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      className={className}
      aspectRatio="video"
      priority={priority}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
  );
}
