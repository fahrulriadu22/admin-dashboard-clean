import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const PACKAGES_FILE = path.join(process.cwd(), 'packages.json');

// Baca packages
function readPackages() {
   try {
      if (fs.existsSync(PACKAGES_FILE)) {
         return JSON.parse(fs.readFileSync(PACKAGES_FILE, 'utf8'));
      }
   } catch (e) {}
   return [];
}

// Tulis packages
function writePackages(packages: any[]) {
   fs.writeFileSync(PACKAGES_FILE, JSON.stringify(packages, null, 2));
}

// GET /api/admin/packages
export async function GET() {
   const packages = readPackages();
   return NextResponse.json({ success: true, data: packages });
}

// POST /api/admin/packages (tambah baru)
export async function POST(request: Request) {
   try {
      const body = await request.json();
      const packages = readPackages();
      
      // Generate ID unik
      const newPackage = {
         ...body,
         packageCode: body.packageCode || `PKG_${Date.now()}`,
         createdAt: new Date().toISOString()
      };
      
      packages.push(newPackage);
      writePackages(packages);
      
      return NextResponse.json({ success: true, data: newPackage });
   } catch (error) {
      return NextResponse.json({ success: false }, { status: 500 });
   }
}

// PUT /api/admin/packages (update)
export async function PUT(request: Request) {
   try {
      const body = await request.json();
      const { packageCode, ...updates } = body;
      
      let packages = readPackages();
      const index = packages.findIndex((p: any) => p.packageCode === packageCode);
      
      if (index === -1) {
         return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
      }
      
      packages[index] = { ...packages[index], ...updates, updatedAt: new Date().toISOString() };
      writePackages(packages);
      
      return NextResponse.json({ success: true, data: packages[index] });
   } catch (error) {
      return NextResponse.json({ success: false }, { status: 500 });
   }
}

// DELETE /api/admin/packages?code=xxx
export async function DELETE(request: Request) {
   try {
      const { searchParams } = new URL(request.url);
      const packageCode = searchParams.get('code');
      
      if (!packageCode) {
         return NextResponse.json({ success: false, error: 'Package code required' }, { status: 400 });
      }
      
      let packages = readPackages();
      packages = packages.filter((p: any) => p.packageCode !== packageCode);
      writePackages(packages);
      
      return NextResponse.json({ success: true });
   } catch (error) {
      return NextResponse.json({ success: false }, { status: 500 });
   }
}
