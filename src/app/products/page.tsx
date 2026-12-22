import { Fragment } from "react";
import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import {
  INORGANIC_TABLE_2,
  KEY_PRODUCTS,
  SOLVENT_TABLE_1,
  SOLVENT_TABLE_2,
} from "@/data/products";

export const metadata: Metadata = {
  title: "제품안내",
};

export default function ProductsPage() {
  const inorganicTotalRows = INORGANIC_TABLE_2.reduce(
    (acc, row) => acc + (row.itemSecondLine ? 2 : 1),
    0
  );

  return (
    <SubPageLayout
      pageTitle="제품안내"
      activeGroupId="products"
      activeHref="/products"
    >
      <div className="sub_page sub0401">
        <div
          style={{
            background: "#f2f7fc",
            border: "1px solid #dbeafe",
            borderRadius: "12px",
            padding: "22px 24px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              fontSize: "16px",
              fontWeight: 700,
              color: "#0c2d57",
              marginBottom: "12px",
            }}
          >
            주요 취급 품목 (일반용제 · 모노머 · 무기약품)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {KEY_PRODUCTS.map((item) => (
              <span
                key={item}
                style={{
                  display: "inline-block",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  background: "#fff",
                  border: "1px solid #bfdbfe",
                  color: "#0c2d57",
                  fontSize: "13.5px",
                  fontWeight: 600,
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="table_scroll">
          <table
            className="sub_tbl02"
            width="100%"
            border={0}
            cellSpacing={0}
            cellPadding={0}
            style={{ borderCollapse: "collapse" }}
          >
            <tbody>
              <tr>
                <td className="left">구분</td>
                <td>ITEM</td>
                <td>MAKER</td>
                <td>PACKING(KG)</td>
                <td>용도</td>
              </tr>
              {SOLVENT_TABLE_1.map((row, idx) => (
                <tr key={`s1-${row.item}-${idx}`}>
                  {idx === 0 && (
                    <th rowSpan={SOLVENT_TABLE_1.length}>SOLVENT</th>
                  )}
                  <td>{row.item}</td>
                  <td>{row.maker}</td>
                  <td>{row.packing}</td>
                  <td>{row.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table_scroll">
          <table
            className="sub_tbl02"
            width="100%"
            border={0}
            cellSpacing={0}
            cellPadding={0}
            style={{ borderCollapse: "collapse" }}
          >
            <tbody>
              <tr>
                <td className="left">구분</td>
                <td>ITEM</td>
                <td>MAKER</td>
                <td>PACKING(KG)</td>
                <td>용도</td>
              </tr>
              {SOLVENT_TABLE_2.map((row, idx) => (
                <tr key={`s2-${row.item}-${idx}`}>
                  {idx === 0 && (
                    <th rowSpan={SOLVENT_TABLE_2.length}>SOLVENT</th>
                  )}
                  <td>{row.item}</td>
                  <td>{row.maker}</td>
                  <td>{row.packing}</td>
                  <td>{row.usage}</td>
                </tr>
              ))}
              {INORGANIC_TABLE_2.map((row, idx) => (
                <Fragment key={`inorg-${row.item}-${idx}`}>
                  <tr>
                    {idx === 0 && (
                      <th rowSpan={inorganicTotalRows}>무기약품</th>
                    )}
                    <td>{row.item}</td>
                    <td rowSpan={row.itemSecondLine ? 2 : undefined}>
                      {row.maker}
                    </td>
                    <td rowSpan={row.itemSecondLine ? 2 : undefined}>
                      {row.packing}
                    </td>
                    <td rowSpan={row.itemSecondLine ? 2 : undefined}>
                      {row.usage}
                    </td>
                  </tr>
                  {row.itemSecondLine && (
                    <tr>
                      <td>{row.itemSecondLine}</td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SubPageLayout>
  );
}
