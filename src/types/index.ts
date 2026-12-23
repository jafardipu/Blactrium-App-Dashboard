export type TInstrumentsData = {
  name: string;
  image: string;
};

export type TProduct = {
  id: number;
  name: string;
  category: string;
  price: number;
  sales: number;
  imageUrl: string;
};

export type TActivityItem = {
  id: string;
  type: "order" | "shipped" | "product" | "favorited" | "rated" | "discount" | "inquiry";
  activity: string;
  order_id?: string;
  product?: string;
  time_ago: string;
  details: string;
  color: string;
  icon: string;
};

import { JwtPayload } from "jwt-decode";

export type TMeta = {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

export type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string;
  data: T;
  meta?: TMeta;
};
export type TUserRole = "ADMIN" | "USER";

export type TTokenUser = { email: string; role: TUserRole; id: string } & JwtPayload;
export type TUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  profilePicture: string;
  isDelete: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  phoneNumber: string;
  loginCount: number;
  about: null | string;
  dealCount: number;
  salesCount: number;
  monthlyTarget: number;
  dealClosedCount: number;
  league: null | any;
  commission: number;
  monthlyTargetPercentage: number;
  avgDealAmount: number;
  rank: number;
  fcmToken?: string;
  myAchievements: TAchievement[];
  _count: {
    notifications: number;
  };
};

export type TMetaCount = {
  totalActiveUsers: number;
  totalUser: number;
  totalCloser: number;
  totalClient: number;
  totalRevenue: number;
  totalDealClosed: number;
  totalCommissionPaid: number;
  totalRevenueWithPaidCommission: number;
};

export interface TCloser {
  id: string;
  clientId: string;
  userId: string;
  proposition: string;
  dealDate: string;
  status: string;
  amount: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  client: TClient;
  closerDocuments: CloserDocument[];
  user: User;
}

export interface TClient {
  id: string;
  name: string;
  offer: string;
  userId: string;
  targetAudience: string;
  contact: string;
  location: string;
  revenueTarget: number;
  commissionRate: number;
  createdAt: string;
  updatedAt: string;
  user?: User;
  closer?: TCloser;
}

export interface CloserDocument {
  id: string;
  closerId: string;
  document: string;
  path: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  profilePicture: string;
  about: string;
  registeredId: string;
}

//export type TBadges = {
//  currentBadge: TBadge | null;
//  upComingBadge: TBadge | null;
//  progressToNext: number;
//  data: TBadge[];
//};

//export type TBadge = {
//  id: string;
//  name: string;
//  dealCount: number;
//  description: string;
//  icon: string;
//  iconPath: string;
//  createdAt: string;
//  updatedAt: string;
//};

//export type TLeague = {
//  id: string;
//  name: string;
//  dealAmount: number;
//  description: string;
//  createdAt: string;
//  updatedAt: string;
//};

export type TSettings = {
  id: string;
  privacy: string;
  terms: string;
  about: string;
};

export type TLegalContentType = "privacy" | "terms" | "about" | "mission";

export type TFaqStatus = "active" | "inactive";

export type TFaq = {
  _id: string;
  question: string;
  answer: string;
  status: TFaqStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type TLegal = {
  _id: string;
  contentType: TLegalContentType;
  title: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
};

export type TNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  data: any;
  link: null | string;
  isRead: false;
  createdAt: string;
  updatedAt: string;
};

export type TAchievement = {
  id: string;
  userId: string;
  achievementId: string;
  createdAt: string;
  updatedAt: string;
  achievement: {
    id: string;
    name: string;
    salesCount: number;
    dealCount: number;
    revenue: number;
    createdAt: string;
    updatedAt: string;
  };
};

export interface TPrize {
  id: string;
  name: string;
  month: number;
  year: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  entries: Entry[];
}

export type TSinglePrizeData = {
  id: string;
  name: string;
  month: number;
  year: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  entries: Entry[];

  topUsers: {
    id: string;
    name: string;
    profilePicture: string;
    salesCount: number;
    dealCount: number;
    dealClosedCount: number;
  }[];
};

export interface Entry {
  id: string;
  rank: number;
  name: string;
  icon: string;
  prizeId: string;
  createdAt: string;
  updatedAt: string;
}

