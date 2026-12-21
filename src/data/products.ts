export interface ProductRow {
  item: string;
  itemSecondLine?: string;
  maker: string;
  packing: string;
  usage: string;
}

export const KEY_PRODUCTS = [
  "에탄올 (Ethyl Alcohol)",
  "IPA",
  "톨루엔 (TOLUENE)",
  "MEK",
  "EA",
  "MIBK",
  "BA",
  "자일렌 (XYLENE)",
  "BC",
  "모노머 (MONOMER)",
] as const;

export const SOLVENT_PRODUCTS: ProductRow[] = [
  { item: "에탄올 (Ethyl Alcohol)", maker: "한국알콜", packing: "160, BULK", usage: "음료, 유기용제, 잉크, 화장품, 주정" },
  { item: "IPA", maker: "SK", packing: "160, BULK", usage: "탈수제, 용제, 인쇄잉크, 호제, 농약" },
  { item: "TOLUENE (톨루엔)", maker: "한화, 대림, SK", packing: "170, BULK", usage: "연료, 향료, 표백제, 도료용제, 감미료, 잉크제조" },
  { item: "MEK", maker: "도넨 쯔보, 마르젠", packing: "160, BULK", usage: "수지, 래커용제, 인쇄잉크, 인조피혁, 접착제" },
  { item: "EA", maker: "한국알콜, 한화", packing: "180, BULK", usage: "도료, 인쇄잉크, 피혁, 접착제, 의약품, 향료, 각종 수지용제" },
  { item: "MIBK", maker: "금호 P&B", packing: "160, BULK", usage: "래커용제, 탈유제, 제약, 전기도금, 페니실린 추출" },
  { item: "BA", maker: "SK, 수입", packing: "170, 180, BULK", usage: "항공기도료, 수지, 피혁, 에나멜, 고무, 분석용, 향료, 소화제" },
  { item: "XYLENE (자일렌)", maker: "한화, SK", packing: "170, BULK", usage: "도료, 의약품, 석유정제, 테레프탈산 제조" },
  { item: "BC", maker: "SK, 한농", packing: "180, BULK", usage: "도료, 인쇄잉크, 염료, 세제, 농약, 브레이크액" },
  { item: "ACETONE", maker: "LG", packing: "160, BULK", usage: "초산 섬유소, 질산 섬유소의 용제, 유지락카, 도료, 필름, 비타민-C 원료" },
  { item: "ANONE", maker: "SK", packing: "190, BULK", usage: "페인트, 니스, 기계류, 세정제, 염색, 안정제" },
  { item: "BDG", maker: "UCC", packing: "200", usage: "잉크, 페인트 용제, 공업용 세정" },
  { item: "CA", maker: "UCC", packing: "190, BULK", usage: "페인트용제, 신너용제" },
  { item: "C-HEXANE", maker: "SK", packing: "200, BULK", usage: "나일론 원료, 페인트·니스 이형제, 금속 세정, 염색, 안정제" },
  { item: "DEG", maker: "현대석유", packing: "225, BULK", usage: "인쇄, 잉크, 섬유용 접착제, 브레이크유 가소제, 셀로판 유연제" },
  { item: "DMF", maker: "삼성정밀", packing: "190, BULK", usage: "인공피혁, 우레탄 합성피혁, 각종 용매, 촉매가스, 흡수제" },
  { item: "EC", maker: "SK", packing: "190, BULK", usage: "각종 수지용제, 의약용 추출제, 잉크, 니스" },
  { item: "FORMALINE", maker: "한솔, 삼양화학, 대한합성", packing: "200, BULK", usage: "살충제, 살균제, 소독제, 의약품, 합성수지원료, 유기합성원료 등" },
  { item: "ISO-BUTANOL", maker: "한화", packing: "160, BULK", usage: "과실에센스, 향료, 유기합성용제, 페인트제거" },
  { item: "MC", maker: "삼성정밀, ICI", packing: "250, BULK", usage: "페인트 박리제, 잉크, 수지, 왁스, 직물, 피혁향료 추출, 소화제" },
  { item: "MEG", maker: "SK", packing: "225, BULK", usage: "부동액, 염료, 향료, 화장품, 락카, 의약품, 글리세린 대용" },
  { item: "METHANOL", maker: "SK", packing: "150, BULK", usage: "포르말린원료, 테트론, 염료, 광택제, 고무약품추출제, 세정제, 의약, 도료" },
  { item: "N-BUTANOL", maker: "LG", packing: "160, BULK", usage: "향료, 유기합성용제, 페인트제거제, 도료용제" },
  { item: "N-HEXANE", maker: "SK", packing: "135, BULK", usage: "식용유지 추출용제, 도료, 접착제" },
  { item: "PEG", maker: "호남석유", packing: "230, BULK", usage: "약품, 고무합성, 섬유, 도자기, 금속가공, 윤활제 역할" },
  { item: "PG", maker: "DOW", packing: "210, BULK", usage: "페인트, 합성수지, 가소제, 계면활성제, 식품" },
  { item: "SOLVENT 1호", maker: "SK", packing: "200, BULK", usage: "섬유, 금속 세정제, 도료용제, 신너" },
  { item: "SOLVENT 2호", maker: "SK", packing: "200, BULK", usage: "섬유, 금속 세정제, 도료용제, 신너" },
  { item: "SOLVENT 5호", maker: "SK", packing: "200, BULK", usage: "석유, 금속세정제, 표준용제" },
  { item: "MA", maker: "수입", packing: "180, BULK", usage: "도료, 비닐수지도료, 잉크제조, 기타 용제" },
  { item: "NPAC", maker: "수입", packing: "180, BULK", usage: "잉크제조, 기타 용제" },
  { item: "TCE", maker: "INEOS", packing: "280, 296, BULK", usage: "살충제, 금속세척, 탈지, 피혁, 섬유공업, 향료추출" },
  { item: "111-TCE", maker: "ASAHI", packing: "270, BULK", usage: "금속기계탈유제, 용제, 살충제, 페인트리무버" },
  { item: "TEA", maker: "UCC", packing: "220", usage: "제약용, 합성중간체, 화장품" },
  { item: "THF", maker: "KOREA PPG", packing: "180", usage: "각종 수지용제, 도면코팅, 페인트리무버" },
];

