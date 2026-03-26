import { NextRequest, NextResponse } from "next/server";

const EXTERNAL_API_BASE_URL = process.env.API_URL || "http://localhost:3001";

export async function GET(request: NextRequest) {
   try {
      const { searchParams } = new URL(request.url);
      const page = searchParams.get("page") || "1";
      const limit = searchParams.get("limit") || "10";
      const search = searchParams.get("search") || "";
      const status = searchParams.get("status") || "";
      const paymentMethod = searchParams.get("paymentMethod") || "";

      // Build query parameters for external API
      const queryParams = new URLSearchParams({
         page,
         limit,
         ...(search && { search }),
         ...(status && { status }),
         ...(paymentMethod && { paymentMethod }),
      });

      const apiKey = process.env.DATA_API_KEY;
      if (!apiKey) {
         return NextResponse.json(
            { error: "API key not configured" },
            { status: 500 }
         );
      }

      const response = await fetch(
         `${EXTERNAL_API_BASE_URL}/api/data/topups?${queryParams}`,
         {
            method: "GET",
            headers: {
               "X-API-Key": apiKey,
               "Content-Type": "application/json",
            },
         }
      );

      if (!response.ok) {
         const errorText = await response.text();
         console.error("External API error:", response.status, errorText);
         return NextResponse.json(
            { error: "Failed to fetch topups data" },
            { status: response.status }
         );
      }

      const data = await response.json();

      // Transform the response to match our expected structure
      if (data.success && data.data) {
         return NextResponse.json({
            success: true,
            data: data.data.topups || [],
            pagination: data.data.pagination || null,
            summary: data.data.summary || null,
         });
      }

      return NextResponse.json(data);
   } catch (error) {
      console.error("Error fetching topups:", error);
      return NextResponse.json(
         { error: "Internal server error" },
         { status: 500 }
      );
   }
}
