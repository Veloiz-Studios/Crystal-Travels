interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as = 'h2',
}: SectionHeadingProps) {
  const isCentered = align === 'center';
  const HeadingTag = as;

  return (
    <div className={`max-w-2xl space-y-3 ${isCentered ? 'mx-auto text-center' : 'text-left'}`}>
      <div
        className={`flex items-center gap-3 ${isCentered ? 'justify-center' : 'justify-start'}`}
      >
        <span
          className="h-px w-6 shrink-0"
          style={{ backgroundColor: 'var(--brand-accent)' }}
          aria-hidden="true"
        />
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: 'var(--brand-accent-text, #9A5B0F)' }}
        >
          {eyebrow}
        </p>
        {isCentered && (
          <span
            className="h-px w-6 shrink-0"
            style={{ backgroundColor: 'var(--brand-accent)' }}
            aria-hidden="true"
          />
        )}
      </div>
      <HeadingTag className="font-display text-3xl tracking-tight text-[#111827] sm:text-4xl">
        {title}
      </HeadingTag>
      {description && (
        <p className="text-sm leading-relaxed text-[#525866] sm:text-base">{description}</p>
      )}
    </div>
  );
}
