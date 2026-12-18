import type { Metadata } from "next";
import SubPageLayout from "@/components/layout/SubPageLayout";
import { COMPANY_HISTORY } from "@/data/history";

export const metadata: Metadata = {
  title: "연혁",
};

export default function HistoryPage() {
  return (
    <SubPageLayout
      pageTitle="연혁"
      activeGroupId="company"
      activeHref="/company/history"
    >
      <div className="rd-history-wrap">
        {COMPANY_HISTORY.map((group) => (
          <div key={group.year} className="rd-history-year-row">
            <div className="rd-history-year">
              <span className="rd-history-dot" aria-hidden="true" />
              <span>{group.year}</span>
            </div>

            <div className="rd-history-entries">
              {group.entries.map((entry, idx) => (
                <div
                  key={`${group.year}-${entry.month}-${idx}`}
                  className="rd-history-entry"
                >
                  <span className="rd-history-month">{entry.month}</span>
                  <div className="rd-history-content">
                    <div className="rd-history-title">{entry.title}</div>
                    {entry.details && (
                      <div className="rd-history-details">
                        {entry.details.map((line, lineIdx) => (
                          <div key={lineIdx}>{line}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </SubPageLayout>
  );
}
