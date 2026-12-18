import LoginForm from "@/components/auth/LoginForm";

interface AdminLoginPageProps {
  searchParams: Promise<{
    redirect?: string;
  }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;

  return (
    <LoginForm
      initialRole="ADMIN"
      adminOnly
      redirectTo={params.redirect}
    />
  );
}

