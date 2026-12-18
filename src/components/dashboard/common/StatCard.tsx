
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { DashboardStat } from "@/types/dashboard";

const colorStyles = {
  emerald: "bg-emerald-50 text-emerald-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-purple-50 text-purple-700",
};

export default function StatCard({
  stat,
}: {
  stat: DashboardStat;
}) {
  const Icon = stat.icon;

  const content = (
    <>
      <div className="flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorStyles[stat.color] || colorStyles.emerald}`}
        >
          <Icon size={23} />
        </div>

        {stat.href && (
          <ArrowUpRight
            size={18}
            className="text-slate-400"
          />
        )}
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {stat.label}
      </p>

      <p className="mt-2 text-3xl font-semibold tracking-tight text-brand-dark">
        {stat.value}
      </p>

      <p className="mt-2 text-xs leading-5 text-slate-400">
        {stat.description}
      </p>
    </>
  );

  const className =
    "block h-full rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md";

  if (stat.href) {
    return (
      <Link href={stat.href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
