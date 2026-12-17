import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  breadcrumb: string;
}

export default function PageHeader({
  eyebrow,
  title,
  highlight,
  description,
  breadcrumb,
}: PageHeaderProps) {
  return (
    <section className="border-b border-emerald-900/10 bg-[#f7f9f6]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-slate-500"
        >
          <Link href="/" className="hover:text-brand-primary">
            Home
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-primary">
            {breadcrumb}
          </span>
        </nav>

        <div className="mt-7 max-w-4xl">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />

            <span className="text-xs font-semibold tracking-[0.16em] text-brand-secondary">
              {eyebrow}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-brand-dark sm:text-5xl">
            {title}

            {highlight && (
              <span className="block text-brand-secondary">
                {highlight}
              </span>
            )}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}