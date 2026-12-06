"use client";

import UserAvatar from "@/components/shared/UserAvatar";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { cn } from "@/lib/utils";
import { useDebounced } from "@/redux/hooks";
import { TOwnerSummary } from "@/types";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type ListResponse<T> =
  | {
      data?: T[];
      meta?: { page?: number; limit?: number; total?: number };
    }
  | undefined;

/** URL-driven page/limit/search with a debounced search box. */
export function useListParams() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();

  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);
  const search = searchParams.get("search") || "";

  const [searchValue, setSearchValue] = useState(search);
  const debouncedSearch = useDebounced({ value: searchValue, delay: 400 });

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  useEffect(() => {
    const nextSearch = String(debouncedSearch).trim();
    if (nextSearch === search) return;
    updateParams({ search: nextSearch || null, page: "1" });
  }, [debouncedSearch, search, updateParams]);

  const queryParams: Record<string, string | number> = { page, limit };
  if (search) queryParams.search = search;

  return { page, limit, queryParams, searchValue, setSearchValue };
}

export function readList<T>(data: unknown, page: number, limit: number) {
  const response = data as ListResponse<T>;
  return {
    items: response?.data ?? [],
    meta: {
      page: response?.meta?.page || page,
      limit: response?.meta?.limit || limit,
      total: response?.meta?.total || 0,
    },
  };
}

export const isNotFoundError = (error: unknown) =>
  Boolean(
    error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status?: number | string }).status === 404,
  );

export function NameCell({ name, image }: { name: string; image?: string | null }) {
  return (
    <div className='flex items-center gap-x-3'>
      <UserAvatar src={image} name={name} />
      <p className='font-bold'>{name}</p>
    </div>
  );
}

export function OwnerCell({ owner }: { owner?: TOwnerSummary }) {
  const name = `${owner?.firstName ?? ""} ${owner?.lastName ?? ""}`.trim();
  return (
    <div>
      <p className='font-medium'>{name || "-"}</p>
      <p className='text-xs text-[#93A4B0]'>{owner?.email || "-"}</p>
    </div>
  );
}

export function StatusText({ status }: { status?: string | null }) {
  const value = status?.toLowerCase();
  return (
    <p
      className={cn(
        "capitalize font-medium",
        value === "active" || value === "approved" ? "text-[#4BB54B]" : "text-[#FFA36E]",
      )}
    >
      {status || "-"}
    </p>
  );
}
