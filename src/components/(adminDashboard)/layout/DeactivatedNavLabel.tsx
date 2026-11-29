"use client";

import { Badge } from "antd";
import { useGetDashboardQuery } from "@/redux/api/dashboardApi";
import { TDashboardData } from "@/types";

// Sidebar label with the live count of accounts whose subscription expired.
const DeactivatedNavLabel = () => {
  const { data } = useGetDashboardQuery(undefined);
  const count =
    (data?.data as TDashboardData | undefined)?.overview
      ?.expiredSubscriptionAccounts ?? 0;

  return (
    <span className='flex items-center justify-between gap-2'>
      <span className='truncate'>Deactivated (subscription expired)</span>
      <Badge count={count} size='small' overflowCount={999} />
    </span>
  );
};

export default DeactivatedNavLabel;
