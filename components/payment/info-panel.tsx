import { cn } from "@/lib/utils";

interface InfoPanelProps {
  label: string;
  value: string;
  className?: string;
}

export function InfoPanel({ label, value, className }: InfoPanelProps) {
  const bgClass =
    label === "Withdrawn amount"
      ? "bg-water-green"
      : label === "Withdrawable amount"
        ? "bg-lime-green"
        : label === "Capital after request"
          ? "bg-neon-green"
          : "bg-water-green";

  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-2xl px-5 py-4 transition-all duration-300 hover:brightness-105",
        bgClass,
        className
      )}
    >
      <p className="text-[11px] font-black uppercase tracking-widest text-dark-green/60">
        {label}
      </p>
      <p className="text-2xl font-black tracking-tight text-dark-green">{value}</p>
    </div>
  );
}
