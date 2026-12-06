"use client";

import PaginationSection from "@/components/shared/PaginationSection";
import UserAvatar from "@/components/shared/UserAvatar";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { Success_model } from "@/lib/utils";
import {
  useDeleteAdminReviewMutation,
  useGetAdminReviewsQuery,
} from "@/redux/api/reviewsApi";
import { useDebounced } from "@/redux/hooks";
import { TAdminReview } from "@/types";
import DataTable from "@/utils/DataTable";
import { handleApiError } from "@/utils/handleApiError";
import {
  Empty,
  Image,
  Input,
  Popconfirm,
  Rate,
  Select,
  Skeleton,
  TableProps,
  Tag,
  Typography,
} from "antd";
import { Trash2 } from "lucide-react";
import moment from "moment";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const TARGET_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "product", label: "Product" },
  { value: "business", label: "Business" },
  { value: "business-profile", label: "Business Profile" },
  { value: "shop", label: "Shop" },
];

const RATING_OPTIONS = [
  { value: "all", label: "All ratings" },
  ...[5, 4, 3, 2, 1].map((value) => ({
    value: String(value),
    label: `${value} star${value > 1 ? "s" : ""}`,
  })),
];

const TARGET_LABELS: Record<string, string> = {
  product: "Product",
  business: "Business",
  "business-profile": "Business Profile",
  shop: "Shop",
};

export default function AllReviewsContainer() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();

  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);
  const search = searchParams.get("search") || "";
  const targetParam = searchParams.get("targetType") || "all";
  const ratingParam = searchParams.get("rating") || "all";

  const targetType = TARGET_OPTIONS.some((o) => o.value === targetParam)
    ? targetParam
    : "all";
  const rating = RATING_OPTIONS.some((o) => o.value === ratingParam)
    ? ratingParam
    : "all";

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
  if (targetType !== "all") queryParams.targetType = targetType;
  if (rating !== "all") queryParams.rating = rating;

  const { data, isLoading, isFetching } = useGetAdminReviewsQuery(queryParams);
  const [deleteReview, { isLoading: isDeleting }] = useDeleteAdminReviewMutation();

  const response = data as
    | { data?: TAdminReview[]; meta?: { page?: number; limit?: number; total?: number } }
    | undefined;
  const reviews = response?.data ?? [];
  const meta = {
    page: response?.meta?.page || page,
    limit: response?.meta?.limit || limit,
    total: response?.meta?.total || 0,
  };

  const handleDelete = async (review: TAdminReview) => {
    try {
      const res = await deleteReview(review._id).unwrap();
      Success_model({
        title: (res as { message?: string })?.message || "Review deleted successfully",
      });
    } catch (error) {
      handleApiError(error);
    }
  };

  const columns: TableProps<TAdminReview>["columns"] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => <p className='whitespace-nowrap'>{text ? moment(text).format("LL") : "-"}</p>,
    },
    {
      title: "Reviewer",
      dataIndex: "reviewer",
      render: (_text, record) => {
        const name =
          `${record.reviewer?.firstName ?? ""} ${record.reviewer?.lastName ?? ""}`.trim() ||
          "Unknown";
        return (
          <div className='flex items-center gap-x-3'>
            <UserAvatar src={record.reviewer?.avatar} name={name} />
            <div>
              <p className='font-medium'>
                {name}
                {record.isAnonymous ? (
                  <Tag className='!ml-2' color='default'>
                    Anonymous
                  </Tag>
                ) : null}
              </p>
              <p className='text-xs text-[#93A4B0]'>{record.reviewer?.email || "-"}</p>
            </div>
          </div>
        );
      },
    },
    {
      title: "Reviewed",
      dataIndex: "target",
      render: (_text, record) => (
        <div>
          <p className='font-medium'>{record.target?.name || "-"}</p>
          <p className='text-xs text-[#93A4B0]'>
            {TARGET_LABELS[record.target?.type ?? ""] || record.target?.type || ""}
          </p>
        </div>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      render: (value: number) => (
        <Rate disabled allowHalf value={value || 0} className='text-xs whitespace-nowrap' />
      ),
    },
    {
      title: "Review",
      dataIndex: "text",
      width: 320,
      render: (_text, record) => (
        <div className='flex items-start gap-2'>
          {record.image ? (
            <Image
              src={record.image}
              alt='Review image'
              width={40}
              height={40}
              className='rounded object-cover'
            />
          ) : null}
          <Typography.Paragraph
            className='!mb-0 !text-inherit'
            ellipsis={{ rows: 2, expandable: true, symbol: "more" }}
          >
            {record.text || "-"}
          </Typography.Paragraph>
        </div>
      ),
    },
    {
      title: "Reports",
      dataIndex: "pendingReportCount",
      render: (value?: number) =>
        value ? <Tag color='orange'>{value} pending</Tag> : <span className='text-[#93A4B0]'>-</span>,
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_text, record) => (
        <Popconfirm
          title='Delete review'
          description={
            <p className='max-w-xs'>
              This permanently deletes the review
              {record.replyCount ? ` and its ${record.replyCount} repl${record.replyCount > 1 ? "ies" : "y"}` : ""}
              , updates the rating, and resolves any reports on it.
            </p>
          }
          onConfirm={() => handleDelete(record)}
          okText='Delete'
          okButtonProps={{ danger: true }}
          cancelText='Cancel'
          disabled={isDeleting}
        >
          <button
            type='button'
            className='p-1.5 rounded-full bg-[#FF48481A]'
            aria-label='Delete review'
            disabled={isDeleting}
          >
            <Trash2 size={16} color='#FF4848' />
          </button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <div className='flex flex-col sm:flex-row gap-3'>
          <Select
            size='large'
            className='min-w-[180px]'
            value={targetType}
            onChange={(value) =>
              updateParams({ targetType: value === "all" ? null : value, page: "1" })
            }
            options={TARGET_OPTIONS}
          />
          <Select
            size='large'
            className='min-w-[160px]'
            value={rating}
            onChange={(value) =>
              updateParams({ rating: value === "all" ? null : value, page: "1" })
            }
            options={RATING_OPTIONS}
          />
        </div>

        <Input.Search
          placeholder='Search reviewer, product, business, or text'
          size='large'
          className='max-w-[360px]'
          allowClear
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          onSearch={(value) => setSearchValue(value)}
        />
      </div>

      <div className='border border-[#FFFFFF33]/[0.2] rounded-xl'>
        {isLoading ? (
          <div className='p-4 space-y-3'>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} active avatar paragraph={{ rows: 1 }} />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className='py-10'>
            <Empty description='No reviews found' />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={reviews.map((item) => ({ ...item, id: item._id }))}
              loading={isFetching}
              pagination={false}
            />
            {meta.total > 0 && (
              <div className='px-2 pb-3'>
                <PaginationSection total={meta.total} current={meta.page} pageSize={meta.limit} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
