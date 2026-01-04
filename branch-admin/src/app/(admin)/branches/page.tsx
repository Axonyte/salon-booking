"use client";
import React from "react";
import { redirect } from "next/navigation";

// Branch admins can only manage their own branch
// Redirect to branch info page
export default function BranchesPage() {
    redirect("/branch/info");
}
