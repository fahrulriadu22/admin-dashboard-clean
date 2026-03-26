import { NextRequest, NextResponse } from "next/server";
import { PolarService } from "@/lib/polar";

export async function POST(req: NextRequest) {
  try {
    console.log("=== GENERATE POLAR LINKS START ===");
    const body = await req.json();
    console.log("Request body:", body);
    
    const { productId } = body;

    if (!productId) {
      console.log("❌ Product ID missing");
      return NextResponse.json(
        { error: "Product ID required" },
        { status: 400 }
      );
    }

    console.log("✅ Product ID received:", productId);
    
    const polar = new PolarService();
    const results = await polar.syncAllPackages(productId);

    return NextResponse.json({
      success: true,
      message: `Generated links for ${results.filter(r => r.success).length} packages`,
      results,
    });
  } catch (error) {
    console.error("❌ Generate Polar links error:", error);
    return NextResponse.json(
      { error: "Failed to generate links" },
      { status: 500 }
    );
  } finally {
    console.log("=== GENERATE POLAR LINKS END ===");
  }
}
