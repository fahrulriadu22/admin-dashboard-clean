import { NextResponse } from 'next/server';
import fs from 'fs';

const ESIM_API = {
   baseUrl: 'https://api.esimaccess.com/api/v1/open',
   accessCode: '60e4ebbc61fa4ff086d23359fb00e557',
   secretKey: '05875b80a71a43d49b1af5b43b0b7625',
};

const PACKAGES_FILE = '/var/www/admin-dashboard/packages.json';
const MAIN_APP_URL = 'http://localhost:3000'; // ESIM-APP di port 3000
const API_KEY = 'keep555';

export async function POST(request: Request) {
   try {
      const body = await request.json();
      const { regionCode, limit = 20 } = body;

      console.log(`🔄 Syncing packages for region: ${regionCode || 'all'}`);

      // 1. Get all locations
      const locationResponse = await fetch(`${ESIM_API.baseUrl}/location/list`, {
         method: 'POST',
         headers: {
            'RT-AccessCode': ESIM_API.accessCode,
            'Content-Type': 'application/json',
         },
         body: '{}',
      });

      const locationData = await locationResponse.json();
      const locations = locationData.obj?.locationList || [];
      
      let targetLocations = regionCode === 'all' 
         ? locations 
         : locations.filter((loc: any) => loc.code === regionCode);

      if (targetLocations.length > limit) {
         targetLocations = targetLocations.slice(0, limit);
      }

      // 2. Generate packages
      const packages = [];
      for (const loc of targetLocations) {
         const basePackages = [
            { data: 1, duration: 7, price: 3.5 },
            { data: 3, duration: 30, price: 6.56 },
            { data: 5, duration: 30, price: 9.99 },
            { data: 10, duration: 30, price: 17.5 },
            { data: 20, duration: 30, price: 29.99 },
         ];

         for (const pkg of basePackages) {
            packages.push({
               packageCode: `${loc.code}_${pkg.data}_${pkg.duration}`,
               name: `${loc.name} ${pkg.data}GB ${pkg.duration} Days`,
               data: pkg.data,
               dataUnit: 'GB',
               duration: pkg.duration,
               durationUnit: 'DAY',
               price: pkg.price,
               regionCode: loc.code,
               regionName: loc.name,
            });
         }
      }

      console.log(`📦 Generated ${packages.length} packages`);

      // 3. WRITE TO FILE LOKAL
      console.log(`📤 MENULIS KE FILE: ${PACKAGES_FILE}`);
      fs.writeFileSync(PACKAGES_FILE, JSON.stringify(packages, null, 2));
      console.log(`✅ BERHASIL MENULIS ${packages.length} PACKAGES`);

      // 4. SYNC KE MAIN APP (ESIM-APP)
      console.log(`📤 SYNC KE MAIN APP: ${MAIN_APP_URL}/api/cron`);
      
      try {
         const mainAppResponse = await fetch(`${MAIN_APP_URL}/api/cron`, {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'X-API-Key': API_KEY,
            },
            body: JSON.stringify({
               type: 'update-package',
               regionCode: regionCode,
               packages: packages,
            }),
         });

         if (mainAppResponse.ok) {
            const result = await mainAppResponse.json();
            console.log(`✅ SYNC KE MAIN APP BERHASIL: ${result.message || 'OK'}`);
         } else {
            console.error(`❌ SYNC KE MAIN APP GAGAL: ${mainAppResponse.status}`);
         }
      } catch (mainAppError) {
         console.error('❌ MAIN APP TIDAK DAPAT DIHUBUNGI:', mainAppError);
      }

      // 5. Verifikasi file lokal
      const cekFile = fs.readFileSync(PACKAGES_FILE, 'utf8');
      const cekData = JSON.parse(cekFile);
      console.log(`🔍 VERIFIKASI: FILE BERISI ${cekData.length} PACKAGES`);

      return NextResponse.json({
         success: true,
         message: `✅ Synced ${packages.length} packages`,
         data: {
            packages: packages.length,
            sample: packages.slice(0, 3)
         }
      });

   } catch (error: any) {
      console.error('❌ ERROR:', error);
      return NextResponse.json({
         success: false,
         error: error.message
      }, { status: 500 });
   }
}
