"use client";
import { useQuery } from "@tanstack/react-query";
import { customerService } from "@/services/customer.service";

export const useCustomers = (params?: any) => {
    return useQuery({
        queryKey: ["customers", params],
        queryFn: () => customerService.getAll(params),
    });
};

export const useCustomer = (id: string) => {
    return useQuery({
        queryKey: ["customer", id],
        queryFn: () => customerService.getById(id),
        enabled: !!id,
    });
};