export const MONOMER_PRODUCTS: ProductRow[] = [
  { item: "2-EHA", maker: "LG", packing: "170, BULK", usage: "폴리스티렌, 에틸렌 수지, 합성고무, ABS수지, 도료" },
  { item: "AA", maker: "LG", packing: "160, BULK", usage: "잉크, 페인트, 신너" },
  { item: "BAM", maker: "LG", packing: "170, BULK", usage: "페인트, 접착제, 호부제" },
  { item: "EAM", maker: "LG", packing: "170, BULK", usage: "페인트, 접착제, 호부제" },
  { item: "MMA", maker: "M.G.C", packing: "180, BULK", usage: "건축재료, 조명기구, 광고간판, 도료" },
  { item: "SM", maker: "현대석유", packing: "180, BULK", usage: "페인트, 접착제, 호부제" },
  { item: "VAM", maker: "MPI", packing: "190, BULK", usage: "정착제, ACETIC ACID" },
];

export const INORGANIC_PRODUCTS: ProductRow[] = [
  { item: "Hydrogen Peroxide", maker: "동양제철화학", packing: "25", usage: "산화제, 발포제, 표백제" },
  { item: "Sodium Percarbonate", maker: "동양제철화학", packing: "25", usage: "표백제, 세제첨가제" },
  { item: "Silica Gel", maker: "동양제철화학", packing: "227", usage: "각종 유리 및 공기건조제, 도료(BTX)의 탈수, 방수제 등" },
  { item: "Sodium Chlorite", maker: "동양제철화학", packing: "25", usage: "섬유표백, Pulp, 화지, 유지, 발염제, 수돗물 살균, 스텐염색 산화제" },
  { item: "Sodium Bicarbonate", maker: "동양제철화학", packing: "25", usage: "베이킹파우더, 사료용완충제, 피혁중화제, 소화제, 세척제, 지질안정제" },
  { item: "Sodium Pyrophosphate", maker: "동양제철화학", packing: "25", usage: "전기도료, 도금오점제거" },
  { item: "Sodium Hydroxide", maker: "영진, 동해", packing: "25", usage: "합성섬유, 향료, 농약, 비누, Pulp제조, 염료제조, 연화제, 표백염색, 폐수처리" },
  { item: "Potassium Hydroxide", maker: "유니드", packing: "25", usage: "분석시약, 알칼리축전지, 연성비누, 제약, 표백제, 염료, 성냥공업, 인쇄재료" },
  { item: "Calcium Chloride", maker: "동양제철화학", packing: "25", usage: "융설, 제빙, 냉동, 방진, 노반안정, 콘크리트혼화제, 건조, 흡습 등" },
  { item: "Copper Sulfate", maker: "국내", packing: "25", usage: "방재용 농약, 전지용, 의약, 도금용, 염료용 분석 시약" },
  { item: "Sodium Meta Silicate", maker: "국내/수입", packing: "25", usage: "금속세제, 섬유, 정련제, 탈지제, 세제" },
  { item: "Potassium Pyrophosphate", maker: "영진", packing: "25", usage: "각종 클리너, 첨가제, 제지" },
  { item: "Sodium Sulfate", maker: "동양제철화학", packing: "25", usage: "바니시·유류 건조제, Pulp, 합성세제, 섬유" },
];
