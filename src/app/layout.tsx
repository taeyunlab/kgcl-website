import type { Metadata, Viewport } from "next";
import SiteShell from "@/components/layout/SiteShell";
import VisitTracker from "@/components/layout/VisitTracker";
import { SITE_DESCRIPTION, SITE_URL } from "@/data/site";
import "@/styles/redesign.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "(주)경기화학물류 | KGCL",
    template: "%s | (주)경기화학물류",
  },
  description: SITE_DESCRIPTION,
  keywords: "경기도 화성,잉크,페인트,섬유,금속가공제",
  robots: "index,follow",
  openGraph: {
    type: "website",
    title: "(주)경기화학물류 | KGCL",
    description: SITE_DESCRIPTION,
  },
  other: {
    "naver-site-verification": "24055df8e5d0ccced132b4a8b21a6e62f503bf2c",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css?family=Noto+Sans+KR:300,400,500,600,700,800|Noto+Sans:400,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
        <VisitTracker />
      </body>
    </html>
  );
}
