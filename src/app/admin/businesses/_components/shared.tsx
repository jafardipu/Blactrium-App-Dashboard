"use client";

import UserAvatar from "@/components/shared/UserAvatar";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { cn } from "@/lib/utils";
import { useDebounced } from "@/redux/hooks";
import { TAdminBusiness, TOwnerInactiveReason, TOwnerSummary } from "@/types";
import { Tooltip } from "antd";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type ListMeta = { page?: number; limit?: number; total?: number };

type ListResponse<T> =
  | {
      data?: T[] | { data?: T[]; result?: T[]; meta?: ListMeta };
      meta?: ListMeta;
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
  // Accept both `{ data: [...], meta }` and `{ data: { data|result: [...], meta } }`.
  const response = data as ListResponse<T>;
  const nested = Array.isArray(response?.data) ? undefined : response?.data;
  const items = Array.isArray(response?.data)
    ? response.data
    : nested?.data ?? nested?.result ?? [];
  const meta = response?.meta ?? nested?.meta;
  return {
    items,
    meta: {
      page: meta?.page || page,
      limit: meta?.limit || limit,
      total: meta?.total || items.length,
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

const OWNER_INACTIVE_LABELS: Record<TOwnerInactiveReason, string> = {
  no_subscription: "Owner has no subscription",
  subscription_expired: "Owner's subscription expired",
  blocked: "Owner is blocked",
  deleted: "Owner account deleted",
  missing: "No owner account",
};

export const pluralBusinesses = (count: number) =>
  `${count} business${count === 1 ? "" : "es"}`;

/**
 * Whether the app shows this business, and why not. "Shown for now" marks a
 * business whose owner is inactive while the hide switch is off: it disappears
 * from the app once the switch is turned on.
 */
export function AppVisibilityCell({
  business,
}: {
  business: Pick<TAdminBusiness, "visibleInApp" | "ownerInactiveReason">;
}) {
  const { visibleInApp, ownerInactiveReason } = business;

  if (typeof visibleInApp !== "boolean") {
    return <span className='text-[#93A4B0]'>—</span>;
  }

  const reason = ownerInactiveReason
    ? OWNER_INACTIVE_LABELS[ownerInactiveReason] ?? "Owner is inactive"
    : null;

  if (!visibleInApp) {
    return (
      <div>
        <p className='font-medium text-[#FF4848]'>Hidden</p>
        <p className='text-xs text-[#93A4B0]'>{reason ?? "Business is not active"}</p>
      </div>
    );
  }

  if (reason) {
    return (
      <Tooltip title='Still shown because "Hide businesses of inactive accounts" is off. It disappears from the app when you turn that on.'>
        <div className='cursor-help'>
          <p className='font-medium text-[#FFA36E]'>Shown for now</p>
          <p className='text-xs text-[#93A4B0]'>{reason}</p>
        </div>
      </Tooltip>
    );
  }

  return <p className='font-medium text-[#4BB54B]'>Shown</p>;
}
