import { NextResponse } from 'next/server';
import fs from 'fs';

const MAIN_APP_URL = process.env.MAIN_APP_URL || 'http://localhost:3000';
const API_KEY = process.env.DATA_API_KEY || 'keep555';
const PACKAGES_FILE = '/var/www/admin-dashboard/packages.json';

export async function POST(request: Request) {
   try {
      const body = await request.json();
      const { regionCode = 'all' } = body;

      // Baca packages dari file
      if (!fs.existsSync(PACKAGES_FILE)) {
         return NextResponse.json({
            success: false,
            error: 'Packages file not found'
         }, { status: 404 });
      }

      const packagesData = fs.readFileSync(PACKAGES_FILE, 'utf8');
      const allPackages = JSON.parse(packagesData);

      console.log(`📦 Total packages in file: ${allPackages.length}`);

      // ============================================
      // FILTER: HANYA YANG ACTIVE = true
      // ============================================
      let activePackages = allPackages.filter((p: any) => p.isActive === true);
      console.log(`📦 Active packages: ${activePackages.length}`);
      console.log(`📦 Inactive packages: ${allPackages.length - activePackages.length}`);

      // FILTER BERDASARKAN REGION (opsional)
      let packagesToSend = activePackages;
      
      if (regionCode !== 'all') {
         packagesToSend = activePackages.filter((p: any) => p.regionCode === regionCode);
         console.log(`📦 Filtered for ${regionCode}: ${packagesToSend.length} packages`);
      }

      // KIRIM KE MAIN APP
      console.log(`🔄 Syncing ${packagesToSend.length} ACTIVE packages to main app...`);

      const response = await fetch(`${MAIN_APP_URL}/api/cron`, {
         method: 'POST',
         headers: {
            'Content-Type': 'application/json',
            'X-API-Key': API_KEY,
         },
         body: JSON.stringify({
            type: 'update-package',
            regionCode: regionCode,
            packages: packagesToSend,
         }),
      });

      if (!response.ok) {
         const errorText = await response.text();
         console.error(`❌ Main app error (${response.status}):`, errorText);
         throw new Error(`Main app responded with ${response.status}`);
      }

      const data = await response.json();

      return NextResponse.json({
         success: true,
         message: `✅ Synced ${packagesToSend.length} ACTIVE packages to main app`,
         count: packagesToSend.length,
         totalPackages: allPackages.length,
         inactiveCount: allPackages.length - activePackages.length,
         data: data
      });

   } catch (error: any) {
      console.error('❌ Error syncing to main app:', error);
      return NextResponse.json({
         success: false,
         error: error.message
      }, { status: 500 });
   }
}
