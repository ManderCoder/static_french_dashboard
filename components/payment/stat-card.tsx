import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export function StatCard({ label, children, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)]",
        className
      )}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/80">
        {label}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}
