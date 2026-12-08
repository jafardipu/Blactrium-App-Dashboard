"use client";

import PaginationSection from "@/components/shared/PaginationSection";
import {
  useDeleteAdminBusinessMutation,
  useGetAdminBusinessesQuery,
} from "@/redux/api/businessesApi";
import { TAdminBusiness } from "@/types";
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

export default function BusinessesTable() {
  const list = useListParams();
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminBusinessesQuery(list.queryParams);
  const [deleteBusiness] = useDeleteAdminBusinessMutation();
  const { items, meta } = readList<TAdminBusiness>(data, list.page, list.limit);

  const del = useDeleteRow({
    deleteFn: (id) => deleteBusiness(id).unwrap(),
    successText: "Business deleted",
    rowCount: items.length,
    page: list.page,
    goToPage: list.goToPage,
    refetch,
  });

  const columns: TableProps<TAdminBusiness>["columns"] = [
    {
      title: "Business",
      dataIndex: "businessName",
      render: (_text, record) => (
        <NameCell
          name={record.businessName || "Unnamed business"}
          image={record.logo ?? record.avatar}
        />
      ),
    },
    {
      title: "Owner Name",
      dataIndex: "owner",
      render: (_text, record) => ownerName(record.owner, record.ownerName),
    },
    {
      title: "Owner Email",
      dataIndex: "ownerEmail",
      render: (_text, record) => record.owner?.email || record.ownerEmail || "-",
    },
    {
      title: "Listings",
      dataIndex: "listingCount",
      render: (value?: number) => value ?? 0,
    },
    {
      title: "Shops",
      dataIndex: "shopCount",
      render: (value?: number) => value ?? 0,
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
          label='Delete business'
          onClick={() =>
            del.open({ id: record._id, name: record.businessName || "Unnamed business" })
          }
        />
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <Input.Search
        placeholder='Search business name, owner name or email'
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
          emptyText='No businesses found'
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
        title='Delete business'
        message={`Delete business '${del.target?.name ?? ""}'? This permanently removes ALL its listings, its shop and all shop products. The owner's user account will NOT be deleted. This cannot be undone.`}
        loading={del.isDeleting}
        onCancel={del.cancel}
        onConfirm={del.confirm}
      />
    </div>
  );
}
