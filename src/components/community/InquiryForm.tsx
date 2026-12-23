"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Turnstile from "@/components/common/Turnstile";
import { createInquiry, type InquiryInput } from "@/app/actions/inquiry";
import { COMPANY_INFO } from "@/data/company";

const INITIAL_STATE: Omit<InquiryInput, "asMember" | "turnstileToken"> = {
  name: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
  consent: false,
  isSecret: false,
  password: "",
  website: "", // 봇만 채우는 숨김 칸
};

interface InquiryFormProps {
  /** 로그인한 회원. 비회원이면 null이며 연락처와 글 비밀번호를 따로 받습니다. */
  member: { nickname: string; email: string } | null;
  turnstileSiteKey: string;
}

export default function InquiryForm({ member, turnstileSiteKey }: InquiryFormProps) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // 스팸 봇 허니팟 차단
    if (form.website.trim() !== "") {
      return;
    }

    if (!member) {
      if (!form.name.trim()) {
        setError("담당자 성함을 입력해 주세요.");
        return;
      }
      if (!form.phone.trim()) {
        setError("연락처를 입력해 주세요.");
        return;
      }
      if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        setError("올바른 이메일 주소를 입력해 주세요.");
        return;
      }
    }
    if (!form.subject.trim()) {
      setError("문의 제목을 입력해 주세요.");
      return;
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      setError("문의 내용을 5자 이상 입력해 주세요.");
      return;
    }
    if (!member) {
      if (form.password.length < 4) {
        setError("글 비밀번호를 4자 이상 입력해 주세요.");
        return;
      }
      if (!form.consent) {
        setError("개인정보 수집 및 이용에 동의해 주세요.");
        return;
      }
      if (turnstileSiteKey && !turnstileToken) {
        setError("자동등록방지 확인이 끝난 뒤 다시 눌러 주세요.");
        return;
      }
    }

    setError("");
    setLoading(true);
    const result = await createInquiry({ ...form, asMember: member !== null, turnstileToken });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      setTurnstileToken("");
      setTurnstileKey((key) => key + 1);
      return;
    }
    setSubmittedId(result.id);
  };

  if (submittedId) {
    return (
      <div className="rd-inquiry-form-card">
        <div className="rd-inquiry-success">
          <h3>문의가 접수되었습니다.</h3>
          <p>
            담당자가 확인한 뒤 답변드리겠습니다.{" "}
            {member
              ? "답변은 로그인한 상태로 작성한 글에서 보실 수 있습니다."
              : "답변은 작성한 글에서 글 비밀번호를 입력하면 보실 수 있습니다."}
          </p>
          <p>급하신 경우 대표전화({COMPANY_INFO.phone})로 연락해 주세요.</p>
          <div className="rd-inquiry-success-actions">
            <Link href={`/community/inquiry/${submittedId}`} className="rd-btn-navy">
              작성한 문의 보기
            </Link>
            <Link href="/community/inquiry" className="rd-btn-outline">
              목록으로
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rd-inquiry-form-card">
      <h2>온라인 문의 작성</h2>
      <p className="rd-inquiry-form-sub">
        제품 견적, 국내화물운송, 해상수출입 등 궁금하신 사항을 남겨주시면 빠르게 회신드리겠습니다.
      </p>
      <p className="rd-writer-info">
        {member ? (
          <>
            작성자 <strong>{member.nickname}</strong>
            {member.email && ` · 회신 이메일 ${member.email}`}
          </>
        ) : (
          <>
            비회원으로 작성합니다. 회원이시면{" "}
            <Link href="/login?next=/community/inquiry/write">로그인</Link>하고 간단히 작성하실 수
            있습니다.
          </>
        )}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {/* 스팸 방지용 숨김 허니팟 필드 */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="inquiry-website">Website</label>
          <input
            id="inquiry-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
        </div>

        <div className="rd-form-grid">
          {!member && (
            <>
              <div className="rd-form-field">
                <label htmlFor="inquiry-name" className="rd-form-label">
                  성함 / 담당자명<span className="rd-form-req">*</span>
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  className="rd-form-input"
                  placeholder="홍길동"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="rd-form-field">
                <label htmlFor="inquiry-phone" className="rd-form-label">
                  연락처<span className="rd-form-req">*</span>
                </label>
                <input
                  id="inquiry-phone"
                  type="tel"
                  className="rd-form-input"
                  placeholder="010-0000-0000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="rd-form-field">
                <label htmlFor="inquiry-email" className="rd-form-label">
                  이메일<span className="rd-form-req">*</span>
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  className="rd-form-input"
                  placeholder="example@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="rd-form-field">
                <label htmlFor="inquiry-password" className="rd-form-label">
                  글 비밀번호<span className="rd-form-req">*</span>
                </label>
                <input
                  id="inquiry-password"
                  type="password"
                  className="rd-form-input"
                  placeholder="4자 이상, 답변을 볼 때 필요합니다"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="rd-form-field full">
            <label htmlFor="inquiry-subject" className="rd-form-label">
              제목<span className="rd-form-req">*</span>
            </label>
            <input
              id="inquiry-subject"
              type="text"
              className="rd-form-input"
              placeholder="문의 제목을 입력해 주세요"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>

          <div className="rd-form-field full">
            <label htmlFor="inquiry-message" className="rd-form-label">
              문의 내용<span className="rd-form-req">*</span>
            </label>
            <textarea
              id="inquiry-message"
              className="rd-form-textarea"
              placeholder="품목명, 수량, 운송 구간 등 세부 사항을 남겨주시면 더욱 정확한 안내가 가능합니다."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
        </div>

        <div className="rd-secret-row">
          <label>
            <input
              type="checkbox"
              checked={form.isSecret}
              onChange={(e) => setForm({ ...form, isSecret: e.target.checked })}
            />
            <span>비밀글로 작성 (작성자와 관리자만 내용을 볼 수 있습니다)</span>
          </label>
        </div>
        <p className="rd-form-hint">
          제목과 {member ? "닉네임" : "성함"}은 게시판에 공개되며, 비밀글이 아니면 문의 내용도 공개됩니다. 답변은 작성자만, 연락처와 이메일은 관리자만 볼 수 있습니다.
        </p>

        {!member && (
          <label className="rd-form-consent">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            />
            <span>
              <strong>[필수]</strong> 문의 접수 및 회신을 위해 성함, 연락처, 이메일을 수집·이용하는 것에 동의합니다. 수집된 정보는 문의 응대 목적 외에는 사용되지 않습니다.
            </span>
          </label>
        )}

        {!member && turnstileSiteKey && (
          <Turnstile key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
        )}

        {error && <div className="rd-form-error">{error}</div>}

        <div className="rd-form-submit-row">
          <Link href="/community/inquiry" className="rd-btn-outline">
            취소
          </Link>
          <button type="submit" className="rd-btn-navy" disabled={loading}>
            <span>{loading ? "접수 중..." : "문의 접수하기"}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </div>
  );
}

