import LoginForm from "@/components/auth/LoginForm";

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

  // Never allow ?role=admin on public login; restrict to JOB_SEEKER or EMPLOYER
  const role =
    params.role === "employer" ? "EMPLOYER" : "JOB_SEEKER";

  return (
    <LoginForm
      initialRole={role}
      redirectTo={params.redirect}
    />
  );
}