export type TPromotion = {
  id: string;
  title: string;
  emails: string[];
  datetime: string;
  message: string;
  isTrigger: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TCurrencyEarning = {
  currency: string;
  amount: number;
  productSales?: number;
};

export type TEarningStats = {
  feePercent?: number;
  byCurrency?: Array<{
    currency: string;
    productSales: number;
    productEarnings: number;
    subscriptionEarnings: number;
    totalEarnings: number;
    orderCount: number;
  }>;
  productEarningsByCurrency?: TCurrencyEarning[];
  subscriptionEarningsByCurrency?: TCurrencyEarning[];
  totalProductSales?: number;
  subscriptionEarning?: number;
  primaryCurrency?: string;
};

export type TSubscriptionEarning = {
  _id: string;
  id: string;
  currency?: string;
  name: string;
  accountType?: string;
  planTier?: string;
  planName?: string;
  purchaseDate?: string;
  expireDate?: string;
  transactionDate?: string;
  paymentStatus?: string;
  status?: string;
  amount?: number;
  transactionAmount?: number;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string | null;
    role?: string;
    accountStatus?: string;
    avatar?: string | null;
  };
};

export type TComplainType = "event" | "profile" | "product";
export type TComplainStatus = "pending" | "reviewed" | "resolved" | "dismissed";

export type TComplain = {
  _id: string;
  type: TComplainType;
  targetId?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message: string;
  status: TComplainStatus;
  adminNote?: string | null;
  userId?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
    accountStatus: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type TReportStatus = "pending" | "reviewed" | "resolved" | "dismissed";
export type TReportItemType = "product" | "business" | "business-profile";

export type TReportPerson = {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
} | null;

export type TReport = {
  _id: string;
  itemType: TReportItemType;
  reason: string;
  status: TReportStatus;
  adminNote?: string | null;
  createdAt: string;
  updatedAt: string;
  reporterId?: TReportPerson;
  reviewId?: {
    _id: string;
    targetId?: string;
    rating?: number;
    text?: string | null;
    image?: string | null;
    isAnonymous?: boolean;
    createdAt?: string;
    userId?: TReportPerson;
  } | null;
  target?: {
    _id: string;
    type?: "product" | "business" | "business-profile" | "shop" | null;
    name?: string | null;
  } | null;
};

export type TAdminProductStatus = "active" | "inactive";

export type TAdminProduct = {
  _id: string;
  productName: string;
  productImage?: string | null;
  productDescription?: string | null;
  productCategory?: string | null;
  priceDetails?: { price: number; currency: string } | null;
  discount?: number;
  shippingCost?: number;
  stock?: number;
  color?: string[];
  size?: string[];
  material?: string | null;
  brand?: string | null;
  condition?: string | null;
  weight?: string | number | null;
  dimensions?: string | null;
  tags?: string[];
  attributes?: Array<{ name: string; value: string }>;
  location?: {
    address?: string[];
    city?: string | null;
    state?: string | null;
    country?: string | null;
    zip?: string | null;
    lat?: number | null;
    lng?: number | null;
  } | null;
  status: TAdminProductStatus;
  createdAt?: string;
  updatedAt?: string;
  merchantShopId?: {
    _id: string;
    shopName?: string;
    logo?: string | null;
  } | null;
  businessProfileId?: {
    _id: string;
    businessName?: string;
    status?: string;
  } | null;
  userId?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    accountStatus?: string;
  } | null;
  category?: {
    _id?: string | null;
    name?: string | null;
  } | null;
  pricing?: {
    originalPrice?: number;
    discount?: number;
    effectivePrice?: number;
    currency?: string;
  };
  totalReviews?: number;
  averageRating?: number;
  stats?: {
    favoritesCount?: number;
    inCartsCount?: number;
    ordersCount?: number;
    openOrdersCount?: number;
    unitsSold?: number;
    revenue?: number;
  };
};

export type TCommissionEarning = {
  id: string;
  productId: string;
  currency: string;
  productName: string;
  productImage?: string | null;
  price: number;
  totalSales: number;
  totalEarnings: number;
  orderCount?: number;
  transactionDate?: string;
  paymentStatus?: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
};

export type TDashboardOverview = {
  totalActiveUsers: number;
  totalBusinesses: number;
  expiredSubscriptionAccounts?: number;
  productEarningsByCurrency?: TCurrencyEarning[];
  subscriptionEarningsByCurrency?: TCurrencyEarning[];
  feePercent?: number;
  totalEarning?: number;
  primaryCurrency?: string;
};

export type TDashboardCategory = {
  _id: string;
  categoryName: string;
  categoryImage: string;
  subCategoryCount: number;
};

