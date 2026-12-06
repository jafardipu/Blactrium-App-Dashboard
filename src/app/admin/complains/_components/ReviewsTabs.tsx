"use client";

import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { useGetPendingReportsCountQuery } from "@/redux/api/reportsApi";
import { Badge, Tabs } from "antd";
import { useSearchParams } from "next/navigation";
import AllReviewsContainer from "./AllReviewsContainer";
import ReviewReportsContainer from "./ReviewReportsContainer";

// Every review lives under "All Reviews"; "Reported" is the moderation queue of flagged ones.
export default function ReviewsTabs() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const activeTab = searchParams.get("view") === "reported" ? "reported" : "all";

  const { data: pendingData } = useGetPendingReportsCountQuery(undefined);
  const pendingCount =
    (pendingData as { meta?: { total?: number } } | undefined)?.meta?.total ?? 0;

  return (
    <Tabs
      activeKey={activeTab}
      destroyInactiveTabPane
      onChange={(key) =>
        // Each tab has its own filters, so start the other one clean.
        updateParams({
          view: key === "all" ? null : key,
          page: "1",
          search: null,
          status: null,
          itemType: null,
          targetType: null,
          rating: null,
        })
      }
      items={[
        { key: "all", label: "All Reviews", children: <AllReviewsContainer /> },
        {
          key: "reported",
          label: (
            <span className='flex items-center gap-2'>
              Reported
              <Badge count={pendingCount} size='small' overflowCount={999} />
            </span>
          ),
          children: <ReviewReportsContainer />,
        },
      ]}
    />
  );
}
