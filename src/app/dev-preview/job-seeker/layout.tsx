import type { ReactNode } from "react";

import { notFound } from "next/navigation";

import PreviewDashboardShell from "@/components/dashboard/common/PreviewDashboardShell";

import { DemoJobActivityProvider } from "@/contexts/DemoJobActivityContext";

import { DemoResumeProvider } from "@/contexts/DemoResumeContext";

import { DemoCredentialProvider } from "@/contexts/DemoCredentialContext";

import { DemoNetworkProvider } from "@/contexts/DemoNetworkContext";

import { DemoEventProvider } from "@/contexts/DemoEventContext";

import { DemoMessageProvider } from "@/contexts/DemoMessageContext";

export default function JobSeekerPreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Prevent preview access in production.

  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <DemoJobActivityProvider>

      <DemoResumeProvider>

        <DemoCredentialProvider>

          <DemoNetworkProvider>

            <DemoEventProvider>

              <DemoMessageProvider>

                <PreviewDashboardShell>
                  {children}
                </PreviewDashboardShell>

              </DemoMessageProvider>

            </DemoEventProvider>

          </DemoNetworkProvider>

        </DemoCredentialProvider>

      </DemoResumeProvider>

    </DemoJobActivityProvider>
  );
}