"use client";

import { useState, type FormEvent } from "react";
import { COMPANY_INFO } from "@/data/company";

interface FormState {
  name: string;
  company: string;
  phone: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
}

const INITIAL_STATE: FormState = {
  name: "",
  company: "",
  phone: "",
  email: "",
  category: "제품 견적 문의",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

export default function InquiryForm() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    // 스팸 봇 허니팟 차단
    if (form.website.trim() !== "") {
      return;
    }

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
    if (!form.subject.trim()) {
      setError("문의 제목을 입력해 주세요.");
      return;
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      setError("문의 내용을 5자 이상 입력해 주세요.");
      return;
    }
    if (!form.consent) {
      setError("개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    setError("");
    setSubmitted(true);
  };

  if (submitted) {
    const mailBody = encodeURIComponent(
      `[문의 유형] ${form.category}\n[담당자] ${form.name}\n[회사명] ${form.company || "-"}\n[연락처] ${form.phone}\n[이메일] ${form.email}\n\n[문의 내용]\n${form.message}`
    );
    const mailtoHref = `mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
      `[KGCL 온라인문의] ${form.subject}`
    )}&body=${mailBody}`;

    return (
      <div className="rd-inquiry-form-card">
        <div className="rd-inquiry-success">
          <h3>문의 작성이 완료되었습니다.</h3>
          <p>
            현재 로컬 테스트 환경에서는 백엔드 메일/DB 연동 전 단계이므로,
            <br />
            아래 버튼을 눌러 이메일 클라이언트로 바로 발송하거나 대표전화(
            <strong>{COMPANY_INFO.phone}</strong>)로 문의하실 수 있습니다.
          </p>
          <div
            style={{
              marginTop: "22px",
              display: "flex",
              justifyContent: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <a href={mailtoHref} className="rd-btn-navy">
              이메일로 바로 보내기
            </a>
            <button
              type="button"
              className="rd-btn-outline"
              onClick={() => {
                setForm(INITIAL_STATE);
                setSubmitted(false);
              }}
            >
              새 문의 작성
            </button>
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
            <label htmlFor="inquiry-company" className="rd-form-label">
              회사명
            </label>
            <input
              id="inquiry-company"
              type="text"
              className="rd-form-input"
              placeholder="(주)경기화학물류"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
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

          <div className="rd-form-field full">
            <label htmlFor="inquiry-category" className="rd-form-label">
              문의 유형
            </label>
            <select
              id="inquiry-category"
              className="rd-form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="제품 견적 문의">제품 견적 문의 (솔벤트 / 무기약품)</option>
              <option value="국내화물운송 문의">국내화물운송 문의</option>
              <option value="해상수출입 문의">해상수출입 문의</option>
              <option value="위험물 저장·시설 문의">위험물 저장·시설 문의</option>
              <option value="기타 문의">기타 문의</option>
            </select>
          </div>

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

        {error && <div className="rd-form-error">{error}</div>}

        <div className="rd-form-submit-row">
          <button type="submit" className="rd-btn-navy">
            <span>문의 접수하기</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </div>
  );
}

