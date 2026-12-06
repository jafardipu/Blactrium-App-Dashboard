"use client";

import CopyableId from "@/components/shared/CopyableId";
import PaginationSection from "@/components/shared/PaginationSection";
import { Success_model } from "@/lib/utils";
import { useDeleteAdminShopMutation, useGetAdminShopsQuery } from "@/redux/api/businessesApi";
import { TAdminShop } from "@/types";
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

export default function ShopsTable() {
  const { page, limit, queryParams, searchValue, setSearchValue } = useListParams();
  const { data, isLoading, isFetching, refetch } = useGetAdminShopsQuery(queryParams);
  const [deleteShop, { isLoading: isDeleting }] = useDeleteAdminShopMutation();
  const { items, meta } = readList<TAdminShop>(data, page, limit);

  const handleDelete = async (shop: TAdminShop) => {
    try {
      const res = await deleteShop(shop._id).unwrap();
      Success_model({
        title:
          (res as { message?: string })?.message || `${shop.shopName} deleted successfully`,
      });
    } catch (error) {
      handleApiError(error);
      if (isNotFoundError(error)) await refetch();
    }
  };

  const columns: TableProps<TAdminShop>["columns"] = [
    {
      title: "ID",
      dataIndex: "_id",
      render: (id: string) => <CopyableId id={id} previewLast={4} />,
    },
    {
      title: "Shop",
      dataIndex: "shopName",
      render: (_text, record) => (
        <NameCell name={record.shopName || "Unnamed shop"} image={record.logo} />
      ),
    },
    {
      title: "Business",
      dataIndex: "businessProfile",
      render: (_text, record) => record.businessProfile?.businessName || "-",
    },
    {
      title: "Owner",
      dataIndex: "owner",
      render: (_text, record) => <OwnerCell owner={record.owner} />,
    },
    {
      title: "Type",
      dataIndex: "shopType",
      render: (value?: string) => <p className='capitalize'>{value || "-"}</p>,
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
      render: (_text, record) => (
        <Popconfirm
          title='Delete shop'
          description={
            <div className='space-y-1 max-w-xs'>
              <p>
                <strong>{record.shopName}</strong> will be removed for everyone. This cannot
                be undone from the dashboard.
              </p>
              {(record.productCount ?? 0) > 0 ? (
                <p className='text-[#FFA36E]'>
                  Its {record.productCount} product(s) will be deleted too.
                </p>
              ) : null}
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
            aria-label='Delete shop'
            disabled={isDeleting}
          >
            <Trash2 size={16} color='#FF4848' />
          </button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className='border border-[#FFFFFF33]/[0.2] rounded-t-xl'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between py-2 px-2 gap-3'>
        <h4 className='text-xl font-semibold text-[#cad1d6]'>All Shops</h4>
        <Input.Search
          placeholder='Search shop, business or owner'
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
          <Empty description='No shops found' />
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
