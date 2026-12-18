export interface SubNavItem {
  label: string;
  href: string;
}

export interface MainNavItem {
  id: string;
  label: string;
  href: string;
  children: SubNavItem[];
}

export const MAIN_NAVIGATION: MainNavItem[] = [
  {
    id: "company",
    label: "회사소개",
    href: "/company/greeting",
    children: [
      { label: "인사말", href: "/company/greeting" },
      { label: "연혁", href: "/company/history" },
      { label: "찾아오시는길", href: "/company/location" },
    ],
  },
  {
    id: "facility",
    label: "사업소개",
    href: "/facility",
    children: [
      { label: "시설현황", href: "/facility" },
      { label: "국내화물운송", href: "/transport/domestic" },
      { label: "해상수출입", href: "/transport/marine" },
    ],
  },
  {
    id: "products",
    label: "제품안내",
    href: "/products",
    children: [{ label: "제품안내", href: "/products" }],
  },
  {
    id: "community",
    label: "고객지원",
    href: "/community/notice",
    children: [
      { label: "공지사항", href: "/community/notice" },
      { label: "온라인문의", href: "/community/inquiry" },
    ],
  },
  {
    id: "inquiry",
    label: "문의하기",
    href: "/community/inquiry",
    children: [
      { label: "온라인문의", href: "/community/inquiry" },
      { label: "찾아오시는길", href: "/company/location" },
    ],
  },
];
