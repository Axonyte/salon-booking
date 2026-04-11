import Link from "next/link";
import React from "react";

export type BreadcrumbSegment = { label: string; href?: string };

export interface PageBreadcrumbProps {
  pageTitle: string;
  /** Short line under the title (italic, muted). */
  subtitle?: React.ReactNode;
  /** Segments between “Global Home” and the current page (each may link). */
  items?: BreadcrumbSegment[];
  /** Right-aligned under or beside breadcrumbs: primary buttons, links, etc. */
  actions?: React.ReactNode;
  className?: string;
}

function Separator() {
  return (
    <span
      className="mx-1 text-slate-400 dark:text-slate-500 select-none"
      aria-hidden
    >
      /
    </span>
  );
}

/** Branch dashboard home for a given branch id. */
export function branchHomeSegment(
  branchId: string,
  branchName: string
): BreadcrumbSegment {
  return { label: branchName, href: `/branch/${branchId}` };
}

const PageBreadcrumb: React.FC<PageBreadcrumbProps> = ({
  pageTitle,
  subtitle,
  items = [],
  actions,
  className = "",
}) => {
  return (
    <header className={`mb-8 ${className}`.trim()}>
      {/* Below xl: stack so the title never shares a row with crumbs (avoids broken wraps in narrow columns). xl+: title left, crumbs right. */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between xl:gap-8">
        <div className="min-w-0 w-full xl:flex-1 xl:pr-4">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {pageTitle}
          </h1>
          {subtitle ? (
            <div className="mt-1.5 text-sm italic text-slate-500 dark:text-slate-400">
              {subtitle}
            </div>
          ) : null}
        </div>

        <div className="flex w-full min-w-0 shrink-0 flex-col gap-3 xl:max-w-[min(100%,40rem)] xl:items-end">
          <nav aria-label="Breadcrumb" className="w-full xl:w-auto">
            <ol className="flex flex-wrap items-center justify-start text-sm xl:justify-end">
              <li className="inline-flex items-center">
                <Link
                  className="text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  href="/"
                >
                  Global Home
                </Link>
              </li>
              {items.map((item, index) => (
                <li
                  key={`${item.label}-${item.href ?? index}`}
                  className="inline-flex items-center"
                >
                  <Separator />
                  {item.href ? (
                    <Link
                      className="text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
              <li className="inline-flex items-center min-w-0">
                <Separator />
                <span
                  className="truncate font-medium text-slate-900 dark:text-white"
                  aria-current="page"
                >
                  {pageTitle}
                </span>
              </li>
            </ol>
          </nav>
          {actions ? (
            <div className="flex flex-wrap items-center justify-start gap-2 xl:justify-end">
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default PageBreadcrumb;
