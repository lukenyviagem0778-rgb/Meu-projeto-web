import Link from "next/link";

const BarChartIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0 text-ap-secondary"
    aria-hidden
  >
    <path
      d="M3 17v2M7 13v6M11 9v10M15 5v14M19 11v8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = "Mostrar mais",
  children,
  icon,
  showSeparator,
  linkCentered = false,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  children?: React.ReactNode;
  icon?: "bar-chart" | React.ReactNode;
  showSeparator?: boolean;
  linkCentered?: boolean;
}) {
  return (
    <div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          {icon === "bar-chart" ? <BarChartIcon /> : icon ?? null}
          <h2 className="text-2xl font-extrabold tracking-tight text-ap-text-primary">
            {title}
          </h2>
        </div>
        {showSeparator ? (
          <div className="flex items-center gap-2">
            <div className="h-1 w-8 rounded-full bg-ap-secondary" />
            <div className="h-px flex-1 bg-ap-border-subtle" />
          </div>
        ) : null}
        {subtitle ? (
          <p className="mt-1 text-sm text-ap-text-muted">{subtitle}</p>
        ) : null}
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
      {href ? (
        <div
          className={`mt-4 ${linkCentered ? "flex justify-center" : ""}`}
        >
          <Link
            href={href}
            className={`block w-fit text-sm text-ap-text-muted transition hover:text-ap-text-primary ${
              linkCentered
                ? "rounded-xl border border-ap-border-subtle bg-ap-bg-overlay px-4 py-2 hover:bg-ap-bg-input"
                : ""
            }`}
          >
            {linkLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

