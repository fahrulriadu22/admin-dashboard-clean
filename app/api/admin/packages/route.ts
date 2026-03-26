import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const PACKAGES_FILE = path.join(process.cwd(), 'packages.json');

// GET all packages
export async function GET() {
   try {
      const data = fs.readFileSync(PACKAGES_FILE, 'utf8');
      const packages = JSON.parse(data);
      return NextResponse.json({ success: true, data: packages });
   } catch (error) {
      return NextResponse.json({ success: true, data: [] });
   }
}

// POST new package
export async function POST(request: Request) {
   try {
      const body = await request.json();
      const packages = JSON.parse(fs.readFileSync(PACKAGES_FILE, 'utf8'));
      
      // Generate ID kalo perlu
      const newPackage = {
         ...body,
         packageCode: body.packageCode || `PKG_${Date.now()}`,
         createdAt: new Date().toISOString(),
         updatedAt: new Date().toISOString()
      };
      
      packages.push(newPackage);
      fs.writeFileSync(PACKAGES_FILE, JSON.stringify(packages, null, 2));
      
      return NextResponse.json({ success: true, data: newPackage });
   } catch (error: any) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
   }
}

// PUT update package
export async function PUT(request: Request) {
   try {
      const { searchParams } = new URL(request.url);
      const packageCode = searchParams.get('code');
      
      if (!packageCode) {
         return NextResponse.json({ success: false, error: 'Package code required' }, { status: 400 });
      }
      
      const body = await request.json();
      const packages = JSON.parse(fs.readFileSync(PACKAGES_FILE, 'utf8'));
      
      const index = packages.findIndex((p: any) => p.packageCode === packageCode);
      
      if (index === -1) {
         return NextResponse.json({ success: false, error: 'Package not found' }, { status: 404 });
      }
      
      // Update package
      packages[index] = {
         ...packages[index],
         ...body,
         packageCode: packageCode, // pastikan code tidak berubah
         updatedAt: new Date().toISOString()
      };
      
      fs.writeFileSync(PACKAGES_FILE, JSON.stringify(packages, null, 2));
      
      return NextResponse.json({ success: true, data: packages[index] });
   } catch (error: any) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
   }
}

// DELETE package
export async function DELETE(request: Request) {
   try {
      const { searchParams } = new URL(request.url);
      const packageCode = searchParams.get('code');
      
      if (!packageCode) {
         return NextResponse.json({ success: false, error: 'Package code required' }, { status: 400 });
      }
      
      const packages = JSON.parse(fs.readFileSync(PACKAGES_FILE, 'utf8'));
      const filteredPackages = packages.filter((p: any) => p.packageCode !== packageCode);
      
      fs.writeFileSync(PACKAGES_FILE, JSON.stringify(filteredPackages, null, 2));
      
      return NextResponse.json({ success: true });
   } catch (error: any) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
   }
}
