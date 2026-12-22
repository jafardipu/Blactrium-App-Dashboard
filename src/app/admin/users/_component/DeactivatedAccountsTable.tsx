"use client";

import { Button, Empty, Input, Skeleton, TableProps, Tag, Tooltip } from "antd";
import { Download, Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import UserDetails from "@/components/(adminDashboard)/user/UserDetails";
import UserAvatar from "@/components/shared/UserAvatar";
import AccountStatus from "@/components/shared/AccountStatus";
import PaginationSection from "@/components/shared/PaginationSection";
import DataTable from "@/utils/DataTable";
import { useUpdateSearchParams } from "@/hooks/useUpdateSearchParams";
import { useDebounced } from "@/redux/hooks";
import { useGetExpiredSubscriptionAccountsQuery } from "@/redux/api/usersApi";
import { TExpiredSubscriptionAccount, TPaginationMeta } from "@/types";
import { formatDate } from "@/lib/utils";
import { firstErrorMessage } from "@/utils/handleApiError";
import { downloadApiFile } from "@/utils/downloadApiFile";

const EXPORT_PATH = "/admin/subscriptions/expired/export";
const EXPORT_FILE_NAME = "deactivated_users_data.xlsx";

const BUSINESS_STATUS_COLORS: Record<string, string> = {
  active: "green",
  approved: "green",
  pending: "gold",
  rejected: "red",
  blocked: "red",
  suspended: "red",
};

const getFullName = (row: TExpiredSubscriptionAccount) =>
  `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim();

const DeactivatedAccountsTable = () => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const updateParams = useUpdateSearchParams();

  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);
  const search = searchParams.get("search") || "";
  const [searchValue, setSearchValue] = useState(search);
  const debouncedSearch = useDebounced({ value: searchValue, delay: 400 });

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  useEffect(() => {
    const nextSearch = String(debouncedSearch).trim();
    if (nextSearch === search) return;

    updateParams({
      search: nextSearch || null,
      page: "1",
    });
  }, [debouncedSearch, search, updateParams]);

  const { data, isLoading, isFetching, isError, error } =
    useGetExpiredSubscriptionAccountsQuery({
      page,
      limit,
      ...(search ? { search } : {}),
    });

  const rows = (data?.data ?? []) as TExpiredSubscriptionAccount[];
  const meta = data?.meta as TPaginationMeta | undefined;

  // The export ignores search/pagination: it always downloads every deactivated account.
  const [isExporting, setIsExporting] = useState(false);
  const exportingRef = useRef(false);

  const handleExport = async () => {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setIsExporting(true);
    try {
      const fileName = await downloadApiFile(EXPORT_PATH, EXPORT_FILE_NAME);
      toast.success(`Downloaded ${fileName}`);
    } catch (err) {
      toast.error(firstErrorMessage(err));
    } finally {
      exportingRef.current = false;
      setIsExporting(false);
    }
  };

  const columns: TableProps<TExpiredSubscriptionAccount>["columns"] = [
    {
      title: "User",
      dataIndex: "firstName",
      render: (_text, record) => {
        const fullName = getFullName(record);

        return (
          <div className='flex items-center gap-x-3'>
            <UserAvatar src={record.avatar} name={fullName || "User"} />
            <p className='font-bold'>{fullName || "Unknown User"}</p>
          </div>
        );
      },
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Role",
      dataIndex: "role",
      render: (role: string) => (
        <span className='capitalize'>{role ? role.replace(/-/g, " ") : "-"}</span>
      ),
    },
    {
      title: "Business",
      dataIndex: "businessProfile",
      render: (_text, record) => {
        const business = record.businessProfile;
        if (!business) return <span className='text-[#93A4B0]'>—</span>;

        return (
          <div className='flex items-center gap-2'>
            <span>{business.businessName}</span>
            {business.status ? (
              <Tag
                color={BUSINESS_STATUS_COLORS[business.status.toLowerCase()] ?? "default"}
                className='!m-0 capitalize'
              >
                {business.status}
              </Tag>
            ) : null}
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "accountStatus",
      render: (_text, record) => (
        <AccountStatus
          user={{
            status: record.accountStatus,
            subscriptionStatus: record.subscriptionStatus,
            deactivationReason: record.deactivationReason,
            deactivatedAt: record.deactivatedAt,
          }}
        />
      ),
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
    {
      title: "Platform",
      dataIndex: "subscription",
      render: (_text, record) => (
        <span className='capitalize'>{record.subscription?.platform || "-"}</span>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_text, record) => (
        <div className='bg-[#FA86001A] p-1 rounded-full w-fit'>
          <Eye
            size={22}
            color='#78C0A8'
            onClick={() => setSelectedUserId(record.id)}
            className='cursor-pointer rounded-full'
          />
        </div>
      ),
    },
  ];

  return (
    <div className='border border-[#FFFFFF33]/[0.2] rounded-t-xl'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between py-2 px-2 gap-3'>
        <div>
          <h4 className='text-xl font-semibold text-[#cad1d6]'>
            Deactivated (subscription expired)
          </h4>
          <p className='text-sm text-[#93A4B0]'>
            These accounts are deactivated because their subscription expired.
            Business features stay locked until they renew.
          </p>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <Input.Search
            placeholder='Search name, email, business or plan'
            size='large'
            className='max-w-[320px]'
            allowClear
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={(value) => setSearchValue(value)}
          />
          <Tooltip title='Downloads all deactivated accounts. The current search is not applied.'>
            <Button
              size='large'
              icon={<Download size={16} />}
              loading={isExporting}
              disabled={isExporting}
              onClick={handleExport}
            >
              {isExporting ? "Preparing export…" : "Export to Excel"}
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className='rounded-2xl'>
        {isLoading ? (
          <div className='p-4 space-y-3'>
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} active avatar paragraph={{ rows: 1 }} />
            ))}
          </div>
        ) : isError ? (
          <div className='py-10'>
            <Empty description={firstErrorMessage(error)} />
          </div>
        ) : rows.length === 0 ? (
          <div className='py-10'>
            <Empty description='No accounts are deactivated by an expired subscription.' />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={rows}
              loading={isFetching}
              pagination={false}
            />
            {meta && meta.total > 0 ? (
              <div className='px-2 pb-3'>
                <PaginationSection
                  total={meta.total}
                  current={meta.page || page}
                  pageSize={meta.limit || limit}
                />
              </div>
            ) : null}
          </>
        )}
      </div>

      <UserDetails
        open={Boolean(selectedUserId)}
        setOpen={(value) => {
          if (!value) setSelectedUserId(null);
        }}
        userId={selectedUserId}
      />
    </div>
  );
};

export default DeactivatedAccountsTable;
