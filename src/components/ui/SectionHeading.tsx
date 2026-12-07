interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';

  return (
    <div className={`max-w-2xl space-y-2.5 ${alignment}`}>
      <p
        className="text-xs font-bold uppercase tracking-widest"
        style={{ color: 'var(--brand-accent)' }}
      >
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
      {description && <p className="text-base leading-relaxed text-slate-600">{description}</p>}
    </div>
  );
}
