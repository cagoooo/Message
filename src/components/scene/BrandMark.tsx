/** 站內標誌：信封裡升起的太陽 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="13" fill="hsl(var(--primary))" />
      <circle cx="24" cy="20" r="8.5" fill="hsl(var(--sun))" />
      <path d="M9 21.5 24 32l15-10.5V35a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" fill="#fff" />
      <path d="M9.6 37 20.5 29.6M38.4 37 27.5 29.6" stroke="hsl(var(--primary) / .35)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
