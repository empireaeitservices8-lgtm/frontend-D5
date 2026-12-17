
import type { ApplicationStatus } from "@/types/jobApplication";

import {
  applicationStatuses,
} from "@/constants/applicationStatuses";

export default function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  const config = applicationStatuses[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {config.label}
    </span>
  );
}
