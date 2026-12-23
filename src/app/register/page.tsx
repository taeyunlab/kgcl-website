import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import SubPageLayout from "@/components/layout/SubPageLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "회원가입",
};

async function RegisterWithKey() {
  // 사이트 키는 이미지를 만들 때가 아니라 실행할 때 .env에서 읽습니다.
  await connection();
  return <RegisterForm turnstileSiteKey={process.env.TURNSTILE_SITE_KEY ?? ""} />;
}

export default function RegisterPage() {
  return (
    <SubPageLayout
      pageTitle="회원가입"
      activeGroupId="member"
      activeHref="/register"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <RegisterWithKey />
      </Suspense>
    </SubPageLayout>
  );
}
