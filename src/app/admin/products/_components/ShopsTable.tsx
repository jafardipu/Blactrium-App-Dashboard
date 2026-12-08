"use client";

import PaginationSection from "@/components/shared/PaginationSection";
import { useDeleteAdminShopMutation, useGetAdminShopsQuery } from "@/redux/api/businessesApi";
import { TAdminShop } from "@/types";
import DataTable from "@/utils/DataTable";
import { Input, TableProps } from "antd";
import moment from "moment";
import {
  DeleteButton,
  DeleteConfirmModal,
  ListState,
  NameCell,
  ownerName,
  readList,
  useDeleteRow,
  useListParams,
} from "./listUtils";

export default function ShopsTable() {
  const list = useListParams();
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminShopsQuery(list.queryParams);
  const [deleteShop] = useDeleteAdminShopMutation();
  const { items, meta } = readList<TAdminShop>(data, list.page, list.limit);

  const del = useDeleteRow({
    deleteFn: (id) => deleteShop(id).unwrap(),
    successText: "Shop deleted",
    rowCount: items.length,
    page: list.page,
    goToPage: list.goToPage,
    refetch,
  });

  const columns: TableProps<TAdminShop>["columns"] = [
    {
      title: "Shop",
      dataIndex: "shopName",
      render: (_text, record) => (
        <NameCell name={record.shopName || "Unnamed shop"} image={record.logo} />
      ),
    },
    {
      title: "Owner",
      dataIndex: "owner",
      render: (_text, record) => (
        <div>
          <p className='font-medium'>{ownerName(record.owner, record.ownerName)}</p>
          <p className='text-xs text-[#93A4B0]'>
            {record.owner?.email || record.ownerEmail || ""}
          </p>
        </div>
      ),
    },
    {
      title: "Products",
      dataIndex: "productCount",
      render: (value?: number) => value ?? 0,
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      render: (text) => (text ? moment(text).format("LL") : "-"),
    },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_text, record) => (
        <DeleteButton
          label='Delete shop'
          onClick={() => del.open({ id: record._id, name: record.shopName || "Unnamed shop" })}
        />
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <Input.Search
        placeholder='Search shop name or owner'
        size='large'
        className='max-w-[360px]'
        allowClear
        value={list.searchValue}
        onChange={(event) => list.setSearchValue(event.target.value)}
        onSearch={(value) => list.setSearchValue(value)}
      />

      <div className='border border-[#FFFFFF33]/[0.2] rounded-xl'>
        <ListState
          isLoading={isLoading}
          isError={isError}
          error={error}
          isEmpty={items.length === 0}
          search={list.search}
          emptyText='No shops found'
          onRetry={refetch}
          onClearSearch={list.clearSearch}
        >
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
        </ListState>
      </div>

      <DeleteConfirmModal
        open={Boolean(del.target)}
        title='Delete shop'
        message={`Delete shop '${del.target?.name ?? ""}'? This permanently removes the shop and all its products. The business profile and its listings will stay. This cannot be undone.`}
        loading={del.isDeleting}
        onCancel={del.cancel}
        onConfirm={del.confirm}
      />
    </div>
  );
}
