import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { productId, packageCode, price, name } = await req.json();

    // Panggil API Polar
    const response = await fetch("https://api.polar.sh/v1/checkouts/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.POLAR_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        product_id: productId,
        success_url: "https://roamwi.com/payment/success",
        cancel_url: "https://roamwi.com/payment/cancel",
        metadata: {
          package_code: packageCode,
          package_name: name,
          price: price.toString(),
        },
      }),
    });

    const data = await response.json();
    
    // Simpan link ke database
    await db
      .update(packageTable)
      .set({ polarLink: data.url })
      .where(eq(packageTable.code, packageCode));

    return NextResponse.json({ url: data.url });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create Polar checkout" },
      { status: 500 }
    );
  }
}