export type TSubscribeEmail = {
  _id: string;
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  subscribedAt: string;
  status: string;
  avatar?: string | null;
};

export type TDashboardNewUser = {
  _id: string;
  id: string;
  firstName: string;
  lastName: string;
  joinDate: string;
  status: string;
  avatar: string;
  subscriptionStatus?: TAdminSubscriptionStatus | string | null;
  deactivationReason?: "subscription_expired" | string | null;
  deactivatedAt?: string | null;
};

export type TDashboardData = {
  overview: TDashboardOverview;
  platformAnalytics: number[];
  categoryList: TDashboardCategory[];
  newUsers: TDashboardNewUser[];
  expiredSubscriptionAccounts?: TExpiredSubscriptionAccount[];
};

export type TProductCategory = {
  _id: string;
  id?: string;
  categoryName: string;
  status?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type TAdminSubscriptionStatus =
  | "active"
  | "trial"
  | "grace_period"
  | "billing_issue"
  | "cancelled"
  | "expired"
  | null;

export type TAdminUserSubscription = {
  id: string;
  status: Exclude<TAdminSubscriptionStatus, null> | string;
  planName?: string | null;
  planTier?: string | null;
  isTrial?: boolean;
  willRenew?: boolean;
  platform?: string | null;
  purchasedAt?: string | null;
  expiresAt?: string | null;
  maxBusinessAllowed?: number | null;
  /** Where it came from: app_store, play_store, promotional (RevenueCat grant), stripe, ... */
  store?: string | null;
  /** A sandbox / test-store purchase, not a real payment. */
  isSandbox?: boolean | null;
};

/** Row from GET /admin/subscriptions/expired and dashboard `expiredSubscriptionAccounts`. */
export type TExpiredSubscriptionAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  accountStatus: string;
  role: string;
  avatar?: string | null;
  subscriptionStatus: "expired";
  planTier?: string | null;
  subscriptionExpiresAt?: string | null;
  deactivationReason: "subscription_expired" | null;
  deactivatedAt?: string | null;
  businessProfile: {
    id: string;
    businessName: string;
    status?: string | null;
    avatar?: string | null;
  } | null;
  subscription: TAdminUserSubscription | null;
};

export type TPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TAdminUser = {
  _id: string;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  joinDate: string;
  status: string;
  avatar?: string | null;
  subscriptionStatus?: TAdminSubscriptionStatus | string | null;
  planTier?: string | null;
  subscriptionExpiresAt?: string | null;
  deactivationReason?: "subscription_expired" | string | null;
  deactivatedAt?: string | null;
};

export type TAdminProfile = {
  _id: string;
  firstName: string;
  lastName: string;
  businessName?: string | null;
  email: string;
  phone?: string | null;
  profileAvatar?: string | null;
  profileCover?: string | null;
  countryId?: {
    _id: string;
    countryName: string;
    countryCode: string;
    status: boolean;
  } | null;
  interest?: string[];
  role: string;
  businessProfileStatus?: string;
  businessProfileId?: string | null;
  subscribeToEmails?: boolean;
  isSubscribe?: boolean;
  isSubscribed?: boolean;
  emailUpdates?: boolean;
  fcmToken?: string | null;
};

/** Sign-up audiences; each country is enabled/disabled per audience independently. */
export type TCountryAudience = "user" | "business-owner";

