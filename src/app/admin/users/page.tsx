"use client";

import { Tabs } from "antd";
import UserTable from "./_component/UserTable";
import DeactivatedAccountsTable from "./_component/DeactivatedAccountsTable";
import DeactivatedNavLabel from "@/components/(adminDashboard)/layout/DeactivatedNavLabel";
import { useSearchParams } from "next/navigation";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";

const ROLE_TABS = [
  { key: "user", label: "Users" },
  { key: "business-owner", label: "Business Owners" },
] as const;

// Accounts whose subscription expired; linked as /admin/users?role=deactivated.
const DEACTIVATED_TAB = "deactivated";

export default function UsersPage() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const roleParam = searchParams.get("role");
  const activeTab =
    roleParam === "business-owner" || roleParam === DEACTIVATED_TAB
      ? roleParam
      : "user";

  return (
    <Tabs
      activeKey={activeTab}
      destroyInactiveTabPane
      onChange={(key) =>
        updateParams({
          role: key,
          page: "1",
          search: null,
        })
      }
      items={[
        ...ROLE_TABS.map((tab) => ({
          key: tab.key,
          label: tab.label,
          children: <UserTable role={tab.key} />,
        })),
        {
          key: DEACTIVATED_TAB,
          label: <DeactivatedNavLabel />,
          children: <DeactivatedAccountsTable />,
        },
      ]}
    />
  );
}
