export const HOME_SERVICES = [
  { title: "유해화학용제 운송", desc: "드럼과 용기에 담긴 유해화학용제를 운송합니다." },
  { title: "탱크로리 운송", desc: "액상 화학물질을 탱크로리로 대량 운송합니다." },
  { title: "일반화물 운송주선", desc: "안산사무소에서 일반화물 배차와 운송주선을 담당합니다." },
  { title: "보관·출하관리", desc: "입고된 화물의 보관과 출고 일정을 관리합니다." },
] as const;

/** 탱크로리에 표시된 유엔번호 */
export const HOME_MATERIALS = [
  { un: "1193", name: "메틸에틸케톤(MEK)" },
  { un: "1173", name: "에틸아세테이트(EA)" },
  { un: "1294", name: "톨루엔" },
  { un: "3295", name: "액체 탄화수소" },
] as const;

export const HOME_SAFETY = [
  { title: "화기엄금 구역", desc: "저장소 전면에 위험물 표지와 화기엄금 표지를 게시합니다." },
  { title: "물질별 정보 게시", desc: "보관 물질의 유엔번호와 그림문자를 현장에서 확인할 수 있습니다." },
  { title: "상하차 안전수칙", desc: "탱크로리와 유해화학물질 취급 수칙을 작업장에 비치합니다." },
] as const;

export const ORGANIZATION = [
  { name: "경영지원", teams: ["경영기획팀", "관리부", "경리부", "홍보마케팅부"] },
  { name: "영업·운송주선", teams: ["영업부", "일반화물운송팀 (안산사무소)"] },
  { name: "유해화학 운송", teams: ["유해화학용제운송팀", "유해화학탱크로리팀", "유해화학출하관리팀"] },
] as const;
