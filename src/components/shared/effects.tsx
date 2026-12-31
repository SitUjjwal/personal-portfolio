export function SkillsMarquee({ items }: { items: string[] }) {
  return (
    <div aria-hidden="true" className="border-border/60 overflow-hidden border-y py-4">
      <div className="marquee font-heading flex w-max text-2xl">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="text-muted-foreground px-6">{item}</span>
        ))}
      </div>
    </div>
  );
}
