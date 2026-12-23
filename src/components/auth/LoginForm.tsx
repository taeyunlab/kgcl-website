"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCurrentUser, loginUser } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("아이디를 입력해 주세요.");
      return;
    }
    if (!password) {
      setError("비밀번호를 입력해 주세요.");
      return;
    }

    setLoading(true);
    setError("");
    const result = await loginUser(username, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    // 문의 작성 화면에서 로그인하러 온 경우에는 그 화면으로 돌아갑니다.
    const next = new URLSearchParams(window.location.search).get("next");
    if (next === "/community/inquiry/write") {
      router.push(next);
      return;
    }
    router.push(getCurrentUser()?.role === "admin" ? "/admin/inquiries" : "/");
  };

  return (
    <div className="rd-auth-container">
      <h2 className="rd-auth-title">로그인</h2>
      <p className="rd-auth-sub">
        (주)경기화학물류 회원 아이디와 비밀번호를 입력해 주세요.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="rd-auth-stack">
          <div className="rd-form-field">
            <label htmlFor="login-username" className="rd-form-label">
              아이디
            </label>
            <input
              id="login-username"
              type="text"
              className="rd-form-input"
              placeholder="아이디 입력"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="rd-form-field">
            <label htmlFor="login-password" className="rd-form-label">
              비밀번호
            </label>
            <input
              id="login-password"
              type="password"
              className="rd-form-input"
              placeholder="비밀번호 입력"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="rd-form-error">{error}</div>}

        <button
          type="submit"
          className="rd-btn-navy"
          style={{ width: "100%", marginTop: "22px" }}
          disabled={loading}
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>

      <div className="rd-auth-footer">
        아직 회원이 아니신가요?
        <Link href="/register">회원가입 →</Link>
      </div>

    </div>
  );
}

