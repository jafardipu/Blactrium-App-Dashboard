"use client";

import PaginationSection from "@/components/shared/PaginationSection";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { cn } from "@/lib/utils";
import {
  useDeleteAdminProductMutation,
  useGetAdminProductsQuery,
  useUpdateAdminProductStatusMutation,
} from "@/redux/api/productsApi";
import { TAdminProduct, TAdminProductStatus } from "@/types";
import DataTable from "@/utils/DataTable";
import { firstErrorMessage } from "@/utils/handleApiError";
import { Input, Popconfirm, Select, TableProps } from "antd";
import { Ban, CheckCircle2, Eye } from "lucide-react";
import moment from "moment";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import ProductDetailsDrawer from "./ProductDetailsDrawer";
import {
  DeleteButton,
  DeleteConfirmModal,
  ListState,
  readList,
  useDeleteRow,
  useListParams,
} from "./listUtils";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest" },
  { value: "createdAt:asc", label: "Oldest" },
  { value: "productName:asc", label: "Name A-Z" },
  { value: "productName:desc", label: "Name Z-A" },
  { value: "price:desc", label: "Price high-low" },
  { value: "price:asc", label: "Price low-high" },
  { value: "stock:desc", label: "Stock high-low" },
  { value: "stock:asc", label: "Stock low-high" },
];

const formatMoney = (amount?: number, currency?: string) => {
  const value = Math.round((amount || 0) * 100) / 100;
  const formatted = Number.isInteger(value)
    ? value.toLocaleString("en-US")
    : value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return currency ? `${formatted} ${currency}` : formatted;
};

const statusColor = (status?: string) => {
  const value = status?.toLowerCase();
  if (value === "active") return "text-[#4BB54B]";
  if (value === "inactive") return "text-[#FFA36E]";
  return "text-white";
};

function ProductThumb({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className='size-12 rounded-lg bg-[#D1D5DB]' aria-label={alt} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={48}
      height={48}
      className='size-12 rounded-lg object-cover'
      onError={() => setFailed(true)}
    />
  );
}

