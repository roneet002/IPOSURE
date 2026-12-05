interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  eyebrowColor?: "red" | "orange";
  right?: React.ReactNode;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  eyebrowColor = "orange",
  right,
}: Props) {
  return (
    <div className="container-site">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <p className={`eyebrow ${eyebrowColor === "red" ? "text-brand" : "text-accent"}`}>
            {eyebrow}
          </p>
          <h2 className="section-heading">{title}</h2>
          {subtitle && <p className="text-sm text-muted mt-2 max-w-2xl">{subtitle}</p>}
        </div>
        {right}
      </div>
    </div>
  );
}
