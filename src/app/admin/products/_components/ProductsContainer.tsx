"use client";

import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { useGetAdminBusinessesQuery, useGetAdminShopsQuery } from "@/redux/api/businessesApi";
import { useGetAdminProductsQuery } from "@/redux/api/productsApi";
import { Tabs } from "antd";
import { useSearchParams } from "next/navigation";
import BusinessesTable from "./BusinessesTable";
import { readTotal } from "./listUtils";
import ProductsTable from "./ProductsTable";
import ShopsTable from "./ShopsTable";

type TabKey = "products" | "businesses" | "shops";

const TAB_LABELS: Record<TabKey, string> = {
  products: "Products",
  businesses: "Businesses",
  shops: "Shops",
};

// Unfiltered totals for the tab titles; refetched by the same cache tags as the lists.
const COUNT_PARAMS = { page: 1, limit: 1 };

export default function ProductsContainer() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: TabKey =
    tabParam === "businesses" || tabParam === "shops" ? tabParam : "products";

  const { data: productCount } = useGetAdminProductsQuery(COUNT_PARAMS);
  const { data: businessCount } = useGetAdminBusinessesQuery(COUNT_PARAMS);
  const { data: shopCount } = useGetAdminShopsQuery(COUNT_PARAMS);

  const totals: Record<TabKey, number | undefined> = {
    products: readTotal(productCount),
    businesses: readTotal(businessCount),
    shops: readTotal(shopCount),
  };

  const tabContent: Record<TabKey, JSX.Element> = {
    products: <ProductsTable />,
    businesses: <BusinessesTable />,
    shops: <ShopsTable />,
  };

  return (
    <Tabs
      activeKey={activeTab}
      destroyInactiveTabPane
      onChange={(key) =>
        // Each tab has its own filters: start the new tab clean.
        updateParams({
          tab: key === "products" ? null : key,
          page: "1",
          search: null,
          status: null,
          sort: null,
        })
      }
      items={(Object.keys(TAB_LABELS) as TabKey[]).map((key) => ({
        key,
        label:
          typeof totals[key] === "number"
            ? `${TAB_LABELS[key]} (${totals[key]})`
            : TAB_LABELS[key],
        children: tabContent[key],
      }))}
    />
  );
}
