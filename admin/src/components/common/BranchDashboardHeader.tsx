"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";

export function BranchDashboardHeader({ branchId }: { branchId: string }) {
  const { data: branch } = useBranch(branchId);
  const branchName = branch?.name ?? "Branch";

  return (
    <PageBreadcrumb
      pageTitle="Dashboard"
      subtitle="Overview and metrics for this branch."
      items={[{ label: branchName }]}
    />
  );
}
