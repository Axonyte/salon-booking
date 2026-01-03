"use client";
import React, { useState } from "react";
import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import { User, Mail, Lock, Camera, Eye, EyeOff, KeyRound } from "lucide-react";
import { useProfile, useUpdateProfile, useChangePassword, useUpdateAvatar } from "@/hooks/useProfile";
import { galleryService } from "@/services/gallery.service";

export default function UserProfileCard() {
    const { isOpen, openModal, closeModal } = useModal();
    const { isOpen: isPasswordModalOpen, openModal: openPasswordModal, closeModal: closePasswordModal } = useModal();

    // React Query hooks
    const { data: user, isLoading } = useProfile();
    const updateProfileMutation = useUpdateProfile();
    const changePasswordMutation = useChangePassword();
    const updateAvatarMutation = useUpdateAvatar();

    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Fetch signed URL for avatar if exists
    React.useEffect(() => {
        if (user?.avatar) {
            galleryService.getStorageSignedUrl(user.avatar).then(url => setAvatarUrl(url));
        } else {
            setAvatarUrl(null);
        }
    }, [user?.avatar]);

    const handleCameraClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            await updateAvatarMutation.mutateAsync(file);
        }
    };

    // Profile edit form
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
    });

    // Password change state
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    // Update form data when user data loads
    React.useEffect(() => {
        if (user) {
            setFormData({
                fullName: user.name,
                email: user.email,
            });
        }
    }, [user]);

    const handleSave = async () => {
        await updateProfileMutation.mutateAsync({
            name: formData.fullName,
            email: formData.email,
        });
        closeModal();
    };

    const handlePasswordChange = async () => {
        // Validation
        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            return;
        }

        if (passwordData.newPassword.length < 6) {
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return;
        }

        await changePasswordMutation.mutateAsync({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
        });

        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        closePasswordModal();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center p-12 text-gray-400">
                <p>Failed to load profile</p>
            </div>
        );
    }

    return (
        <>
            <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    {/* Profile Info */}
                    <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
                        {/* Avatar */}
                        <div className="relative">
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <div className="h-24 w-24 rounded-2xl bg-brand-500 overflow-hidden flex items-center justify-center shadow-lg shadow-brand-500/30">
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                                ) : (
                                    <span className="text-white text-3xl font-black">
                                        {user.name.charAt(0).toUpperCase()}
                                    </span>
                                )}
                                {updateAvatarMutation.isPending && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                        <div className="h-6 w-6 border-2 border-white border-b-transparent rounded-full animate-spin" />
                                    </div>
                                )}
                            </div>
                            <div
                                onClick={handleCameraClick}
                                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 cursor-pointer hover:text-brand-500 transition-colors shadow-sm"
                            >
                                <Camera size={14} />
                            </div>
                        </div>

                        {/* Details */}
                        <div className="text-center lg:text-left">
                            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                                {user.name}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                                {user.email}
                            </p>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-500 dark:bg-brand-500/10">
                                {user.role === "SUPER_ADMIN" ? "Super Admin" : "Branch Admin"}
                            </span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={openModal}
                            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                        >
                            <svg
                                className="fill-current"
                                width="16"
                                height="16"
                                viewBox="0 0 18 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                                    fill=""
                                />
                            </svg>
                            Edit Profile
                        </button>
                        <button
                            onClick={openPasswordModal}
                            className="flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-100 dark:border-orange-800 dark:bg-orange-500/10 dark:text-orange-400 dark:hover:bg-orange-500/20 transition-colors"
                        >
                            <KeyRound size={16} />
                            Change Password
                        </button>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-400 dark:bg-gray-800">
                            <User size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 mb-1">Full Name</p>
                            <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-400 dark:bg-gray-800">
                            <Mail size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 mb-1">Email Address</p>
                            <p className="font-medium text-gray-900 dark:text-white">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-400 dark:bg-gray-800">
                            <Lock size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 mb-1">Password</p>
                            <p className="font-medium text-gray-900 dark:text-white">••••••••</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Permissions Section */}
            {user.permissions && Object.keys(user.permissions).length > 0 && (
                <div className="mt-6 p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Permissions</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(user.permissions).map(([resource, actions]: [string, any]) => (
                            <div key={resource} className="p-3 bg-gray-50 rounded-xl dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                                <p className="font-semibold text-gray-800 dark:text-gray-200 capitalize mb-2">
                                    {resource.replace('-', ' ')}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {Array.isArray(actions) && actions.map((action: string) => (
                                        <span key={action} className="px-2 py-1 text-xs font-medium rounded-md bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 uppercase">
                                            {action}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Edit Profile Modal */}
            <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[500px] m-4">
                <div className="p-6">
                    <h4 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                        Edit Profile
                    </h4>
                    <p className="mb-6 text-sm text-gray-500">
                        Update your account information.
                    </p>

                    <div className="space-y-5">
                        <div>
                            <Label>Full Name</Label>
                            <Input
                                type="text"
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            />
                        </div>

                        <div>
                            <Label>Email Address</Label>
                            <Input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-8">
                        <Button variant="outline" className="w-full" onClick={closeModal} disabled={updateProfileMutation.isPending}>
                            Cancel
                        </Button>
                        <Button className="w-full" onClick={handleSave} disabled={updateProfileMutation.isPending}>
                            {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Change Password Modal */}
            <Modal isOpen={isPasswordModalOpen} onClose={closePasswordModal} className="max-w-[500px] m-4">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-12 w-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center dark:bg-orange-500/10">
                            <KeyRound size={20} />
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                            Change Password
                        </h4>
                    </div>
                    <p className="mb-6 text-sm text-gray-500">
                        Enter your current password and choose a new one.
                    </p>

                    <div className="space-y-5">
                        <div>
                            <Label>Current Password</Label>
                            <div className="relative">
                                <Input
                                    type={showPasswords.current ? "text" : "password"}
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    placeholder="Enter current password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label>New Password</Label>
                            <div className="relative">
                                <Input
                                    type={showPasswords.new ? "text" : "password"}
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    placeholder="Enter new password (min 6 characters)"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label>Confirm New Password</Label>
                            <div className="relative">
                                <Input
                                    type={showPasswords.confirm ? "text" : "password"}
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    placeholder="Re-enter new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-8">
                        <Button variant="outline" className="w-full" onClick={closePasswordModal} disabled={changePasswordMutation.isPending}>
                            Cancel
                        </Button>
                        <Button className="w-full !bg-orange-500 hover:!bg-orange-600" onClick={handlePasswordChange} disabled={changePasswordMutation.isPending}>
                            {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
