"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Turnstile from "@/components/common/Turnstile";
import { registerUser } from "@/lib/auth";
import { isValidNickname, NICKNAME_RULE } from "@/lib/nickname";

export default function RegisterForm({ turnstileSiteKey }: { turnstileSiteKey: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [mailing, setMailing] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
      setError("아이디는 3~20자의 영문, 숫자, 밑줄(_)만 사용할 수 있습니다.");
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
      setError("이름을 입력해 주세요.");
      return;
    }
    if (!isValidNickname(nickname.trim())) {
      setError(NICKNAME_RULE);
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    if (!consent) {
      setError("개인정보처리방침안내의 내용에 동의해 주세요.");
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setError("자동등록방지 확인이 끝난 뒤 다시 눌러 주세요.");
      return;
    }

    setLoading(true);
    setError("");
    const result = await registerUser({
      username,
      password,
      name,
      nickname,
      email,
      mailing,
      profileOpen,
      consent,
      turnstileToken,
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      setTurnstileToken("");
      setTurnstileKey((key) => key + 1);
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
              placeholder="영문, 숫자, _ 3~20자"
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
              이름<span className="rd-form-req">*</span>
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
            <label htmlFor="reg-nickname" className="rd-form-label">
              닉네임<span className="rd-form-req">*</span>
            </label>
            <input
              id="reg-nickname"
              type="text"
              className="rd-form-input"
              placeholder="한글 2자, 영문 4자 이상"
              maxLength={20}
              autoComplete="nickname"
              aria-describedby="reg-nickname-hint"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
            <span id="reg-nickname-hint" className="rd-form-hint">
              온라인문의에 작성자로 표시됩니다.
            </span>
          </div>

          <div className="rd-form-field full">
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

        <fieldset className="rd-form-options">
          <legend>기타 개인설정</legend>
          <label>
            <input type="checkbox" checked={mailing} onChange={(e) => setMailing(e.target.checked)} />
            <span>
              <strong>메일링서비스</strong> 정보 메일을 받겠습니다.
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={profileOpen}
              onChange={(e) => setProfileOpen(e.target.checked)}
            />
            <span>
              <strong>정보공개</strong> 다른분들이 나의 정보를 볼 수 있도록 합니다.
            </span>
          </label>
        </fieldset>

        <section className="rd-privacy-notice" aria-labelledby="privacy-notice-title">
          <h3 id="privacy-notice-title">개인정보처리방침안내</h3>
          <table>
            <thead>
              <tr>
                <th scope="col">목적</th>
                <th scope="col">항목</th>
                <th scope="col">보유기간</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>이용자 식별 및 본인여부 확인</td>
                <td>아이디, 이름, 비밀번호</td>
                <td>회원 탈퇴 시까지</td>
              </tr>
              <tr>
                <td>고객서비스 이용에 관한 통지, CS대응을 위한 이용자 식별</td>
                <td>연락처 (이메일, 휴대전화번호)</td>
                <td>회원 탈퇴 시까지</td>
              </tr>
            </tbody>
          </table>
        </section>

        <label className="rd-form-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            <strong>[필수]</strong> 개인정보처리방침안내의 내용에 동의합니다.
          </span>
        </label>

        {turnstileSiteKey && (
          <Turnstile key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
        )}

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

    </div>
  );
}

