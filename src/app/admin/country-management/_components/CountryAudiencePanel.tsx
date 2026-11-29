"use client";

import PaginationSection from "@/components/shared/PaginationSection";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { cn } from "@/lib/utils";
import {
  TCountryListArgs,
  useBulkUpdateCountryAudienceMutation,
  useGetAdminCountriesQuery,
} from "@/redux/api/country";
import { useDebounced } from "@/redux/hooks";
import { TCountryAudience } from "@/types";
import { firstErrorMessage } from "@/utils/handleApiError";
import { Button, Empty, Input, Popconfirm, Skeleton, Tag } from "antd";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import CountryManagementTable, { AUDIENCE_LABELS } from "./CountryManagementTable";

const FILTERS = [
  { key: "all", label: "All", countKey: "all" },
  { key: "true", label: "Enabled", countKey: "enabled" },
  { key: "false", label: "Disabled", countKey: "disabled" },
] as const;

const BULK_DISABLE_CONFIRM_THRESHOLD = 10;

export default function CountryAudiencePanel({
  audience,
}: {
  audience: TCountryAudience;
}) {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const [bulkUpdate, { isLoading: isBulkUpdating }] =
    useBulkUpdateCountryAudienceMutation();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);
  const search = searchParams.get("search") || "";
  const enabledParam = searchParams.get("enabled");
  const filter =
    enabledParam === "true" || enabledParam === "false" ? enabledParam : "all";
  const [searchValue, setSearchValue] = useState(search);
  const debouncedSearch = useDebounced({ value: searchValue, delay: 400 });

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  useEffect(() => {
    const nextSearch = String(debouncedSearch).trim();
    if (nextSearch === search) return;

    updateParams({
      search: nextSearch || null,
      page: "1",
    });
  }, [debouncedSearch, search, updateParams]);

  // Selection only covers the rows currently on screen.
  useEffect(() => {
    setSelectedIds([]);
  }, [page, limit, search, filter]);

  const listArgs: TCountryListArgs = {
    audience,
    page,
    limit,
    ...(search ? { search } : {}),
    ...(filter !== "all" ? { enabled: filter === "true" } : {}),
  };

  const { data, isLoading, isFetching, isError, error } =
    useGetAdminCountriesQuery(listArgs);

  const countries = data?.data ?? [];
  const meta = data?.meta;
  const audienceLabel = AUDIENCE_LABELS[audience];
  const pageIds = countries.map((country) => country._id);
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const needsDisableConfirm = selectedIds.length > BULK_DISABLE_CONFIRM_THRESHOLD;

  const runBulkUpdate = async (enabled: boolean) => {
    try {
      const res = await bulkUpdate({
        audience,
        enabled,
        countryIds: selectedIds,
      }).unwrap();
      const matched = res.data?.matched ?? 0;
      toast.success(
        `${matched} ${matched === 1 ? "country" : "countries"} ${
          enabled ? "enabled" : "disabled"
        } for ${audienceLabel}`,
      );
      setSelectedIds([]);
    } catch (err) {
      toast.error(firstErrorMessage(err));
    }
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          {FILTERS.map((item) => {
            const checked = filter === item.key;
            const count = meta?.counts?.[item.countKey];

            return (
              <Tag.CheckableTag
                key={item.key}
                checked={checked}
                onChange={() =>
                  updateParams({
                    enabled: item.key === "all" ? null : item.key,
                    page: "1",
                  })
                }
                className={cn(
                  "!m-0 !rounded-full !border !px-3 !py-1 !text-sm",
                  checked
                    ? "!border-[#FCB806]"
                    : "!border-[#FFFFFF33] !text-[#cad1d6]",
                )}
              >
                {item.label}
                {typeof count === "number" ? ` (${count})` : ""}
              </Tag.CheckableTag>
            );
          })}
        </div>

        <Input.Search
          placeholder='Search country name or code'
          size='large'
          className='max-w-[400px]'
          allowClear
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onSearch={(value) => setSearchValue(value)}
        />
      </div>

      {selectedIds.length > 0 ? (
        <div className='flex flex-wrap items-center gap-3 rounded-xl border border-[#FCB80666] bg-[#FCB8061A] px-3 py-2'>
          <span className='font-medium text-[#cad1d6]'>
            {selectedIds.length} selected
          </span>
          {!allOnPageSelected ? (
            <Button type='link' className='!px-0' onClick={() => setSelectedIds(pageIds)}>
              Select all on this page ({pageIds.length})
            </Button>
          ) : null}
          <Button type='link' className='!px-0' onClick={() => setSelectedIds([])}>
            Clear selection
          </Button>

          <div className='ml-auto flex flex-wrap gap-2'>
            <Button
              type='primary'
              loading={isBulkUpdating}
              onClick={() => runBulkUpdate(true)}
            >
              Enable for {audienceLabel}
            </Button>
            <Popconfirm
              title={`Disable ${selectedIds.length} countries for ${audienceLabel}?`}
              description={
                <p className='max-w-[300px]'>
                  New {audience} signups with these countries will be blocked.
                  Existing accounts are not changed.
                </p>
              }
              disabled={!needsDisableConfirm}
              onConfirm={() => runBulkUpdate(false)}
              okText='Disable'
              okButtonProps={{ danger: true }}
              cancelText='Cancel'
            >
              <Button
                danger
                loading={isBulkUpdating}
                onClick={() => {
                  if (!needsDisableConfirm) void runBulkUpdate(false);
                }}
              >
                Disable for {audienceLabel}
              </Button>
            </Popconfirm>
          </div>
        </div>
      ) : null}

      <div className='border border-[#FFFFFF33]/[0.2] rounded-xl'>
        {isLoading ? (
          <div className='p-4 space-y-3'>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} active avatar paragraph={{ rows: 1 }} />
            ))}
          </div>
        ) : isError ? (
          <div className='py-10'>
            <Empty description={firstErrorMessage(error)} />
          </div>
        ) : countries.length === 0 ? (
          <div className='py-10'>
            <Empty description='No countries found' />
          </div>
        ) : (
          <>
            <CountryManagementTable
              countries={countries}
              audience={audience}
              listArgs={listArgs}
              loading={isFetching}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
            />
            {meta && meta.total > 0 ? (
              <div className='px-2 pb-3'>
                <PaginationSection
                  total={meta.total}
                  current={meta.page || page}
                  pageSize={meta.limit || limit}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
