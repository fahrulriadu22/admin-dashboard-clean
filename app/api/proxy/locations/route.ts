import { NextResponse } from 'next/server';

const ESIM_API = {
   baseUrl: 'https://api.esimaccess.com/api/v1/open',
   accessCode: '60e4ebbc61fa4ff086d23359fb00e557',
   secretKey: '05875b80a71a43d49b1af5b43b0b7625',
};

export async function GET() {
   try {
      console.log('📍 Fetching locations from eSIM API...');
      
      const response = await fetch(`${ESIM_API.baseUrl}/location/list`, {
         method: 'POST',
         headers: {
            'RT-AccessCode': ESIM_API.accessCode,
            'Content-Type': 'application/json',
         },
         body: JSON.stringify({}), // Pake JSON.stringify, jangan '{}' string
      });

      if (!response.ok) {
         throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
         throw new Error(data.errorMsg || 'API returned error');
      }

      const locations = data.obj?.locationList || [];
      
      // Format response
      const formattedLocations = locations.map((loc: any) => ({
         code: loc.code,
         name: loc.name,
         subLocations: loc.subLocationList?.map((sub: any) => ({
            code: sub.code,
            name: sub.name
         })) || []
      }));

      return NextResponse.json({
         success: true,
         data: formattedLocations
      });

   } catch (error: any) {
      console.error('❌ Proxy error:', error);
      return NextResponse.json({
         success: false,
         error: error.message
      }, { status: 500 });
   }
}
