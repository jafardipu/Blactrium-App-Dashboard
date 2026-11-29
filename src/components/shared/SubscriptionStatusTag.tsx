import { Tag } from "antd";

const STATUS_COLORS: Record<string, string> = {
  active: "green",
  trial: "blue",
  grace_period: "gold",
  billing_issue: "orange",
  cancelled: "default",
  expired: "red",
};

export const formatStatusLabel = (status?: string | null) =>
  status
    ? status
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "";

const SubscriptionStatusTag = ({ status }: { status?: string | null }) => {
  if (!status) return null;

  return (
    <Tag color={STATUS_COLORS[status] ?? "default"} className='!m-0'>
      {formatStatusLabel(status)}
    </Tag>
  );
};

export default SubscriptionStatusTag;
