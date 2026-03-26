import { NextResponse } from 'next/server';
import fs from 'fs';

const PACKAGES_FILE = '/var/www/admin-dashboard/packages.json';

export async function POST(request: Request) {
   try {
      const body = await request.json();
      const { packages } = body;
      
      if (!packages || !Array.isArray(packages)) {
         return NextResponse.json({ 
            success: false, 
            error: 'Invalid data' 
         }, { status: 400 });
      }
      
      // Simpan ke file
      fs.writeFileSync(PACKAGES_FILE, JSON.stringify(packages, null, 2));
      
      return NextResponse.json({ 
         success: true, 
         message: `Saved ${packages.length} packages`,
         count: packages.length
      });
      
   } catch (error: any) {
      console.error('❌ Error saving packages:', error);
      return NextResponse.json({ 
         success: false, 
         error: error.message 
      }, { status: 500 });
   }
}
