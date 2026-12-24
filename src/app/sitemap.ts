import type { MetadataRoute } from "next";
import { MAIN_NAVIGATION } from "@/data/navigation";
import { getNotices } from "@/data/notices";
import { SITE_URL } from "@/data/site";

/** 메뉴의 페이지와 공지 글. 고객 문의 글, 로그인, 관리자 페이지는 넣지 않습니다. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = MAIN_NAVIGATION.flatMap((menu) => menu.children.map((child) => child.href));
  const notices = await getNotices();
  return [
    { url: `${SITE_URL}/` },
    ...pages.map((href) => ({ url: `${SITE_URL}${href}` })),
    ...notices.map((notice) => ({
      url: `${SITE_URL}/community/notice/${notice.id}`,
      lastModified: notice.date,
    })),
  ];
}
