
"use client";

import { UserRound, Building2, ShieldCheck } from "lucide-react";
import type { UserRole } from "@/types/auth";

interface RoleSelectorProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
  allowAdmin?: boolean;
}

const roles = [
  {
    value: "JOB_SEEKER" as const,
    label: "Job Seeker",
    description: "Find opportunities",
    icon: UserRound,
  },
  {
    value: "EMPLOYER" as const,
    label: "Employer",
    description: "Discover talent",
    icon: Building2,
  },
  {
    value: "ADMIN" as const,
    label: "Admin",
    description: "Manage platform",
    icon: ShieldCheck,
  },
];

export default function RoleSelector({
  value,
  onChange,
  allowAdmin = false,
}: RoleSelectorProps) {
  const visibleRoles = roles.filter(
    (role) => allowAdmin || role.value !== "ADMIN"
  );

  return (
    <div className={`grid gap-3 ${allowAdmin ? "grid-cols-3" : "grid-cols-2"}`}>
      {visibleRoles.map((role) => {
        const Icon = role.icon;
        const selected = value === role.value;

        return (
          <button
            key={role.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(role.value)}
            className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-all ${
              selected
                ? "border-brand-secondary bg-emerald-50 ring-1 ring-brand-secondary"
                : "border-slate-200 bg-white hover:border-emerald-300"
            }`}
          >
            <Icon
              size={25}
              className={selected ? "text-brand-primary" : "text-slate-400"}
            />

            <span className="mt-3 text-sm font-semibold text-brand-dark">
              {role.label}
            </span>

            <span className="mt-1 text-[11px] text-slate-500">
              {role.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
