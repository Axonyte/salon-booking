import React, { use } from "react";
import { SalonMetrics } from "@/components/dashboard/SalonMetrics";
import { UpcomingBookings } from "@/components/dashboard/UpcomingBookings";
import { SalonCharts } from "@/components/dashboard/SalonCharts";
import { BranchDashboardHeader } from "@/components/common/BranchDashboardHeader";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SalonDashboard({ params }: PageProps) {
  const { id } = use(params);

  // Guard against undefined branchId
  if (!id || id === "undefined") {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading branch data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BranchDashboardHeader branchId={id} />

      {/* Metrics Row */}
      <SalonMetrics branchId={id} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Upcoming Bookings - Large Table */}
        <div className="col-span-12">
          <UpcomingBookings branchId={id} />
        </div>

        {/* Charts Section */}
        <div className="col-span-12">
          <SalonCharts branchId={id} />
        </div>
      </div>
    </div>
  );
}