export default function ProductsTable() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();
  const list = useListParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const statusParam = searchParams.get("status");
  const sortParam = searchParams.get("sort") || "createdAt:desc";
  const activeStatus =
    statusParam === "active" || statusParam === "inactive" ? statusParam : "all";
  const [sortBy, sortOrder] = (
    sortParam.includes(":") ? sortParam : "createdAt:desc"
  ).split(":") as [string, "asc" | "desc"];

  const queryParams: Record<string, string | number> = {
    ...list.queryParams,
    sortBy,
    sortOrder,
  };
  if (activeStatus !== "all") queryParams.status = activeStatus;

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminProductsQuery(queryParams);
  const [deleteProduct] = useDeleteAdminProductMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateAdminProductStatusMutation();

  const { items: products, meta } = readList<TAdminProduct>(data, list.page, list.limit);

  const del = useDeleteRow({
    deleteFn: (id) => deleteProduct(id).unwrap(),
    successText: "Product deleted",
    rowCount: products.length,
    page: list.page,
    goToPage: list.goToPage,
    refetch,
  });

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedId(null);
  };

  const handleStatusUpdate = async (
    product: TAdminProduct,
    status: TAdminProductStatus,
  ) => {
    try {
      await updateStatus({ id: product._id, status }).unwrap();
      toast.success(status === "active" ? "Product activated" : "Product deactivated");
    } catch (statusError) {
      toast.error(firstErrorMessage(statusError));
    }
  };

  const columns: TableProps<TAdminProduct>["columns"] = [
    {
      title: "Image",
      dataIndex: "productImage",
      render: (_text, record) => (
        <ProductThumb src={record.productImage} alt={record.productName} />
      ),
    },
    {
      title: "Name",
      dataIndex: "productName",
      render: (text: string) => <p className='font-medium'>{text}</p>,
    },
    {
      title: "Shop / Business",
      dataIndex: "merchantShopId",
      render: (_text, record) => (
        <div>
          <p className='font-medium'>{record.merchantShopId?.shopName || "-"}</p>
          <p className='text-xs text-[#93A4B0]'>
            {record.businessProfileId?.businessName || ""}
          </p>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "pricing",
      render: (_text, record) => {
        const currency = record.pricing?.currency || record.priceDetails?.currency;
        const effective = record.pricing?.effectivePrice ?? record.priceDetails?.price;
        const original = record.pricing?.originalPrice ?? record.priceDetails?.price;
        const discount = record.pricing?.discount ?? record.discount ?? 0;

        return (
          <div>
            <p className='font-medium'>{formatMoney(effective, currency)}</p>
            {discount > 0 && original != null && original !== effective ? (
              <p className='text-xs text-[#93A4B0]'>
                <span className='line-through mr-1'>{formatMoney(original, currency)}</span>
                <span className='text-[#4BB54B]'>-{discount}%</span>
              </p>
            ) : null}
          </div>
        );
      },
    },
    {
      title: "Stock",
      dataIndex: "stock",
      render: (text) => text ?? 0,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text: TAdminProductStatus) => (
        <p className={cn("capitalize font-medium", statusColor(text))}>{text}</p>
      ),
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      render: (text) => (text ? moment(text).format("LL") : "-"),
    },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_text, record) => {
        const isActive = record.status === "active";
        const nextStatus: TAdminProductStatus = isActive ? "inactive" : "active";

        return (
          <div className='flex items-center gap-2'>
            <button
              type='button'
              className='p-1.5 rounded-full bg-[#FA86001A]'
              onClick={() => {
                setSelectedId(record._id);
                setDrawerOpen(true);
              }}
              aria-label='View product'
            >
              <Eye size={16} color='#78C0A8' />
            </button>

            <Popconfirm
              title={isActive ? "Deactivate product" : "Activate product"}
              description={
                isActive
                  ? `Hide "${record.productName}" from customers?`
                  : `Make "${record.productName}" visible to customers?`
              }
              onConfirm={() => handleStatusUpdate(record, nextStatus)}
              okText={isActive ? "Deactivate" : "Activate"}
              cancelText='Cancel'
              disabled={isUpdatingStatus}
            >
              <button
                type='button'
                className='p-1.5 rounded-full bg-[#CBE2FF1A]'
                aria-label={isActive ? "Deactivate product" : "Activate product"}
                disabled={isUpdatingStatus}
              >
                {isActive ? (
                  <Ban size={16} color='#FFA36E' />
                ) : (
                  <CheckCircle2 size={16} color='#4BB54B' />
                )}
              </button>
            </Popconfirm>

            <DeleteButton
              label='Delete product'
              onClick={() => del.open({ id: record._id, name: record.productName })}
            />
          </div>
        );
      },
    },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <Input.Search
          placeholder='Search products, shop, brand, or owner'
          size='large'
          className='max-w-[360px]'
          allowClear
          value={list.searchValue}
          onChange={(event) => list.setSearchValue(event.target.value)}
          onSearch={(value) => list.setSearchValue(value)}
        />

        <div className='flex flex-col sm:flex-row gap-3'>
          <Select
            size='large'
            className='min-w-[160px]'
            value={activeStatus}
            onChange={(value) =>
              updateParams({ status: value === "all" ? null : value, page: "1" })
            }
            options={STATUS_OPTIONS}
          />
          <Select
            size='large'
            className='min-w-[200px]'
            value={sortParam}
            onChange={(value) => updateParams({ sort: value, page: "1" })}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      <div className='border border-[#FFFFFF33]/[0.2] rounded-xl'>
        <ListState
          isLoading={isLoading}
          isError={isError}
          error={error}
          isEmpty={products.length === 0}
          search={list.search}
          emptyText='No products found'
          onRetry={refetch}
          onClearSearch={list.clearSearch}
        >
          <DataTable
            columns={columns}
            data={products.map((item) => ({ ...item, id: item._id }))}
            loading={isFetching}
            pagination={false}
          />
          {meta.total > 0 && (
            <div className='px-2 pb-3'>
              <PaginationSection
                total={meta.total}
                current={meta.page}
                pageSize={meta.limit}
              />
            </div>
          )}
        </ListState>
      </div>

      <DeleteConfirmModal
        open={Boolean(del.target)}
        title='Delete product'
        message={`Delete product '${del.target?.name ?? ""}'? Only this product will be removed.`}
        loading={del.isDeleting}
        onCancel={del.cancel}
        onConfirm={del.confirm}
      />

      <ProductDetailsDrawer
        open={drawerOpen}
        productId={selectedId}
        onClose={closeDrawer}
        onChanged={refetch}
      />
    </div>
  );
}
