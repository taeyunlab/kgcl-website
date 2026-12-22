"use client";

import { COMPANY_INFO } from "@/data/company";

export default function KakaoRoughmap() {
  const { timestamp, key, mapHeight } = COMPANY_INFO.kakaoMap;
  const kakaoSearchUrl = `https://map.kakao.com/link/search/${encodeURIComponent(
    COMPANY_INFO.addressShort
  )}`;

  const srcDoc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; overflow: hidden; background: #f8fafc; }
  .root_daum_roughmap { width: 100% !important; }
</style>
</head>
<body>
  <div id="daumRoughmapContainer${timestamp}" class="root_daum_roughmap root_daum_roughmap_landing" style="width:100%;"></div>
  <script charset="UTF-8" class="daum_roughmap_loader_script" src="https://ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js"></script>
  <script charset="UTF-8">
    new daum.roughmap.Lander({
      "timestamp" : "${timestamp}",
      "key" : "${key}",
      "mapHeight" : "${mapHeight}"
    }).render();
  </script>
</body>
</html>`;

  return (
    <div>
      <div
        style={{
          width: "100%",
          borderRadius: "14px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          background: "#f8fafc",
        }}
      >
        <iframe
          title="(주)경기화학물류 카카오맵 - 경기 화성시 비봉면 화성로1555번길 25"
          srcDoc={srcDoc}
          style={{
            width: "100%",
            height: "410px",
            border: 0,
            display: "block",
          }}
        />
      </div>
      <div style={{ marginTop: "12px", display: "flex", justifyContent: "flex-end" }}>
        <a
          href={kakaoSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rd-btn-outline"
          style={{ padding: "9px 16px", fontSize: "13.5px" }}
        >
          <span>카카오맵에서 크게 보기 ({COMPANY_INFO.addressShort})</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}
