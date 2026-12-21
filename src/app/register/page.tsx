import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "회원가입",
};

export default function RegisterPage() {
  return (
    <SubPageLayout
      pageTitle="회원가입"
      activeGroupId="member"
      activeHref="/register"
    >
      <RegisterForm />
    </SubPageLayout>
  );
}
