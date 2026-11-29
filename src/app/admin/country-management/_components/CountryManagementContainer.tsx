"use client";

import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { TCountryAudience } from "@/types";
import { Tabs } from "antd";
import { useSearchParams } from "next/navigation";
import CountryAudiencePanel from "./CountryAudiencePanel";

const AUDIENCE_TABS: { key: TCountryAudience; label: string }[] = [
  { key: "user", label: "Users" },
  { key: "business-owner", label: "Business owners" },
];

export default function CountryManagementContainer() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const activeAudience: TCountryAudience =
    searchParams.get("audience") === "business-owner" ? "business-owner" : "user";

  return (
    <div className='space-y-2'>
      <div>
        <h4 className='text-xl font-semibold text-[#cad1d6]'>Countries</h4>
        <p className='text-sm text-[#93A4B0]'>
          Choose which countries each audience can sign up with. Users and
          business owners are managed separately.
        </p>
      </div>

      <Tabs
        activeKey={activeAudience}
        destroyInactiveTabPane
        onChange={(key) => updateParams({ audience: key, page: "1" })}
        items={AUDIENCE_TABS.map((tab) => ({
          key: tab.key,
          label: tab.label,
          children: <CountryAudiencePanel audience={tab.key} />,
        }))}
      />
    </div>
  );
}
