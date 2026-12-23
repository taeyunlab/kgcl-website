"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      language: string;
      theme: "light";
      size: "flexible" | "compact";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ): string;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface TurnstileProps {
  siteKey: string;
  /** 확인이 끝나면 토큰, 만료되거나 실패하면 빈 문자열 */
  onToken: (token: string) => void;
}

/** 자동등록방지. 토큰은 한 번만 쓸 수 있으므로 제출에 실패하면 key를 바꿔 새로 그립니다. */
export default function Turnstile({ siteKey, onToken }: TurnstileProps) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    },
    []
  );

  const render = () => {
    if (!container.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      language: "ko",
      theme: "light",
      // flexible의 최소 너비가 300px이라 좁은 휴대폰에서는 작은 형태를 씁니다.
      size: container.current.offsetWidth < 300 ? "compact" : "flexible",
      callback: (token) => {
        setFailed(false);
        onToken(token);
      },
      "expired-callback": () => onToken(""),
      "error-callback": () => {
        setFailed(true);
        onToken("");
      },
    });
  };

  return (
    <div className="rd-turnstile">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={render}
        onError={() => setFailed(true)}
      />
      <div ref={container} />
      {failed && (
        <p className="rd-form-hint" role="alert">
          자동등록방지를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.
        </p>
      )}
    </div>
  );
}
