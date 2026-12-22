export interface HistoryEntry {
  month: string;
  title: string;
  details?: string[];
}

export interface HistoryYearGroup {
  year: string;
  entries: HistoryEntry[];
}

export const COMPANY_HISTORY: HistoryYearGroup[] = [
  {
    year: "2010",
    entries: [
      { month: "02", title: "화물자동차 운송사업 허가 (차고지 경기포천)" },
      { month: "01", title: "대한토양환경 연구소 토양오염도 검사필" },
    ],
  },
  {
    year: "2009",
    entries: [
      { month: "01", title: "화성시와 업무 협의 업체 선정" },
    ],
  },
  {
    year: "2008",
    entries: [
      { month: "05", title: "유독물 제조소 완공" },
      { month: "04", title: "유독물 영업허가 획득" },
      { month: "03", title: "유독물 판매업 허가 획득" },
      { month: "02", title: "취급제한금지물질 보관/저장업, 판매 취득" },
      { month: "01", title: "취급제한 금지물질 영업허가 획득" },
    ],
  },
  {
    year: "2007",
    entries: [
      {
        month: "02",
        title: "(주)우진통상 인수",
        details: [
          "- 유독물, 위험물 제조소등 허가 취득",
          "- 유독물, 위험물, 판매, 보관 저장업 허가 취득",
          "- 유독물, 위험물 일반 취급소 2개동 허가",
        ],
      },
      { month: "01", title: "(주)동명약품 인수 합병" },
    ],
  },
  {
    year: "1996",
    entries: [
      {
        month: "01",
        title: "(주)경인통운 법인전환",
        details: [
          "[차량보유현황]",
          "1톤: 45대, 1.4톤: 15대, 2.5톤: 35대,",
          "5톤: 30대, 5톤장축: 19대, 11톤: 25대,",
          "25톤: 30대, 로보이특장",
        ],
      },
    ],
  },
  {
    year: "1992",
    entries: [
      { month: "02", title: "전국 화물운송 물류시스템 전문" },
      { month: "01", title: "경기통운 회사 설립" },
    ],
  },
];

