import type { ReactNode } from "react";
import Link from "next/link";
import { MAIN_NAVIGATION } from "@/data/navigation";

interface SubPageLayoutProps {
  pageTitle: string;
  activeGroupId: string;
  activeHref: string;
  children: ReactNode;
}

export default function SubPageLayout({
  pageTitle,
  activeGroupId,
  activeHref,
  children,
}: SubPageLayoutProps) {
  const normalizedGroupId =
    activeGroupId === "transport" ? "facility" : activeGroupId;
  const activeGroup = MAIN_NAVIGATION.find((g) => g.id === normalizedGroupId);

  return (
    <div>
      <section className="rd-sub-hero">
        <div className="kgcl-container">
          <div className="rd-breadcrumb">
            <Link href="/">HOME</Link>
            <span>›</span>
            {activeGroup && (
              <>
                <span>{activeGroup.label}</span>
                <span>›</span>
              </>
            )}
            <strong>{pageTitle}</strong>
          </div>
          <h1>{pageTitle}</h1>
        </div>
      </section>

      {activeGroup && activeGroup.children.length > 0 && (
        <div className="rd-sub-tabs-bar">
          <div className="kgcl-container">
            <div className="rd-sub-tabs">
              {activeGroup.children.map((sub) => (
                <Link
                  key={sub.href}
                  href={sub.href}
                  className={`rd-sub-tab${sub.href === activeHref ? " active" : ""}`}
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="kgcl-container rd-sub-main">{children}</div>
    </div>
  );
}
