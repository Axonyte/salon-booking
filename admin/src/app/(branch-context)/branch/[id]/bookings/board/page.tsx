"use client";
import React from "react";
import { useParams } from "next/navigation";
import BookingBoard from "@/components/bookings/BookingBoard";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";

export default function BookingBoardPage() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const [selectedDate, setSelectedDate] = React.useState(() => new Date().toISOString().split("T")[0]);

    return (
        <div className="space-y-6 overflow-x-hidden">
            <PageBreadcrumb
                pageTitle="Booking Board"
                subtitle="Manage and reassign daily appointments across barbers"
                items={[branchHomeSegment(branchId, branchName)]}
            />

            {/* Board */}
            <BookingBoard selectedDate={selectedDate} onDateChange={setSelectedDate} branchId={branchId} />
        </div>
    );
}
