"use client";

import Link from "next/link";
import { Empty, Skeleton, TableProps } from "antd";
import UserAvatar from "@/components/shared/UserAvatar";
import DataTable from "@/utils/DataTable";
import { useGetDashboardQuery } from "@/redux/api/dashboardApi";
import { TDashboardData, TExpiredSubscriptionAccount } from "@/types";
import { formatDate } from "@/lib/utils";

const columns: TableProps<TExpiredSubscriptionAccount>["columns"] = [
  {
    title: "User",
    dataIndex: "firstName",
    render: (_text, record) => {
      const fullName = `${record.firstName ?? ""} ${record.lastName ?? ""}`.trim();

      return (
        <div className='flex items-center gap-x-3'>
          <UserAvatar src={record.avatar} name={fullName || "User"} />
          <p className='font-bold'>{fullName || "Unknown User"}</p>
        </div>
      );
    },
  },
  {
    title: "Plan",
    dataIndex: "planTier",
    render: (planTier?: string | null) => (
      <span className='capitalize'>{planTier || "-"}</span>
    ),
  },
  {
    title: "Expired On",
    dataIndex: "deactivatedAt",
    render: (value?: string | null) => formatDate(value) || "-",
  },
];

const ExpiredSubscriptionsCard = () => {
  const { data, isLoading } = useGetDashboardQuery(undefined);
  const dashboard = data?.data as TDashboardData | undefined;
  const count = dashboard?.overview?.expiredSubscriptionAccounts ?? 0;
  const rows = dashboard?.expiredSubscriptionAccounts ?? [];

  return (
    <div className='border border-[#FFFFFF33]/[0.2] rounded-t-xl'>
      <div className='flex items-center justify-between gap-3 py-2 px-2'>
        <div className='flex items-center gap-3'>
          <h4 className='text-xl font-semibold text-[#cad1d6]'>
            Deactivated (subscription expired)
          </h4>
          {!isLoading ? (
            <span className='rounded-full bg-[#FF48481A] px-3 py-0.5 text-sm font-bold text-[#FF4848]'>
              {count}
            </span>
          ) : null}
        </div>
        <Link
          href='/admin/users?role=deactivated'
          className='shrink-0 font-medium text-[#FCB806] hover:underline'
        >
          View all
        </Link>
      </div>

      <div className='rounded-2xl'>
        {isLoading ? (
          <div className='p-4 space-y-3'>
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} active avatar paragraph={{ rows: 1 }} />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className='py-10'>
            <Empty description='No accounts are deactivated by an expired subscription.' />
          </div>
        ) : (
          <DataTable columns={columns} data={rows} pagination={false} />
        )}
      </div>
    </div>
  );
};

export default ExpiredSubscriptionsCard;
