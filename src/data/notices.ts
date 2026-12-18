export interface NoticeItem {
  id: number;
  category: string;
  title: string;
  author: string;
  date: string;
  content: string[];
}

export const NOTICES: NoticeItem[] = [
  {
    id: 2,
    category: "공지",
    title: "안녕하십니까 경기화학입니다.",
    author: "관리자",
    date: "2020-12-03",
    content: [
      "안녕하십니까. (주)경기화학물류를 방문해 주신 고객 여러분께 진심으로 감사드립니다.",
      "당사는 경기도 화성시 비봉면에 위치하여 석유화학제품(일반용제류, 모노머, 무기약품)의 판매·유통·수출입 및 안전한 화물운송 서비스를 제공하고 있습니다.",
      "제품 견적 및 운송 관련 문의사항은 온라인문의 페이지 또는 대표전화(031-355-9826)로 연락해 주시면 신속하고 정확하게 안내해 드리겠습니다.",
      "감사합니다.",
    ],
  },
  {
    id: 1,
    category: "공지",
    title: "[경기화학물류 홈페이지가 리뉴얼 되었습니다.]",
    author: "관리자",
    date: "2020-11-26",
    content: [
      "(주)경기화학물류 공식 홈페이지가 새롭게 단장되었습니다.",
      "회사소개, 위험물 저장 및 처리 시설현황, 국내화물운송 및 해상수출입 안내, 취급 제품안내 등 주요 정보를 PC와 모바일 환경에서 보다 편리하게 확인하실 수 있습니다.",
      "앞으로도 고객 여러분께 더욱 신뢰받는 파트너가 되도록 최선을 다하겠습니다.",
    ],
  },
];

export function getNoticeById(id: number): NoticeItem | undefined {
  return NOTICES.find((item) => item.id === id);
}

