"use client";

import {
  useGetBusinessVisibilityQuery,
  useUpdateBusinessVisibilityMutation,
} from "@/redux/api/businessesApi";
import { handleApiError } from "@/utils/handleApiError";
import { Popconfirm, Skeleton, Switch } from "antd";
import { EyeOff } from "lucide-react";
import { toast } from "sonner";
import { pluralBusinesses } from "./shared";

/**
 * App-wide switch: hide businesses whose owner has no active subscription
 * (or is blocked/deleted). Off by default, so demo businesses stay visible
 * while the app is being tested. Hiding never deletes anything.
 */
export default function BusinessVisibilityCard() {
  const { data, isLoading, isError } = useGetBusinessVisibilityQuery();
  const [updateVisibility, { isLoading: isUpdating }] = useUpdateBusinessVisibilityMutation();

  if (isLoading) {
    return (
      <div className='border border-[#FFFFFF33]/[0.2] rounded-xl p-4'>
        <Skeleton active paragraph={{ rows: 1 }} />
      </div>
    );
  }

  // Until the backend serves this endpoint, show nothing rather than a broken control.
  const settings = data?.data;
  if (isError || !settings) return null;

  const hide = settings.hideInactiveOwners;
  const inactive = settings.counts?.ownerInactive ?? 0;
  const inactiveText = pluralBusinesses(inactive);

  const description = hide
    ? inactive > 0
      ? `On: ${inactiveText} whose owner has no active subscription ${inactive === 1 ? "is" : "are"} hidden from the app. Nothing is deleted: a business comes back as soon as its owner renews, or when you turn this off.`
      : "On: every business owner has an active subscription right now, so nothing is hidden. Businesses will hide automatically when an owner's subscription ends."
    : inactive > 0
      ? `Off: the app shows every active business, including ${inactiveText} whose owner has no active subscription (for example demo accounts). Turn this on when testing is over to hide them. Nothing is deleted.`
      : "Off: the app shows every active business. Every business owner has an active subscription right now.";

  const handleChange = async (next: boolean) => {
    try {
      const res = await updateVisibility({ hideInactiveOwners: next }).unwrap();
      toast.success(
        res?.message ||
          (next
            ? "Businesses of inactive accounts are now hidden in the app"
            : "Businesses of inactive accounts are shown in the app again"),
      );
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <div className='border border-[#FFFFFF33]/[0.2] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
      <div className='flex gap-3'>
        <EyeOff size={20} className='shrink-0 mt-0.5 text-[#93A4B0]' />
        <div className='space-y-1'>
          <h5 className='text-base font-semibold text-[#cad1d6]'>
            Hide businesses of inactive accounts
          </h5>
          <p className='text-sm text-[#93A4B0] max-w-3xl'>{description}</p>
        </div>
      </div>

      <Popconfirm
        title={
          hide
            ? "Show businesses of inactive accounts again?"
            : "Hide businesses of inactive accounts?"
        }
        description={
          <p className='max-w-xs'>
            {hide
              ? "Every active business will show in the app again, whatever its owner's subscription."
              : `${inactive > 0 ? `${inactiveText} will disappear from the app straight away, including demo businesses testers may be using.` : "Businesses will disappear from the app as soon as their owner's subscription ends."} Nothing is deleted; turn this off to show them again.`}
          </p>
        }
        onConfirm={() => handleChange(!hide)}
        okText={hide ? "Show them" : "Hide them"}
        okButtonProps={{ danger: !hide }}
        cancelText='Cancel'
        disabled={isUpdating}
      >
        <Switch
          checked={hide}
          loading={isUpdating}
          aria-label='Hide businesses of inactive accounts'
        />
      </Popconfirm>
    </div>
  );
}
