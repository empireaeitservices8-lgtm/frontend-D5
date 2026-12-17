import LoginForm from "@/components/auth/LoginForm";
import type { UserRole } from "@/types/auth";

interface LoginPageProps {
  searchParams: Promise<{
    role?: string;
    redirect?: string;
  }>;
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  const role: UserRole =
    params.role === "employer"
      ? "EMPLOYER"
      : params.role === "admin"
        ? "ADMIN"
        : "JOB_SEEKER";

  return (
    <LoginForm
      initialRole={role}
      redirectTo={params.redirect}
    />
  );
}