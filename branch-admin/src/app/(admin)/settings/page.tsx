"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { UserIcon, LockIcon, BellIcon, PhotoIcon } from "@/icons";
import { useUserProfile, useUpdateProfile, useChangePassword, useUploadAvatar } from "@/hooks/api/useUserQueries";
import UserAvatar from "@/components/common/UserAvatar";

export default function Settings() {
    const [activeTab, setActiveTab] = useState("personal");
    const { data: profile, isLoading } = useUserProfile();
    const { mutate: updateProfile, isPending: isUpdatingProfile } = useUpdateProfile();
    const { mutate: uploadAvatar, isPending: isUploadingAvatar } = useUploadAvatar();
    const { mutate: changePassword, isPending: isChangingPassword } = useChangePassword();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
    });
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name || "",
                email: profile.email || "",
            });
        }
    }, [profile]);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            // Upload immediately
            uploadAvatar(file);
        }
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateProfile({ name: formData.name });
    };

    const tabs = [
        { id: "personal", name: "Personal Info", icon: <UserIcon className="w-4 h-4" /> },
        { id: "security", name: "Security", icon: <LockIcon className="w-4 h-4" /> },
        { id: "notifications", name: "Notifications", icon: <BellIcon className="w-4 h-4" /> },
    ];

    if (isLoading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-10 w-48 bg-gray-200 rounded dark:bg-gray-700"></div>
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="lg:w-64 space-y-2">
                        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-xl dark:bg-white/5"></div>)}
                    </div>
                    <div className="flex-1 h-[400px] bg-white border border-gray-200 rounded-2xl dark:bg-white/5 dark:border-gray-800"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Settings" />

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:w-64 space-y-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${activeTab === tab.id
                                ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5"
                                }`}
                        >
                            {tab.icon}
                            {tab.name}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {activeTab === "personal" && (
                        <ComponentCard title="Personal Information">
                            <form onSubmit={handleProfileSubmit} className="space-y-6">
                                <div className="flex items-center gap-6">
                                    <div className="relative flex-shrink-0">
                                        {photoPreview ? (
                                            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-sm dark:border-gray-800">
                                                <Image
                                                    src={photoPreview}
                                                    alt="Profile"
                                                    fill
                                                    className="object-cover object-center"
                                                />
                                            </div>
                                        ) : (
                                            <UserAvatar
                                                name={profile?.name}
                                                avatarKey={profile?.avatar}
                                                size={80}
                                                className="border-2 border-white shadow-sm dark:border-gray-800"
                                            />
                                        )}
                                        <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                                            {isUploadingAvatar ? (
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <PhotoIcon className="w-5 h-5 text-white" />
                                            )}
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handlePhotoChange}
                                                disabled={isUploadingAvatar}
                                            />
                                        </label>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-800 dark:text-white">Profile Photo</h3>
                                        <p className="text-xs text-gray-500 mt-1">PNG, JPG or GIF. Max 2MB.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Full Name</Label>
                                        <Input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label>Email Address</Label>
                                        <Input
                                            type="email"
                                            value={formData.email}
                                            disabled
                                        />
                                    </div>
                                    <div>
                                        <Label>Role</Label>
                                        <Input type="text" value={profile?.role} disabled />
                                    </div>
                                </div>

                                <div className="flex justify-end border-t border-gray-100 pt-6 dark:border-gray-800">
                                    <button
                                        type="submit"
                                        disabled={isUpdatingProfile}
                                        className={`px-6 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all font-medium flex items-center gap-2 ${isUpdatingProfile ? "opacity-70 cursor-not-allowed" : ""}`}
                                    >
                                        {isUpdatingProfile ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </ComponentCard>
                    )}

                    {activeTab === "security" && (
                        <ComponentCard title="Change Password">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    changePassword({});
                                }}
                                className="space-y-6 max-w-md"
                            >
                                <div>
                                    <Label>Current Password</Label>
                                    <Input type="password" placeholder="••••••••" required />
                                </div>
                                <div>
                                    <Label>New Password</Label>
                                    <Input type="password" placeholder="••••••••" required />
                                </div>
                                <div>
                                    <Label>Confirm New Password</Label>
                                    <Input type="password" placeholder="••••••••" required />
                                </div>
                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        disabled={isChangingPassword}
                                        className={`px-6 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all font-medium flex items-center gap-2 ${isChangingPassword ? "opacity-70 cursor-not-allowed" : ""}`}
                                    >
                                        {isChangingPassword ? "Updating..." : "Update Password"}
                                    </button>
                                </div>
                            </form>
                        </ComponentCard>
                    )}

                    {activeTab === "notifications" && (
                        <ComponentCard title="Notification Preferences">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 dark:bg-white/5 dark:border-gray-800">
                                    <div>
                                        <p className="text-sm font-bold text-gray-800 dark:text-white">Email Notifications</p>
                                        <p className="text-xs text-gray-500">Receive booking updates and alerts via email</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked={profile?.notifications?.email} />
                                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500"></div>
                                    </label>
                                </div>
                            </div>
                        </ComponentCard>
                    )}
                </div>
            </div>
        </div>
    );
}
