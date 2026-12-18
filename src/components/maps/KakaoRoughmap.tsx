"use client";

import { useEffect, useRef } from "react";
import { COMPANY_INFO } from "@/data/company";

declare global {
  interface Window {
    daum?: {
      roughmap?: {
        Lander: new (options: {
          timestamp: string;
          key: string;
          mapHeight: string;
        }) => { render: () => void };
      };
    };
  }
}

export default function KakaoRoughmap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { timestamp, key, mapHeight } = COMPANY_INFO.kakaoMap;
  const containerId = `daumRoughmapContainer${timestamp}`;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;

    const renderMap = () => {
      if (cancelled || !containerRef.current) return;
      if (window.daum?.roughmap?.Lander) {
        containerRef.current.innerHTML = "";
        new window.daum.roughmap.Lander({
          timestamp,
          key,
          mapHeight,
        }).render();
      }
    };

    if (window.daum?.roughmap?.Lander) {
      renderMap();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="roughmapLoader.js"]'
    );

    if (existingScript) {
      const checkTimer = window.setInterval(() => {
        if (window.daum?.roughmap?.Lander) {
          window.clearInterval(checkTimer);
          renderMap();
        }
      }, 150);
      return () => {
        cancelled = true;
        window.clearInterval(checkTimer);
      };
    }

    const script = document.createElement("script");
    script.src = "https://ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js";
    script.charset = "UTF-8";
    script.className = "daum_roughmap_loader_script";
    script.async = true;
    script.onload = () => {
      const checkTimer = window.setInterval(() => {
        if (window.daum?.roughmap?.Lander) {
          window.clearInterval(checkTimer);
          renderMap();
        }
      }, 100);
      window.setTimeout(() => window.clearInterval(checkTimer), 5000);
    };
    document.body.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [timestamp, key, mapHeight]);

  return (
    <div
      ref={containerRef}
      id={containerId}
      className="root_daum_roughmap root_daum_roughmap_landing"
      style={{ width: "100%" }}
    />
  );
}

