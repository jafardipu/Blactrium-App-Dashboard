"use client";

import CopyableId from "@/components/shared/CopyableId";
import PaginationSection from "@/components/shared/PaginationSection";
import { Success_model } from "@/lib/utils";
import {
  useDeleteAdminBusinessMutation,
  useGetAdminBusinessesQuery,
} from "@/redux/api/businessesApi";
import { TAdminBusiness } from "@/types";
import DataTable from "@/utils/DataTable";
import { handleApiError } from "@/utils/handleApiError";
import { Empty, Input, Popconfirm, Skeleton, TableProps } from "antd";
import { Trash2 } from "lucide-react";
import moment from "moment";
import {
  NameCell,
  OwnerCell,
  StatusText,
  isNotFoundError,
  readList,
  useListParams,
} from "./shared";

export default function BusinessesTable() {
  const { page, limit, queryParams, searchValue, setSearchValue } = useListParams();
  const { data, isLoading, isFetching, refetch } = useGetAdminBusinessesQuery(queryParams);
  const [deleteBusiness, { isLoading: isDeleting }] = useDeleteAdminBusinessMutation();
  const { items, meta } = readList<TAdminBusiness>(data, page, limit);

  const handleDelete = async (business: TAdminBusiness) => {
    try {
      const res = await deleteBusiness(business._id).unwrap();
      Success_model({
        title:
          (res as { message?: string })?.message ||
          `${business.businessName} deleted successfully`,
      });
    } catch (error) {
      handleApiError(error);
      if (isNotFoundError(error)) await refetch();
    }
  };

  const columns: TableProps<TAdminBusiness>["columns"] = [
    {
      title: "ID",
      dataIndex: "_id",
      render: (id: string) => <CopyableId id={id} previewLast={4} />,
    },
    {
      title: "Business",
      dataIndex: "businessName",
      render: (_text, record) => (
        <NameCell name={record.businessName || "Unnamed business"} image={record.avatar} />
      ),
    },
    {
      title: "Owner",
      dataIndex: "owner",
      render: (_text, record) => <OwnerCell owner={record.owner} />,
    },
    {
      title: "Type",
      dataIndex: "businessType",
      render: (_text, record) => (
        <div>
          <p className='capitalize'>{record.businessType || "-"}</p>
          <p className='text-xs text-[#93A4B0]'>{record.category?.name || ""}</p>
        </div>
      ),
    },
    {
      title: "Listings",
      dataIndex: "listingCount",
      render: (value?: number) => value ?? 0,
    },
    {
      title: "Shop",
      dataIndex: "shopCount",
      render: (value?: number) =>
        (value ?? 0) > 0 ? (
          <span className='text-[#4BB54B]'>Yes</span>
        ) : (
          <span className='text-[#93A4B0]'>No</span>
        ),
    },
    {
      title: "Products",
      dataIndex: "productCount",
      render: (value?: number) => value ?? 0,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status?: string) => <StatusText status={status} />,
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      render: (text) => (text ? moment(text).format("LL") : "-"),
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_text, record) => {
        const removed = [
          (record.listingCount ?? 0) > 0 && `${record.listingCount} directory listing(s)`,
          (record.shopCount ?? 0) > 0 && "their shop",
          (record.productCount ?? 0) > 0 && `${record.productCount} product(s)`,
        ].filter(Boolean) as string[];

        return (
          <Popconfirm
            title='Delete business'
            description={
              <div className='space-y-1 max-w-xs'>
                <p>
                  <strong>{record.businessName}</strong>&apos;s business profile will be
                  removed for everyone. This cannot be undone from the dashboard.
                </p>
                {removed.length > 0 ? (
                  <p className='text-[#FFA36E]'>Also deleted: {removed.join(", ")}.</p>
                ) : null}
                <p className='text-[#93A4B0]'>
                  The owner&apos;s account is kept and they can set up a business again.
                </p>
              </div>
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
              aria-label='Delete business'
              disabled={isDeleting}
            >
              <Trash2 size={16} color='#FF4848' />
            </button>
          </Popconfirm>
        );
      },
    },
  ];

  return (
    <div className='border border-[#FFFFFF33]/[0.2] rounded-t-xl'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between py-2 px-2 gap-3'>
        <h4 className='text-xl font-semibold text-[#cad1d6]'>All Businesses</h4>
        <Input.Search
          placeholder='Search business or owner'
          size='large'
          className='max-w-[320px]'
          allowClear
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onSearch={(value) => setSearchValue(value)}
        />
      </div>
      {isLoading ? (
        <div className='p-4 space-y-3'>
          {[1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} active avatar paragraph={{ rows: 1 }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className='py-10'>
          <Empty description='No businesses found' />
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={items.map((item) => ({ ...item, id: item._id }))}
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
  );
}
