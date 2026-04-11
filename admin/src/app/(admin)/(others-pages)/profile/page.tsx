import { Metadata } from "next";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import UserProfileCard from "@/components/user-profile/UserProfileCard";

export const metadata: Metadata = {
  title: "My Profile | Employee Dashboard",
  description: "Employee profile and settings",
};

export default function Profile() {
  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="My Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <UserProfileCard />
      </div>
    </div>
  );
}
