"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { UserCircle, Search, ArrowRight, Mail, Phone, ShieldCheck, ShieldAlert, Eye } from "lucide-react";
import { useCustomers } from "@/hooks/useCustomers";

export default function CustomersPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const { data: customers = [], isLoading } = useCustomers();

    const filteredCustomers = customers.filter(
        (customer) =>
            customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 md:p-6 2xl:p-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
                <div>
                    <PageBreadcrumb pageTitle="Customers" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 -mt-4 font-medium italic">
                        Manage your salon's client base and view their activity.
                    </p>
                </div>
                <div className="relative w-full sm:w-64">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Search size={18} />
                    </span>
                    <Input
                        type="text"
                        placeholder="Search customers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            ) : filteredCustomers.length === 0 ? (
                <div className="text-center py-32 bg-white/50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-xl shadow-gray-200/20 dark:shadow-none">
                        <UserCircle size={48} className="text-gray-300 dark:text-gray-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Customers Found</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                        {searchTerm ? "No customers match your search criteria." : "Your salon doesn't have any customers yet."}
                    </p>
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-50/80 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-500">Customer</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-500">Email</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-500">Phone</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-500">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {filteredCustomers.map((customer) => (
                                    <tr key={customer.id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500 shadow-inner flex-shrink-0">
                                                    {customer.avatar ? (
                                                        <img src={customer.avatar} alt={customer.name} className="h-full w-full object-cover rounded-full" />
                                                    ) : (
                                                        <UserCircle size={20} />
                                                    )}
                                                </div>
                                                <span className="font-bold text-gray-900 dark:text-white capitalize">{customer.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                <Mail size={14} className="flex-shrink-0 text-gray-400" />
                                                <span>{customer.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                <Phone size={14} className="flex-shrink-0 text-gray-400" />
                                                <span>{customer.phone || "-"}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${customer.isActive !== false
                                                ? 'bg-success/10 text-success'
                                                : 'bg-error/10 text-error'
                                                }`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${customer.isActive !== false ? 'bg-success' : 'bg-error'}`}></span>
                                                {customer.isActive !== false ? 'Active' : 'Banned'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <Link
                                                href={`/customers/${customer.id}`}
                                                className="inline-flex items-center justify-center p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-brand-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                                                title="View Details"
                                            >
                                                <Eye size={18} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
