"use client";

import {
  TCountryListArgs,
  useUpdateCountryAudienceMutation,
} from "@/redux/api/country";
import { TCountry, TCountryAudience } from "@/types";
import { firstErrorMessage } from "@/utils/handleApiError";
import DataTable from "@/utils/DataTable";
import { Switch, TableProps, Tag } from "antd";
import { useState } from "react";
import { toast } from "sonner";

export const AUDIENCE_LABELS: Record<TCountryAudience, string> = {
  user: "users",
  "business-owner": "business owners",
};

type CountryRow = TCountry & { id: string };

function CountryFlag({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className='h-6 w-9 rounded bg-[#D1D5DB]' aria-label={alt} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className='h-6 w-9 rounded object-contain bg-[#1f2937]'
      onError={() => setFailed(true)}
    />
  );
}

const isEnabledFor = (country: TCountry, audience: TCountryAudience) =>
  audience === "user"
    ? Boolean(country.enabledForUsers)
    : Boolean(country.enabledForBusinessOwners);

export default function CountryManagementTable({
  countries,
  audience,
  listArgs,
  loading = false,
  selectedIds,
  onSelectionChange,
}: {
  countries: TCountry[];
  audience: TCountryAudience;
  listArgs: TCountryListArgs;
  loading?: boolean;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
}) {
  const [updateCountryAudience] = useUpdateCountryAudienceMutation();
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const otherAudience: TCountryAudience =
    audience === "user" ? "business-owner" : "user";
  const otherLabel = audience === "user" ? "Business owners" : "Users";

  // The cache is updated optimistically and reverted on error (see updateCountryAudience).
  const handleToggle = async (country: TCountry, enabled: boolean) => {
    setPendingIds((ids) => [...ids, country._id]);
    try {
      const res = await updateCountryAudience({
        id: country._id,
        audience,
        enabled,
        listArgs,
      }).unwrap();
      toast.success(
        res.message ||
          `${country.countryName} ${enabled ? "enabled" : "disabled"} for ${
            AUDIENCE_LABELS[audience]
          }`,
      );
    } catch (error) {
      toast.error(firstErrorMessage(error));
    } finally {
      setPendingIds((ids) => ids.filter((id) => id !== country._id));
    }
  };

  const rows: CountryRow[] = countries.map((country) => ({
    ...country,
    id: country._id,
  }));

  const columns: TableProps<CountryRow>["columns"] = [
    {
      title: "COUNTRY",
      dataIndex: "countryName",
      render: (_, record) => (
        <div className='flex items-center gap-3'>
          <CountryFlag src={record.flag} alt={record.countryName} />
          <span>{record.countryName}</span>
        </div>
      ),
    },
    {
      title: "CODE",
      dataIndex: "countryCode",
    },
    {
      title: "Available",
      dataIndex: "enabled",
      render: (_, record) => (
        <Switch
          checked={record.enabled ?? isEnabledFor(record, audience)}
          loading={pendingIds.includes(record._id)}
          disabled={pendingIds.includes(record._id)}
          onChange={(checked) => handleToggle(record, checked)}
        />
      ),
    },
    {
      title: otherLabel,
      dataIndex: "otherAudience",
      render: (_, record) => {
        const otherEnabled = isEnabledFor(record, otherAudience);

        return (
          <Tag color={otherEnabled ? "green" : "default"} className='!m-0'>
            {otherLabel}: {otherEnabled ? "on" : "off"}
          </Tag>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rows}
      loading={loading}
      pagination={false}
      rowSelection={{
        selectedRowKeys: selectedIds,
        onChange: (keys) => onSelectionChange(keys as string[]),
      }}
    />
  );
}
