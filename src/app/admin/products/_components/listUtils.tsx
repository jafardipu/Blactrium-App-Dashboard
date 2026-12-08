"use client";

import UserAvatar from "@/components/shared/UserAvatar";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { useDebounced } from "@/redux/hooks";
import { firstErrorMessage } from "@/utils/handleApiError";
import { Button, Empty, Modal, Result, Skeleton } from "antd";
import { Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const PAGE_LIMIT = 10;

type ListMeta = {
  page?: number;
  limit?: number;
  total?: number;
  totalDocs?: number;
  totalItems?: number;
  count?: number;
};

type Envelope = {
  data?: unknown;
  meta?: ListMeta;
  pagination?: ListMeta;
};

const pickArray = <T,>(value: unknown): T[] | undefined => {
  if (Array.isArray(value)) return value as T[];
  if (!value || typeof value !== "object") return undefined;
  const inner = value as Record<string, unknown>;
  for (const key of ["data", "result", "items", "docs", "rows"]) {
    if (Array.isArray(inner[key])) return inner[key] as T[];
  }
  return undefined;
};

/**
 * Reads `{ data: [...], meta }` as well as `{ data: { data|result|items|docs: [...], meta|pagination } }`.
 * Rows are shown exactly as returned: no client-side filtering.
 */
export function readList<T>(response: unknown, page: number, limit: number) {
  const body = (response ?? {}) as Envelope;
  const nested =
    body.data && !Array.isArray(body.data) && typeof body.data === "object"
      ? (body.data as Envelope)
      : undefined;
  const items = pickArray<T>(body.data) ?? [];
  const meta = body.meta ?? body.pagination ?? nested?.meta ?? nested?.pagination;
  const total =
    meta?.total ?? meta?.totalDocs ?? meta?.totalItems ?? meta?.count ?? items.length;

  return {
    items,
    meta: {
      page: Number(meta?.page) || page,
      limit: Number(meta?.limit) || limit,
      total: Number(total) || 0,
    },
  };
}

/** Total for a tab title badge, from a `limit=1` request. */
export const readTotal = (response: unknown) =>
  response === undefined ? undefined : readList(response, 1, 1).meta.total;

/** URL-driven page + debounced (400ms) search, shared by the three tabs. */
export function useListParams() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const search = searchParams.get("search") || "";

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

  const queryParams: Record<string, string | number> = { page, limit: PAGE_LIMIT };
  if (search) queryParams.search = search;

  const clearSearch = () => {
    setSearchValue("");
    updateParams({ search: null, page: "1" });
  };

  const goToPage = (nextPage: number) => updateParams({ page: String(nextPage) });

  return {
    page,
    limit: PAGE_LIMIT,
    search,
    queryParams,
    searchValue,
    setSearchValue,
    clearSearch,
    goToPage,
  };
}

type ListStateProps = {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  isEmpty: boolean;
  search: string;
  emptyText: string;
  onRetry: () => void;
  onClearSearch: () => void;
  children: ReactNode;
};

/** Loading / error (with Retry) / empty (with Clear search) / content. 401s are handled in baseApi. */
export function ListState({
  isLoading,
  isError,
  error,
  isEmpty,
  search,
  emptyText,
  onRetry,
  onClearSearch,
  children,
}: ListStateProps) {
  if (isLoading) {
    return (
      <div className='p-4 space-y-3'>
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} active avatar paragraph={{ rows: 1 }} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Result
        status='warning'
        title={<span className='text-white'>Could not load the list</span>}
        subTitle={<span className='text-[#93A4B0]'>{firstErrorMessage(error)}</span>}
        extra={
          <Button type='primary' onClick={onRetry}>
            Retry
          </Button>
        }
      />
    );
  }

  if (isEmpty) {
    return (
      <div className='py-10'>
        <Empty
          description={
            search ? (
              <span>
                No results for &quot;{search}&quot;.{" "}
                <button type='button' className='text-[#FCB806] underline' onClick={onClearSearch}>
                  Clear search
                </button>
              </span>
            ) : (
              emptyText
            )
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}

type DeleteTarget = { id: string; name: string };

type UseDeleteRowOptions = {
  deleteFn: (id: string) => Promise<unknown>;
  successText: string;
  /** Rows on the current page before the delete. */
  rowCount: number;
  page: number;
  goToPage: (page: number) => void;
  refetch: () => unknown;
};

/**
 * Confirm-then-delete flow. On success: toast, then step back a page if the last row
 * of a page > 1 was removed, otherwise refetch. On error: toast the server message
 * and keep the modal open.
 */
export function useDeleteRow({
  deleteFn,
  successText,
  rowCount,
  page,
  goToPage,
  refetch,
}: UseDeleteRowOptions) {
  const [target, setTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const inFlight = useRef(false);

  const confirm = async () => {
    if (!target || inFlight.current) return;
    inFlight.current = true;
    setIsDeleting(true);
    try {
      await deleteFn(target.id);
      toast.success(successText);
      setTarget(null);
      if (rowCount <= 1 && page > 1) {
        goToPage(page - 1);
      } else {
        refetch();
      }
    } catch (error) {
      toast.error(firstErrorMessage(error));
    } finally {
      inFlight.current = false;
      setIsDeleting(false);
    }
  };

  return {
    target,
    isDeleting,
    open: (row: DeleteTarget) => setTarget(row),
    cancel: () => {
      if (!inFlight.current) setTarget(null);
    },
    confirm,
  };
}

type DeleteConfirmModalProps = {
  open: boolean;
  title: string;
  message: ReactNode;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmModal({
  open,
  title,
  message,
  loading,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <Modal
      open={open}
      title={<span className='text-white'>{title}</span>}
      onCancel={onCancel}
      onOk={onConfirm}
      okText='Delete'
      cancelText='Cancel'
      okButtonProps={{ danger: true, loading, disabled: loading }}
      cancelButtonProps={{ disabled: loading }}
      closable={!loading}
      maskClosable={!loading}
      keyboard={!loading}
      centered
      destroyOnClose
    >
      <p className='text-[#e9e6db] py-2'>{message}</p>
    </Modal>
  );
}

export function DeleteButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type='button'
      className='p-1.5 rounded-full bg-[#FF48481A] hover:bg-[#FF484833]'
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Trash2 size={16} color='#FF4848' />
    </button>
  );
}

export function NameCell({ name, image }: { name: string; image?: string | null }) {
  return (
    <div className='flex items-center gap-x-3'>
      <UserAvatar src={image} name={name} />
      <p className='font-bold'>{name}</p>
    </div>
  );
}

type OwnerLike = {
  firstName?: string;
  lastName?: string;
  name?: string;
  fullName?: string;
  email?: string;
} | null;

export const ownerName = (owner?: OwnerLike, fallback?: string | null) =>
  `${owner?.firstName ?? ""} ${owner?.lastName ?? ""}`.trim() ||
  owner?.fullName ||
  owner?.name ||
  fallback ||
  "-";
