const ENTITIES: Record<string, string> = {
  nbsp: " ", lt: "<", gt: ">", quot: '"', "#39": "'", "#039": "'", amp: "&",
};

/**
 * 예전 글(HTML)을 화면에 그대로 넣으면 위험하므로 줄바꿈만 살린 일반 텍스트로 바꿉니다.
 * 결과는 반드시 React 텍스트로 출력하세요.
 */
export function toPlainText(content: string, format: "text" | "html"): string {
  if (format === "text") return content.replaceAll("\r\n", "\n");
  return content
    .replace(/\s*\r?\n\s*/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#?\w+);/g, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match)
    .replaceAll("\u200b", "")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
