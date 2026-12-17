
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  HeartPulse,
  UsersRound,
} from "lucide-react";

const benefits = [
  {
    icon: HeartPulse,
    title: "Healthcare Focused",
    description: "Built for healthcare professionals.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description: "Responsible recruitment and verification.",
  },
  {
    icon: UsersRound,
    title: "Meaningful Connections",
    description: "Connect with the right opportunities.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Image Panel */}
      <aside className="hidden bg-brand-primary lg:sticky lg:top-0 lg:block lg:h-screen">
        <div className="relative flex h-full min-h-screen flex-col overflow-hidden lg:min-h-0">
          <Image
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=90"
            alt="Healthcare professional"
            fill
            loading="eager"
            sizes="50vw"
            className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/70 to-emerald-950/20" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/" className="flex w-fit items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl font-bold text-brand-primary">
              D5
            </div>

            <div>
              <p className="text-2xl font-semibold text-white">
                D5Connect
              </p>
              <p className="text-[10px] tracking-[0.2em] text-emerald-100">
                THE TALENT HUNTER
              </p>
            </div>
          </Link>

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-emerald-200">
              YOUR HEALTHCARE JOURNEY STARTS HERE
            </p>

            <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-white xl:text-6xl">
              Better careers.
              <span className="block text-emerald-200">
                Better healthcare.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50">
              Discover opportunities, connect with healthcare
              talent and build a meaningful professional future.
            </p>

            <div className="mt-9 space-y-5 border-t border-white/20 pt-7">
              {benefits.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-emerald-100 backdrop-blur">
                      <Icon size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-emerald-100">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        </div>
      </aside>

      {/* Form Panel */}
      <div className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-primary"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <Link
            href="/"
            className="text-xl font-bold text-brand-primary lg:hidden"
          >
            D5Connect
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-12">
          {children}
        </div>

        <div className="flex flex-wrap justify-center gap-5 border-t border-slate-100 pt-5 text-xs text-slate-500">
          <Link href="/privacy-policy" className="hover:text-brand-primary">
            Privacy Policy
          </Link>

          <Link href="/terms-and-conditions" className="hover:text-brand-primary">
            Terms & Conditions
          </Link>

          <Link href="/help" className="hover:text-brand-primary">
            Help Centre
          </Link>
        </div>
      </div>
    </div>
  );
}
