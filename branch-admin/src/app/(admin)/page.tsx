import type { Metadata } from "next";
import React from "react";
import { SalonMetrics } from "@/components/dashboard/SalonMetrics";
import { UpcomingBookings } from "@/components/dashboard/UpcomingBookings";
import { SalonCharts } from "@/components/dashboard/SalonCharts";

export const metadata: Metadata = {
  title: "Branch Admin Dashboard | Salon Booking",
  description: "Salon Branch Administration Panel",
};

export default function SalonDashboard() {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <SalonMetrics />

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Upcoming Bookings - Large Table */}
        <div className="col-span-12">
          <UpcomingBookings />
        </div>

        {/* Charts Section */}
        <div className="col-span-12">
          <SalonCharts />
        </div>
      </div>
    </div>
  );
}
