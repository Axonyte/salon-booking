"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { useI18n } from "@/i18n/I18nProvider";

export function BranchDashboardHeader({ branchId }: { branchId: string }) {
  const { data: branch } = useBranch(branchId);
  const { t } = useI18n();
  const branchName = branch?.name ?? t("dashboard.branchFallback");

  return (
    <PageBreadcrumb
      pageTitle={t("common.dashboard")}
      subtitle={t("dashboard.branchSubtitle")}
      items={[{ label: branchName }]}
    />
  );
}
