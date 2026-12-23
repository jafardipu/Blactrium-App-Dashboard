"use client";

import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { Tabs } from "antd";
import { useSearchParams } from "next/navigation";
import BusinessesTable from "./BusinessesTable";
import ShopsTable from "./ShopsTable";

const TABS = [
  { key: "businesses", label: "Businesses" },
  { key: "shops", label: "Shops" },
] as const;

export default function BusinessesContainer() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const activeTab = searchParams.get("tab") === "shops" ? "shops" : "businesses";

  return (
    <Tabs
      activeKey={activeTab}
      destroyInactiveTabPane
      onChange={(key) =>
        updateParams({
          tab: key === "businesses" ? null : key,
          page: "1",
          search: null,
          owner: null,
        })
      }
      items={TABS.map((tab) => ({
        key: tab.key,
        label: tab.label,
        children: tab.key === "shops" ? <ShopsTable /> : <BusinessesTable />,
      }))}
    />
  );
}
