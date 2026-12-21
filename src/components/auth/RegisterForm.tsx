"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/auth";

export default function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username.trim())) {
      setError("아이디는 4~20자의 영문, 숫자, 밑줄(_)만 사용할 수 있습니다.");
      return;
    }
    if (password.length < 8) {
      setError("비밀번호는 8자 이상 입력해 주세요.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (!name.trim()) {
      setError("성함(담당자명)을 입력해 주세요.");
      return;
    }
    if (!phone.trim()) {
      setError("연락처를 입력해 주세요.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    if (!consent) {
      setError("이용약관 및 개인정보 수집·이용에 동의해 주세요.");
      return;
    }

    setLoading(true);
    setError("");
    const result = await registerUser({
      username,
      password,
      name,
      company,
      phone,
      email,
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/");
  };

  return (
    <div className="rd-auth-container wide">
      <h2 className="rd-auth-title">회원가입</h2>
      <p className="rd-auth-sub">
        (주)경기화학물류 홈페이지 회원 가입 정보를 입력해 주세요.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="rd-form-grid">
          <div className="rd-form-field full">
            <label htmlFor="reg-username" className="rd-form-label">
              아이디<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-username"
              type="text"
              className="rd-form-input"
              placeholder="영문/숫자 4~20자"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-password" className="rd-form-label">
              비밀번호<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-password"
              type="password"
              className="rd-form-input"
              placeholder="8자 이상"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-password-confirm" className="rd-form-label">
              비밀번호 확인<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-password-confirm"
              type="password"
              className="rd-form-input"
              placeholder="비밀번호 재입력"
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-name" className="rd-form-label">
              성함 / 담당자명<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              className="rd-form-input"
              placeholder="홍길동"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-company" className="rd-form-label">
              회사명
            </label>
            <input
              id="reg-company"
              type="text"
              className="rd-form-input"
              placeholder="(주)경기화학물류"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-phone" className="rd-form-label">
              연락처<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              className="rd-form-input"
              placeholder="010-0000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="reg-email" className="rd-form-label">
              이메일<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              className="rd-form-input"
              placeholder="example@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <label className="rd-form-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            <strong>[필수]</strong> 서비스 이용약관 및 회원 가입을 위한 개인정보 수집·이용에 동의합니다.
          </span>
        </label>

        {error && <div className="rd-form-error">{error}</div>}

        <button
          type="submit"
          className="rd-btn-navy"
          style={{ width: "100%", marginTop: "22px" }}
          disabled={loading}
        >
          {loading ? "가입 처리 중..." : "회원가입 완료"}
        </button>
      </form>

      <div className="rd-auth-footer">
        이미 계정이 있으신가요?
        <Link href="/login">로그인 →</Link>
      </div>

      <div className="rd-auth-notice">
        현재 미리보기 환경에서는 브라우저 로컬 저장소를 통해 회원가입·로그인 동작을 테스트할 수 있습니다. 운영 배포 시 백엔드 DB 인증으로 연동됩니다.
      </div>
    </div>
  );
}

