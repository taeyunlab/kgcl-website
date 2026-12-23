import Link from "next/link";

interface PaginationProps {
  page: number;
  pages: number;
  /** 페이지 번호를 뺀 주소. 예: "/community/inquiry" */
  path: string;
  params?: Record<string, string>;
}

export default function Pagination({ page, pages, path, params = {} }: PaginationProps) {
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  const href = (n: number) => `${path}?${new URLSearchParams({ ...params, page: String(n) })}`;

  return (
    <nav className="rd-pagination" aria-label="페이지 이동">
      {page > 1 && <Link href={href(page - 1)}>이전</Link>}
      {numbers.map((n) => (
        <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined}>
          {n}
        </Link>
      ))}
      {page < pages && <Link href={href(page + 1)}>다음</Link>}
    </nav>
  );
}
