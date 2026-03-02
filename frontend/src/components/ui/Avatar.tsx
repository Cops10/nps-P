"use client";

import { motion } from "framer-motion";

function getInitials(firstName?: string | null, lastName?: string | null): string {
  const first = (firstName ?? "").trim().charAt(0).toUpperCase();
  const last = (lastName ?? "").trim().charAt(0).toUpperCase();
  if (first && last) return `${first}${last}`;
  if (first) return first;
  if (last) return last;
  return "?";
}

interface AvatarProps {
  src?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-lg",
  lg: "h-24 w-24 text-2xl",
};

export function Avatar({
  src,
  firstName,
  lastName,
  size = "md",
  className = "",
}: AvatarProps) {
  const initials = getInitials(firstName, lastName);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-400 to-brand-600 font-semibold text-white ${sizes[size]} ${className}`}
    >
      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element -- URL utilisateur externe, domaine inconnu */
        <img
          src={src}
          alt={`${firstName ?? ""} ${lastName ?? ""}`.trim() || "Avatar"}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </motion.div>
  );
}
