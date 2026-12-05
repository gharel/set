// Icône « jog » (docs/identite/une-platine/01-jog.svg) : tuile de la marque, plateau dans la couleur du texte sur la marque.
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="var(--primary)" />
      <circle cx="32" cy="32" r="22" fill="var(--primary-foreground)" />
      <circle cx="32" cy="32" r="14.5" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="4" fill="var(--primary)" />
      <rect x="30.5" y="11.5" width="3" height="7" rx="1.5" fill="var(--primary)" />
    </svg>
  );
}
