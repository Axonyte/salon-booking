"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { PhotoIcon } from "@/icons";

export default function AddService() {
    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Add New Service" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Basic Info */}
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="Service Information">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <Label>Service Name</Label>
                                <Input type="text" placeholder="e.g. Master Beard Grooming" />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Description</Label>
                                <textarea
                                    rows={4}
                                    placeholder="Describe the service in detail..."
                                    className="w-full p-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                ></textarea>
                            </div>
                            <div>
                                <Label>Category</Label>
                                <select className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400">
                                    <option>Haircuts</option>
                                    <option>Beard & Shaving</option>
                                    <option>Treatments</option>
                                    <option>Combo Deals</option>
                                </select>
                            </div>
                            <div>
                                <Label>Rank / Order</Label>
                                <Input type="number" placeholder="1" />
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Pricing & Timing">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Price ($)</Label>
                                <Input type="text" placeholder="30.00" />
                            </div>
                            <div>
                                <Label>Duration</Label>
                                <select className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400">
                                    <option>15 min</option>
                                    <option>30 min</option>
                                    <option>45 min</option>
                                    <option>60 min</option>
                                    <option>90 min</option>
                                </select>
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                {/* Media */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Media & Visibility">
                        <div className="space-y-6">
                            <div>
                                <Label>Display Image</Label>
                                <div className="mt-2 flex justify-center rounded-xl border-2 border-dashed border-gray-200 px-6 py-10 dark:border-gray-800">
                                    <div className="text-center">
                                        <PhotoIcon className="mx-auto h-12 w-12 text-gray-300" />
                                        <div className="mt-4 flex text-sm leading-6 text-gray-600 dark:text-gray-400">
                                            <label className="relative cursor-pointer rounded-md font-semibold text-brand-500 hover:text-brand-600">
                                                <span>Upload a file</span>
                                                <input type="file" className="sr-only" />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl dark:bg-white/5 border border-gray-100 dark:border-gray-800">
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">Active Service</p>
                                    <p className="text-xs text-gray-500">Enable for customer booking</p>
                                </div>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" defaultChecked />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end gap-3">
                <Link
                    href="/services"
                    className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 font-medium"
                >
                    Cancel
                </Link>
                <button className="px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors font-medium">
                    Create Service
                </button>
            </div>
        </div>
    );
}
