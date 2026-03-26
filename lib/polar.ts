import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/database/schema";
import { eq } from "drizzle-orm";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

export class PolarService {
  private accessToken: string;
  private baseUrl = "https://api.polar.sh/v1";

  constructor() {
    this.accessToken = process.env.POLAR_ACCESS_TOKEN!;
    console.log('PolarService initialized with token:', this.accessToken?.substring(0, 10) + '...');
  }

  async createCheckoutLink(packageData: {
    code: string;
    name: string;
    price: number;
    productId: string;
  }) {
    console.log('createCheckoutLink called with:', packageData);
    
    try {
      const amountInCents = Math.round(packageData.price * 100);
      console.log('Amount in cents:', amountInCents);

      const requestBody = {
        product_id: packageData.productId,
        amount: amountInCents,
        currency: "usd",
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?checkout_id={CHECKOUT_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
        metadata: {
          package_code: packageData.code,
          package_name: packageData.name,
        },
      };
      console.log('Request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${this.baseUrl}/checkouts/`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${this.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response body:', errorText);
        throw new Error(`Polar API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      console.log('Success response:', data);
      
      // Simpan link ke database
      await db
        .update(schema.packageTable)
        .set({ polarLink: data.url })
        .where(eq(schema.packageTable.code, packageData.code));

      return data.url;
    } catch (error) {
      console.error("Failed to create Polar checkout:", error);
      throw error;
    }
  }

  async syncAllPackages(productId: string) {
    console.log('syncAllPackages called with productId:', productId);
    
    const packages = await db
      .select()
      .from(schema.packageTable)
      .where(eq(schema.packageTable.isActive, true));

    console.log(`Found ${packages.length} active packages`);

    const results = [];
    for (const pkg of packages) {
      console.log(`Processing package ${pkg.code} (${pkg.name})...`);
      try {
        const url = await this.createCheckoutLink({
          code: pkg.code,
          name: pkg.name,
          price: pkg.price,
          productId,
        });
        console.log(`✅ Success for ${pkg.code}: ${url}`);
        results.push({ code: pkg.code, success: true, url });
      } catch (error) {
        console.error(`❌ Failed for ${pkg.code}:`, error);
        results.push({ code: pkg.code, success: false, error: error.message });
      }
    }
    return results;
  }
}
