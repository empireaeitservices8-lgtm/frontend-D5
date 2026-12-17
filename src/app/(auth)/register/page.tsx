import RegisterForm from "@/components/auth/RegisterForm";

import type {
  RegistrationRole,
} from "@/types/auth";

interface RegisterPageProps {
  searchParams: Promise<{
    role?: string;
  }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;

  const role: RegistrationRole =
    params.role === "employer"
      ? "EMPLOYER"
      : "JOB_SEEKER";

  return (
    <RegisterForm initialRole={role} />
  );
}