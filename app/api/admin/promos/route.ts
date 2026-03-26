import { NextRequest, NextResponse } from "next/server";
import { db } from "@/database/drizzle";
import { promoCodes } from "@/database/schema";
import { eq, and, lt, gt } from "drizzle-orm";

// GET: Ambil semua promo codes
export async function GET(req: NextRequest) {
   try {
      const promos = await db.select().from(promoCodes);
      return NextResponse.json({ success: true, data: promos });
   } catch (error) {
      return NextResponse.json(
         { success: false, message: "Failed to fetch promos" },
         { status: 500 }
      );
   }
}

// POST: Tambah promo code baru
export async function POST(req: NextRequest) {
   try {
      const body = await req.json();
      const { code, discount, validUntil, maxUses, minPurchase, packageSpecific } = body;

      // Validasi
      if (!code || !discount) {
         return NextResponse.json(
            { success: false, message: "Code and discount are required" },
            { status: 400 }
         );
      }

      // Cek apakah code sudah ada
      const existing = await db
         .select()
         .from(promoCodes)
         .where(eq(promoCodes.code, code.toUpperCase()))
         .limit(1);

      if (existing.length > 0) {
         return NextResponse.json(
            { success: false, message: "Promo code already exists" },
            { status: 400 }
         );
      }

      // Insert promo code
      await db.insert(promoCodes).values({
         code: code.toUpperCase(),
         discount,
         validUntil: validUntil ? new Date(validUntil) : null,
         maxUses,
         minPurchase,
         packageSpecific: packageSpecific || null,
         usedCount: 0,
         createdAt: new Date(),
         updatedAt: new Date(),
      });

      return NextResponse.json({ success: true, message: "Promo code added" });
   } catch (error) {
      return NextResponse.json(
         { success: false, message: "Failed to add promo" },
         { status: 500 }
      );
   }
}

// PUT: Update promo code
export async function PUT(req: NextRequest) {
   try {
      const body = await req.json();
      const { id, code, discount, validUntil, maxUses, minPurchase, packageSpecific, isActive } = body;

      await db
         .update(promoCodes)
         .set({
            code: code?.toUpperCase(),
            discount,
            validUntil: validUntil ? new Date(validUntil) : null,
            maxUses,
            minPurchase,
            packageSpecific,
            isActive,
            updatedAt: new Date(),
         })
         .where(eq(promoCodes.id, id));

      return NextResponse.json({ success: true, message: "Promo code updated" });
   } catch (error) {
      return NextResponse.json(
         { success: false, message: "Failed to update promo" },
         { status: 500 }
      );
   }
}

// DELETE: Hapus promo code
export async function DELETE(req: NextRequest) {
   try {
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
         return NextResponse.json(
            { success: false, message: "ID required" },
            { status: 400 }
         );
      }

      await db.delete(promoCodes).where(eq(promoCodes.id, id));

      return NextResponse.json({ success: true, message: "Promo code deleted" });
   } catch (error) {
      return NextResponse.json(
         { success: false, message: "Failed to delete promo" },
         { status: 500 }
      );
   }
}
