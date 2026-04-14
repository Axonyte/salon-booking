"use client";
import Link from "next/link";
import React from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { translateLiteral } from "@/i18n/utils";

export type BreadcrumbSegment = { label: string; href?: string };

export interface PageBreadcrumbProps {
  pageTitle: string;
  /** Short line under the title (italic, muted). */
  subtitle?: React.ReactNode;
  /** Segments between “Home” and the current page (each may link). */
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
  const { language } = useI18n();
  const resolvedTitle = translateLiteral(pageTitle, language);
  const resolvedSubtitle =
    typeof subtitle === "string" ? translateLiteral(subtitle, language) : subtitle;

  return (
    <header className={`mb-8 ${className}`.trim()}>
      {/* Keep title and breadcrumbs left-aligned across breakpoints. */}
      <div className="flex flex-col gap-4">
        <div className="flex w-full min-w-0 shrink-0 flex-col gap-3 items-start">
          <nav aria-label="Breadcrumb" className="w-full">
            <ol className="flex flex-wrap items-center justify-start text-sm">
              <li className="inline-flex items-center">
                <Link
                  className="text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  href="/"
                >
                  {translateLiteral("Home", language)}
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
                      {translateLiteral(item.label, language)}
                    </Link>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      {translateLiteral(item.label, language)}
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
                  {resolvedTitle}
                </span>
              </li>
            </ol>
          </nav>
        </div>

        <div className="min-w-0 w-full">
          <div className="flex w-full items-start justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {resolvedTitle}
            </h1>
            {actions ? (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                {actions}
              </div>
            ) : null}
          </div>
          {subtitle ? (
            <div className="mt-1.5 text-sm italic text-slate-500 dark:text-slate-400">
              {resolvedSubtitle}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default PageBreadcrumb;
