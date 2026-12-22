import { Tooltip } from "antd";
import { cn, formatDate } from "@/lib/utils";

export type TAccountStatusSource = {
  status?: string | null;
  subscriptionStatus?: string | null;
  deactivationReason?: string | null;
  deactivatedAt?: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  active: "text-[#4BB54B]",
  blocked: "text-[#FFA36E]",
  deleted: "text-[#FF4848]",
  deactivated: "text-[#FF4848]",
};

/**
 * The account status to show an admin. An account whose subscription expired is
 * "deactivated" even when the API still sends `status: "active"`; the same rule
 * fills the Deactivated tab. Admin actions (blocked, deleted) take precedence.
 */
export const getAccountStatus = (user: TAccountStatusSource) => {
  const status = user.status?.toLowerCase() ?? "";

  if (status === "blocked" || status === "deleted") return status;

  if (
    status === "deactivated" ||
    user.deactivationReason === "subscription_expired" ||
    user.subscriptionStatus?.toLowerCase() === "expired"
  ) {
    return "deactivated";
  }

  return status;
};

const AccountStatus = ({
  user,
  className,
}: {
  user: TAccountStatusSource;
  className?: string;
}) => {
  const status = getAccountStatus(user);

  if (!status) return <span className='text-[#93A4B0]'>—</span>;

  const label = (
    <span className={cn("capitalize font-medium", STATUS_COLORS[status], className)}>
      {status}
    </span>
  );

  if (status !== "deactivated") return label;

  const deactivatedAt = formatDate(user.deactivatedAt);

  return (
    <Tooltip
      title={`Subscription expired${deactivatedAt ? ` on ${deactivatedAt}` : ""}`}
    >
      {label}
    </Tooltip>
  );
};

export default AccountStatus;
