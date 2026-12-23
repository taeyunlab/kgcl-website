import Link from "next/link";
import InquiryTable from "@/components/admin/InquiryTable";
import Pagination from "@/components/common/Pagination";
import { getAdminInquiries, type InquiryFilter } from "@/data/admin";
import { id as toId, text } from "@/lib/request";

const FILTERS: { value: InquiryFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "waiting", label: "답변대기" },
  { value: "answered", label: "답변완료" },
];

export default async function AdminInquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const params = await searchParams;
  const filter = FILTERS.find((item) => item.value === params.filter)?.value ?? "all";
  const q = text(params.q, 100);
  const page = toId(params.page) || 1;
  const { items, total, pages } = await getAdminInquiries(filter, q, page);

  return (
    <>
      <h1>문의 관리</h1>
      <div className="ad-toolbar">
        <div className="ad-filters">
          {FILTERS.map((item) => (
            <Link
              key={item.value}
              href={`/admin/inquiries?${new URLSearchParams({ filter: item.value, q })}`}
              aria-current={item.value === filter ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <span>{total}건</span>
        </div>
        <form className="ad-search">
          <input type="hidden" name="filter" value={filter} />
          <input type="search" name="q" defaultValue={q} placeholder="제목, 내용, 작성자, 연락처" aria-label="문의 검색" />
          <button type="submit" className="ad-btn">검색</button>
        </form>
      </div>
      <InquiryTable key={`${filter}|${q}|${page}`} items={items} />
      <Pagination page={page} pages={pages} path="/admin/inquiries" params={{ filter, q }} />
    </>
  );
}
