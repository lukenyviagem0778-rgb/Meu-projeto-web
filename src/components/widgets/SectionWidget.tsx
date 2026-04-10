import { SectionHeader } from "@/components/home/SectionHeader";

interface SectionWidgetProps {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  icon?: "bar-chart" | React.ReactNode;
  showSeparator?: boolean;
  linkCentered?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function SectionWidget({
  title,
  subtitle,
  href,
  linkLabel = "Mostrar mais",
  icon,
  showSeparator,
  linkCentered = false,
  children,
  className,
}: SectionWidgetProps) {
  return (
    <section
      className={
        className ??
        "rounded-[28px] border border-ap-border-subtle bg-ap-bg-elevated p-7 backdrop-blur-xl md:p-8"
      }
    >
      <SectionHeader
        title={title}
        subtitle={subtitle}
        href={href}
        linkLabel={linkLabel}
        icon={icon}
        showSeparator={showSeparator}
        linkCentered={linkCentered}
      >
        {children}
      </SectionHeader>
    </section>
  );
}
