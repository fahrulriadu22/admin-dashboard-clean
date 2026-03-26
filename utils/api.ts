// API utility functions for data fetching

export interface ApiResponse<T> {
   success: boolean;
   data: T;
   pagination?: {
      page: number;
      limit: number;
      totalCount: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
   };
   summary?: {
      totalOrders?: number;
      totalUsers?: number;
      totalPackages?: number;
      totalTopups?: number;
      totalRevenue?: number;
      successRate?: number;
      averageTopupAmount?: number;
      completedTopups?: number;
      failedTopups?: number;
      statusBreakdown?: {
         completed: number;
         pending: number;
         failed: number;
      };
   };
   error?: string;
}

export interface Order {
   id: string;
   orderNo: string;
   txId: string;
   amount: number;
   status: "COMPLETED" | "PENDING" | "FAILED";
   paymentMethod: string;
   createdAt: string;
   updatedAt: string;
   user: {
      name: string;
      username: string;
   };
   package: {
      code: string;
      name: string;
      countryCode: string;
   };
}

export interface User {
   id: string;
   username: string;
   fullName: string;
   telegramId: string;
   photoUrl?: string;
   balance:
      | number
      | {
           id: string;
           amount: number;
           createdAt: string;
           updatedAt: string;
        };
   isActive: boolean;
   createdAt: string;
   updatedAt: string;
}

export interface OrdersParams {
   page?: number;
   limit?: number;
   search?: string;
   status?: string;
}

export interface UsersParams {
   page?: number;
   limit?: number;
   search?: string;
}

export interface Topup {
   id: string;
   referenceId: string;
   telegramId: string;
   user: {
      id: string;
      telegramId: string;
      username: string;
      fullName: string;
      photoUrl?: string;
      languageCode: string;
   };
   payerEmail: string;
   amount: number;
   paymentMethod: string;
   status: "PENDING" | "COMPLETED" | "FAILED";
   paymentType: string;
   orderNo: string;
   createdAt: string;
   updatedAt: string;
}

export interface TopupsParams {
   page?: number;
   limit?: number;
   search?: string;
   status?: string;
   paymentMethod?: string;
}

// Dashboard data interfaces
export interface DashboardData {
   dateRange: {
      startDate: string;
      endDate: string;
      days: number;
   };
   summary: {
      totalOrders: number;
      totalRevenue: number;
      averageOrderValue: number;
      packagesSold: number;
      totalTopups: number;
      topupRevenue: number;
      averageTopupValue: number;
      orderSuccessRate: number;
      topupSuccessRate: number;
   };
   dailyTopupData: Array<{
      date: string;
      amount: number;
      count: number;
   }>;
}

export interface DashboardResponse {
   success: boolean;
   data: DashboardData;
}

// Fetch orders from the API
export async function fetchOrders(
   params: OrdersParams = {}
): Promise<ApiResponse<Order[]>> {
   const searchParams = new URLSearchParams();

   if (params.page) searchParams.set("page", params.page.toString());
   if (params.limit) searchParams.set("limit", params.limit.toString());
   if (params.search) searchParams.set("search", params.search);
   if (params.status) searchParams.set("status", params.status);

   const response = await fetch(`/api/data/orders?${searchParams}`);

   if (!response.ok) {
      throw new Error(`Failed to fetch orders: ${response.statusText}`);
   }

   return response.json();
}

// Fetch users from the API
export async function fetchUsers(
   params: UsersParams = {}
): Promise<ApiResponse<User[]>> {
   const searchParams = new URLSearchParams();

   if (params.page) searchParams.set("page", params.page.toString());
   if (params.limit) searchParams.set("limit", params.limit.toString());
   if (params.search) searchParams.set("search", params.search);

   const response = await fetch(`/api/data/users?${searchParams}`);

   if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.statusText}`);
   }

   return response.json();
}

// Fetch topups from the API
export async function fetchTopups(
   params: TopupsParams = {}
): Promise<ApiResponse<Topup[]>> {
   const searchParams = new URLSearchParams();

   if (params.page) searchParams.set("page", params.page.toString());
   if (params.limit) searchParams.set("limit", params.limit.toString());
   if (params.search) searchParams.set("search", params.search);
   if (params.status) searchParams.set("status", params.status);
   if (params.paymentMethod)
      searchParams.set("paymentMethod", params.paymentMethod);

   const response = await fetch(`/api/data/topups?${searchParams}`);

   if (!response.ok) {
      throw new Error(`Failed to fetch topups: ${response.statusText}`);
   }

   return response.json();
}

// Fetch dashboard data from the API
export async function fetchDashboard(): Promise<DashboardResponse> {
   const response = await fetch("/api/data/dashboard");

   if (!response.ok) {
      throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
   }

   return response.json();
}