export type TCountry = {
  _id: string;
  countryName: string;
  countryCode: string;
  status: boolean;
  role?: string[];
  flag?: string | null;
  enabledForUsers?: boolean;
  enabledForBusinessOwners?: boolean;
  /** Only present when the list is requested with `audience`: enabled for that audience. */
  enabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type TCountryListMeta = TPaginationMeta & {
  audience: TCountryAudience;
  /** Respects `search` but not the `enabled` filter. */
  counts: { all: number; enabled: number; disabled: number };
};

export type TCategory = {
  _id: string;
  categoryName: string;
  categoryImage: string;
  isPopular?: boolean;
  status?: boolean;
  subCategoryCount?: number;
  businessCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type TSubCategory = {
  _id: string;
  categoryId: {
    _id: string;
    categoryName: string;
  };
  subCategoryName: string;
  status: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type TAdminUserSocialLink = {
  platform: string;
  url: string;
};

export type TAdminUserDetails = {
  _id?: string;
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone?: string | null;
  contactNumber?: string | null;
  role: string;
  status: string;
  avatar?: string | null;
  isVerified?: boolean;
  isLegalTermsAccepted?: boolean;
  isBusinessProfileSetup?: boolean;
  subscribeToEmails?: boolean;
  businessOwnerType?: string | null;
  dateOfJoin?: string;
  subscriptionStatus?: TAdminSubscriptionStatus | string | null;
  planTier?: string | null;
  subscriptionExpiresAt?: string | null;
  /**
   * When the backend last re-checked this account with RevenueCat; null if never.
   * Its presence means POST /admin/users/:id/subscription/refresh is available.
   */
  subscriptionLastCheckedAt?: string | null;
  deactivationReason?: "subscription_expired" | string | null;
  deactivatedAt?: string | null;
  country?: {
    id: string;
    name: string;
    code: string;
    flag?: string;
  } | null;
  socialLinks?: TAdminUserSocialLink[];
  profile?: {
    profileCover?: string | null;
    tagLine?: string | null;
    bio?: string | null;
    interest?: string[];
    location?: {
      lat?: number | null;
      lng?: number | null;
    };
  } | null;
  businessProfile?: {
    id: string;
    businessName: string;
    businessOwnerType?: string;
    businessType?: string;
    category?: string;
    subCategory?: string;
    phone?: string;
    website?: string;
    tagLine?: string | null;
    bio?: string | null;
    status?: string;
    socialLinks?: TAdminUserSocialLink[];
    location?: {
      lat?: number | null;
      lng?: number | null;
      address?: string[];
      country?: string;
    };
    avatar?: string | null;
    cover?: string | null;
  } | null;
  merchant?: unknown;
  subscription?: TAdminUserSubscription | null;
};

/** Owner summary embedded in business and shop rows. */
export type TOwnerSummary = {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
} | null;

/** Row from GET /admin/businesses: one per owner's BusinessProfile. */
export type TAdminBusiness = {
  _id: string;
  businessName: string;
  logo?: string | null;
  avatar?: string | null;
  businessType?: string | null;
  category?: { _id?: string | null; name?: string | null } | null;
  status?: string | null;
  owner?: TOwnerSummary;
  /** Flat owner fields, if the API sends them instead of `owner`. */
  ownerName?: string | null;
  ownerEmail?: string | null;
  /** Directory listings under this profile (plan-limited, e.g. up to 10 on Pro). */
  listingCount?: number;
  /** An owner has at most one shop, so this is 0 or 1. */
  shopCount?: number;
  productCount?: number;
  createdAt?: string;
  /** Whether the app shows this business right now. */
  visibleInApp?: boolean;
  /** Why the owner counts as inactive; null when the owner has an active subscription. */
  ownerInactiveReason?: TOwnerInactiveReason | null;
};

/**
 * Why a business owner counts as inactive for app visibility:
 * no subscription bought, subscription expired, or the account was blocked,
 * deleted or is missing.
 */
export type TOwnerInactiveReason =
  | "no_subscription"
  | "subscription_expired"
  | "blocked"
  | "deleted"
  | "missing";

/** GET /admin/business-visibility */
export type TBusinessVisibility = {
  /** When true, the app hides businesses whose owner is inactive. Off by default. */
  hideInactiveOwners: boolean;
  updatedAt?: string | null;
  counts?: {
    /** Business profiles that are not deleted. */
    total: number;
    /** Of those, how many have an inactive owner. */
    ownerInactive: number;
    /** Of those, how many the app hides right now. */
    hidden: number;
  };
};

/** Row from GET /admin/shops. */
export type TAdminShop = {
  _id: string;
  shopName: string;
  logo?: string | null;
  shopType?: string | null;
  status?: string | null;
  businessProfile?: { _id: string; businessName?: string | null } | null;
  owner?: TOwnerSummary;
  ownerName?: string | null;
  ownerEmail?: string | null;
  productCount?: number;
  createdAt?: string;
};

export type TReviewTargetType = "product" | "business" | "business-profile" | "shop";

/** Row from GET /admin/reviews. */
export type TAdminReview = {
  _id: string;
  rating: number;
  text?: string | null;
  image?: string | null;
  isAnonymous?: boolean;
  createdAt: string;
  reviewer?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    avatar?: string | null;
  } | null;
  target?: {
    _id: string;
    type?: TReviewTargetType | null;
    name?: string | null;
  } | null;
  replyCount?: number;
  /** Reports on this review that are still pending. */
  pendingReportCount?: number;
};
