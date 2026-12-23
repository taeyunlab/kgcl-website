import { Fragment } from "react";
import Link from "next/link";
import Pagination from "@/components/common/Pagination";
import { getInquiryPage } from "@/data/inquiries";
import { id as toId } from "@/lib/request";

export default async function InquiryList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const page = toId((await searchParams).page) || 1;
  const { items, total, pages } = await getInquiryPage(page);

  return (
    <>
      <div className="rd-board-toolbar">
        <div className="rd-board-count">
          총 <strong>{total}</strong>건의 문의가 있습니다.
        </div>
        <Link href="/community/inquiry/write" className="rd-btn-navy">
          문의 작성
        </Link>
      </div>
      <div className="rd-board-table-wrap">
        <table className="rd-board-table">
          <thead>
            <tr>
              <th>제목</th>
              <th style={{ width: "100px" }}>상태</th>
              <th className="rd-col-hide-sm" style={{ width: "140px" }}>
                작성자
              </th>
              <th className="rd-col-hide-sm" style={{ width: "130px" }}>
                등록일
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="rd-board-empty">
                  등록된 문의가 없습니다.
                </td>
              </tr>
            )}
            {items.map((item) => (
              <Fragment key={item.id}>
                <tr>
                  <td className="rd-col-title">
                    <Link href={`/community/inquiry/${item.id}`} className="rd-board-link">
                      <span>
                        {item.is_secret && "🔒 "}
                        {item.title}
                      </span>
                    </Link>
                  </td>
                  <td>{item.replies.length > 0 ? "답변완료" : "답변대기"}</td>
                  <td className="rd-col-hide-sm">{item.author_name}</td>
                  <td className="rd-col-hide-sm">{item.date.replaceAll("-", ". ")}</td>
                </tr>
                {item.replies.map((reply) => (
                  <tr key={reply.id} className="rd-reply-row">
                    <td className="rd-col-title">
                      <Link
                        href={`/community/inquiry/${item.id}#post-${reply.id}`}
                        className="rd-board-link"
                      >
                        <span className="rd-reply-mark" aria-hidden="true">↳</span>
                        <span>
                          {reply.is_secret && "🔒 "}
                          {reply.title}
                        </span>
                      </Link>
                    </td>
                    <td>답변</td>
                    <td className="rd-col-hide-sm">{reply.author_name}</td>
                    <td className="rd-col-hide-sm">{reply.date.replaceAll("-", ". ")}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} path="/community/inquiry" />
    </>
  );
}
