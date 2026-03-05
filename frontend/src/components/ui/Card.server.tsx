interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Server Component Card - version statique sans animations
 */
export function Card({
  children,
  className = "",
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`text-lg font-semibold text-slate-900 ${className}`}
    >
      {children}
    </h3>
  );
}
