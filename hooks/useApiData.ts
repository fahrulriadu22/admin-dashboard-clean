import { useState, useEffect, useCallback, useMemo } from "react";
import {
   fetchOrders,
   fetchUsers,
   fetchTopups,
   OrdersParams,
   UsersParams,
   TopupsParams,
   Order,
   User,
   Topup,
   ApiResponse,
} from "../utils/api";

// Hook for fetching orders data
export function useOrders(params: OrdersParams = {}) {
   const [data, setData] = useState<Order[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [pagination, setPagination] =
      useState<ApiResponse<Order[]>["pagination"]>(null);
   const [summary, setSummary] =
      useState<ApiResponse<Order[]>["summary"]>(null);

   // Memoize params to prevent infinite re-renders
   const memoizedParams = useMemo(
      () => params,
      [params.page, params.limit, params.search, params.status]
   );

   const refetch = useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
         const response = await fetchOrders(memoizedParams);
         setData(response.data);
         setPagination(response.pagination || null);
         setSummary(response.summary || null);
      } catch (err) {
         setError(
            err instanceof Error ? err.message : "Failed to fetch orders"
         );
      } finally {
         setLoading(false);
      }
   }, [memoizedParams]);

   useEffect(() => {
      refetch();
   }, [refetch]);

   return {
      data,
      loading,
      error,
      pagination,
      summary,
      refetch,
   };
}

// Hook for fetching users data
export function useUsers(params: UsersParams = {}) {
   const [data, setData] = useState<User[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [pagination, setPagination] =
      useState<ApiResponse<User[]>["pagination"]>(null);

   // Memoize params to prevent infinite re-renders
   const memoizedParams = useMemo(
      () => params,
      [params.page, params.limit, params.search]
   );

   const refetch = useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
         const response = await fetchUsers(memoizedParams);
         setData(response.data);
         setPagination(response.pagination || null);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to fetch users");
      } finally {
         setLoading(false);
      }
   }, [memoizedParams]);

   useEffect(() => {
      refetch();
   }, [refetch]);

   return {
      data,
      loading,
      error,
      pagination,
      refetch,
   };
}

// Hook for fetching topups data
export function useTopups(params: TopupsParams = {}) {
   const [data, setData] = useState<Topup[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [pagination, setPagination] =
      useState<ApiResponse<Topup[]>["pagination"]>(null);
   const [summary, setSummary] =
      useState<ApiResponse<Topup[]>["summary"]>(null);

   // Memoize params to prevent infinite re-renders
   const memoizedParams = useMemo(
      () => params,
      [
         params.page,
         params.limit,
         params.search,
         params.status,
         params.paymentMethod,
      ]
   );

   const refetch = useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
         const response = await fetchTopups(memoizedParams);
         setData(response.data);
         setPagination(response.pagination || null);
         setSummary(response.summary || null);
      } catch (err) {
         setError(
            err instanceof Error ? err.message : "Failed to fetch topups"
         );
      } finally {
         setLoading(false);
      }
   }, [memoizedParams]);

   useEffect(() => {
      refetch();
   }, [refetch]);

   return {
      data,
      loading,
      error,
      pagination,
      summary,
      refetch,
   };
}
