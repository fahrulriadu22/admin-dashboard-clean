"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { 
   RefreshCw, 
   Package, 
   Globe, 
   Search,
   Filter,
   CheckCircle,
   XCircle,
   Loader2,
   Download,
   AlertCircle,
   ChevronLeft,
   ChevronRight,
   Eye,
   Edit,
   Trash2,
   Plus,
   MapPin,
   Database,
   Clock,
   DollarSign,
   Star,
   Power,
   Layers,
   Grid,
   List,
   Tag,
   Percent
} from "lucide-react";

interface Package {
   packageCode: string;
   name: string;
   data: number;
   dataUnit: string;
   duration: number;
   durationUnit: string;
   price: number;
   fakePrice?: number;
   regionCode: string;
   regionName: string;
   isActive?: boolean;
   isBestSeller?: boolean;
   createdAt?: string;
   updatedAt?: string;
}

interface SyncResult {
   success: boolean;
   message: string;
   data?: {
      locations: number;
      packages: number;
      sample: Package[];
   };
}

interface Region {
   code: string;
   name: string;
   subLocations?: any[];
   packageCount?: number;
   activeCount?: number;
}

// Fungsi untuk mendapatkan URL flag
const getFlagUrl = (countryCode: string) => {
   return `https://flagcdn.com/w320/${countryCode.toLowerCase()}.png`;
};

export default function PackagesPage() {
   const [packages, setPackages] = useState<Package[]>([]);
   const [loading, setLoading] = useState(false);
   const [syncing, setSyncing] = useState(false);
   const [syncingToMain, setSyncingToMain] = useState(false);
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedRegion, setSelectedRegion] = useState<string>("all");
   const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
   const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
   const [mainSyncResult, setMainSyncResult] = useState<string | null>(null);
   const [currentPage, setCurrentPage] = useState(1);
   const [regions, setRegions] = useState<Region[]>([]);
   const [regionOptions, setRegionOptions] = useState([
      { value: 'all', label: '🌍 All Regions' },
   ]);
   const [showModal, setShowModal] = useState(false);
   const [editingPackage, setEditingPackage] = useState<Package | null>(null);
   const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
   const [showBestSellersOnly, setShowBestSellersOnly] = useState(false);
   const [showDiscountedOnly, setShowDiscountedOnly] = useState(false);
const [generatingPolarLinks, setGeneratingPolarLinks] = useState(false);
   const [formData, setFormData] = useState({
      packageCode: '',
      name: '',
      data: 1,
      dataUnit: 'GB',
      duration: 7,
      durationUnit: 'DAY',
      price: 0,
      fakePrice: 0,
      regionCode: 'ID',
      regionName: 'Indonesia',
      isActive: true,
      isBestSeller: false
   });

   const itemsPerPage = 20;

   // ============================================
   // FUNGSI UTAMA - SIMPAN PERUBAHAN KE FILE
   // ============================================
   const savePackagesToFile = async (updatedPackages: Package[]) => {
      try {
         console.log('💾 Menyimpan perubahan ke file...');
         const response = await fetch('/api/admin/packages/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: updatedPackages })
         });
         
         if (response.ok) {
            const result = await response.json();
            console.log(`✅ Tersimpan: ${result.count || updatedPackages.length} packages`);
            
            // Update localStorage sebagai backup
            localStorage.setItem('packages', JSON.stringify(updatedPackages));
            
            // Tampilkan notifikasi sukses (optional)
            // Anda bisa tambahkan toast notification di sini
         } else {
            const error = await response.text();
            console.error('❌ Gagal menyimpan ke file:', error);
            alert('Gagal menyimpan perubahan!');
         }
      } catch (error) {
         console.error('❌ Error:', error);
         alert('Error saat menyimpan perubahan!');
      }
   };

   // Fetch regions dari API
   useEffect(() => {
      const fetchRegions = async () => {
         try {
            const response = await fetch('/api/proxy/locations');
            const data = await response.json();
            
            if (data.success) {
               const regionsList = data.data || [];
               setRegions(regionsList);
            }
         } catch (error) {
            console.error('Failed to fetch regions:', error);
         }
      };

      fetchRegions();
   }, []);

   // Update region options ketika packages berubah
   useEffect(() => {
      const regionCounts = packages.reduce((acc: any, pkg) => {
         acc[pkg.regionCode] = (acc[pkg.regionCode] || 0) + 1;
         return acc;
      }, {});

      const regionActiveCounts = packages.reduce((acc: any, pkg) => {
         if (pkg.isActive) {
            acc[pkg.regionCode] = (acc[pkg.regionCode] || 0) + 1;
         }
         return acc;
      }, {});

      // Buat options dari regions yang ada packagesnya
      const options = [
         { value: 'all', label: `🌍 All Regions (${packages.length} packages · ${packages.filter(p => p.isActive).length} active)` },
         ...regions
            .filter(r => regionCounts[r.code])
            .map(r => ({
               value: r.code,
               label: `${r.name} (${r.code}) · ${regionCounts[r.code]} packages · ${regionActiveCounts[r.code] || 0} active`
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
      ];
      
      setRegionOptions(options);
   }, [packages, regions]);

   // Fetch packages
   const fetchPackages = async () => {
      try {
         setLoading(true);
         const response = await fetch('/api/packages');
         const data = await response.json();
         
         if (data.success) {
            const packagesWithStatus = (data.data || []).map((pkg: Package) => ({
               ...pkg,
               isActive: pkg.isActive ?? true,
               isBestSeller: pkg.isBestSeller ?? false,
               fakePrice: pkg.fakePrice || Math.round(pkg.price * 1.3 * 100) / 100
            }));
            setPackages(packagesWithStatus);
            localStorage.setItem('packages', JSON.stringify(packagesWithStatus));
         }
      } catch (error) {
         console.error('Failed to fetch packages:', error);
         const saved = localStorage.getItem('packages');
         if (saved) {
            setPackages(JSON.parse(saved));
         }
      } finally {
         setLoading(false);
      }
   };

   // Initial fetch
   useEffect(() => {
      fetchPackages();
   }, []);

   // Sync packages dari eSIM Access
   const syncPackages = async () => {
      try {
         setSyncing(true);
         setSyncResult(null);

         const response = await fetch('/api/esim-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
               regionCode: selectedRegion === 'all' ? 'all' : selectedRegion,
               limit: 100 // Increased limit for more packages
            }),
         });

         const data = await response.json();
         
         if (data.success) {
            setSyncResult({
               success: true,
               message: `✅ Synced ${data.data?.packages || 0} packages from eSIM Access`
            });
            
            await fetchPackages();
         } else {
            setSyncResult({
               success: false,
               message: data.error || 'Sync failed'
            });
         }
      } catch (error: any) {
         setSyncResult({
            success: false,
            message: `Error: ${error.message}`
         });
      } finally {
         setSyncing(false);
      }
   };

   // Sync ke main app (esim-app)
   const syncToMainApp = async () => {
      try {
         setSyncingToMain(true);
         setMainSyncResult(null);

         const response = await fetch('/api/sync-to-main', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
               packages: packages,
               regionCode: selectedRegion === 'all' ? 'all' : selectedRegion
            }),
         });

         const data = await response.json();
         
         if (data.success) {
            setMainSyncResult(`✅ Synced ${data.count || packages.length} packages to main app`);
         } else {
            setMainSyncResult(`❌ Failed: ${data.error || 'Unknown error'}`);
         }
      } catch (error: any) {
         setMainSyncResult(`❌ Error: ${error.message}`);
      } finally {
         setSyncingToMain(false);
      }
   };

const handleGeneratePolarLinks = async () => {
  if (!confirm('Generate Polar.sh checkout links for all active packages? This may take a moment.')) return;
  
  setGeneratingPolarLinks(true);
  try {
    console.log('🚀 Generating Polar links...');
    
    // Panggil API generate
    const response = await fetch('/api/polar/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        productId: "8d0c363e-3496-443f-ba3b-0105a191b1b8" // Hardcode dulu
      }),
    });
    
    const data = await response.json();
    console.log('📦 Response:', data);
    
    if (data.success) {
      alert(`✅ Success! Generated links for ${data.results?.filter((r: any) => r.success).length || 0} packages`);
      
      // Refresh data packages
      await fetchPackages();
      
      // Tampilkan hasil di console
      console.log('📊 Results:', data.results);
    } else {
      alert(`❌ Failed: ${data.error || 'Unknown error'}`);
    }
  } catch (error) {
    console.error('❌ Generate error:', error);
    alert('Error generating Polar links');
  } finally {
    setGeneratingPolarLinks(false);
  }
};

   // ============================================
   // FUNGSI-FUNGSI TOGGLE DENGAN SAVE KE FILE
   // ============================================
   
   // Toggle package active status
   const toggleActive = async (packageCode: string) => {
      const updatedPackages = packages.map(pkg => 
         pkg.packageCode === packageCode 
            ? { ...pkg, isActive: !pkg.isActive }
            : pkg
      );
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Toggle best seller status
   const toggleBestSeller = async (packageCode: string) => {
      const updatedPackages = packages.map(pkg => 
         pkg.packageCode === packageCode 
            ? { ...pkg, isBestSeller: !pkg.isBestSeller }
            : pkg
      );
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Update fake price
   const updateFakePrice = async (packageCode: string, newFakePrice: number) => {
      const updatedPackages = packages.map(pkg => 
         pkg.packageCode === packageCode 
            ? { ...pkg, fakePrice: newFakePrice }
            : pkg
      );
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Bulk enable/disable by region
   const bulkToggleRegion = async (regionCode: string, enable: boolean) => {
      const updatedPackages = packages.map(pkg => 
         pkg.regionCode === regionCode 
            ? { ...pkg, isActive: enable }
            : pkg
      );
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Bulk enable/disable selected platforms
   const bulkToggleSelected = async (enable: boolean) => {
      if (selectedPlatforms.length === 0) return;
      
      const updatedPackages = packages.map(pkg => 
         selectedPlatforms.includes(pkg.regionCode) 
            ? { ...pkg, isActive: enable }
            : pkg
      );
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Bulk set fake price percentage
   const bulkSetFakePrice = async (percentage: number) => {
      if (selectedPlatforms.length === 0) return;
      
      const updatedPackages = packages.map(pkg => {
         if (selectedPlatforms.includes(pkg.regionCode)) {
            return {
               ...pkg,
               fakePrice: Math.round(pkg.price * (1 + percentage / 100) * 100) / 100
            };
         }
         return pkg;
      });
      setPackages(updatedPackages);
      await savePackagesToFile(updatedPackages);
   };

   // Toggle platform selection
   const togglePlatform = (regionCode: string) => {
      setSelectedPlatforms(prev => 
         prev.includes(regionCode)
            ? prev.filter(r => r !== regionCode)
            : [...prev, regionCode]
      );
   };

   // Select all platforms
   const selectAllPlatforms = () => {
      const allRegionCodes = [...new Set(packages.map(p => p.regionCode))];
      setSelectedPlatforms(allRegionCodes);
   };

   // Clear all selections
   const clearSelections = () => {
      setSelectedPlatforms([]);
   };

   // Handle form input change
   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      setFormData(prev => ({
         ...prev,
         [name]: type === 'checkbox' 
            ? (e.target as HTMLInputElement).checked 
            : (name === 'data' || name === 'duration' || name === 'price' || name === 'fakePrice' ? Number(value) : value)
      }));
   };

   // Open modal for add
   const handleAdd = () => {
      setEditingPackage(null);
      setFormData({
         packageCode: '',
         name: '',
         data: 1,
         dataUnit: 'GB',
         duration: 7,
         durationUnit: 'DAY',
         price: 0,
         fakePrice: 0,
         regionCode: 'ID',
         regionName: 'Indonesia',
         isActive: true,
         isBestSeller: false
      });
      setShowModal(true);
   };

   // Open modal for edit
   const handleEdit = (pkg: Package) => {
      setEditingPackage(pkg);
      setFormData({
         packageCode: pkg.packageCode,
         name: pkg.name,
         data: pkg.data,
         dataUnit: pkg.dataUnit,
         duration: pkg.duration,
         durationUnit: pkg.durationUnit,
         price: pkg.price,
         fakePrice: pkg.fakePrice || 0,
         regionCode: pkg.regionCode,
         regionName: pkg.regionName,
         isActive: pkg.isActive ?? true,
         isBestSeller: pkg.isBestSeller ?? false
      });
      setShowModal(true);
   };

   // Save package (add or update)
   const handleSave = async () => {
      try {
         const url = editingPackage 
            ? `/api/admin/packages?code=${editingPackage.packageCode}`
            : '/api/admin/packages';
         
         const method = editingPackage ? 'PUT' : 'POST';
         
         const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
         });
         
         if (response.ok) {
            setShowModal(false);
            await fetchPackages(); // Refresh list
            alert('✅ Package berhasil disimpan!');
         } else {
            const error = await response.text();
            alert('❌ Gagal menyimpan: ' + error);
         }
      } catch (error: any) {
         console.error('Failed to save package:', error);
         alert('❌ Error: ' + error.message);
      }
   };

   // Delete package
   const handleDelete = async (packageCode: string) => {
      if (!confirm('Are you sure you want to delete this package?')) return;
      
      try {
         const response = await fetch(`/api/admin/packages?code=${packageCode}`, {
            method: 'DELETE'
         });
         
         if (response.ok) {
            await fetchPackages();
         }
      } catch (error) {
         console.error('Failed to delete package:', error);
      }
   };

   // Calculate discount percentage
   const getDiscountPercentage = (price: number, fakePrice: number) => {
      if (!fakePrice || fakePrice <= price) return 0;
      return Math.round(((fakePrice - price) / fakePrice) * 100);
   };

   // Filter packages
   const filteredPackages = packages.filter(pkg => {
      const matchesSearch = 
         pkg.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         pkg.packageCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         pkg.regionName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         pkg.regionCode?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegion = selectedRegion === 'all' || pkg.regionCode === selectedRegion;
      
      const matchesBestSeller = !showBestSellersOnly || pkg.isBestSeller;
      
      const matchesDiscounted = !showDiscountedOnly || (pkg.fakePrice && pkg.fakePrice > pkg.price);
      
      return matchesSearch && matchesRegion && matchesBestSeller && matchesDiscounted;
   });

   // Group packages by region for card view
   const packagesByRegion = filteredPackages.reduce((acc: any, pkg) => {
      if (!acc[pkg.regionCode]) {
         acc[pkg.regionCode] = {
            regionCode: pkg.regionCode,
            regionName: pkg.regionName,
            packages: [],
            totalActive: 0,
            totalDiscounted: 0
         };
      }
      acc[pkg.regionCode].packages.push(pkg);
      if (pkg.isActive) acc[pkg.regionCode].totalActive++;
      if (pkg.fakePrice && pkg.fakePrice > pkg.price) acc[pkg.regionCode].totalDiscounted++;
      return acc;
   }, {});

   const regionCards = Object.values(packagesByRegion);

   // Pagination
   const totalPages = Math.ceil(filteredPackages.length / itemsPerPage);
   const paginatedPackages = filteredPackages.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
   );

   // Reset ke halaman 1 ketika filter berubah
   useEffect(() => {
      setCurrentPage(1);
   }, [searchQuery, selectedRegion, showBestSellersOnly, showDiscountedOnly]);

   // Statistik
   const totalRegions = new Set(packages.map(p => p.regionCode)).size;
   const totalActive = packages.filter(p => p.isActive).length;
   const totalInactive = packages.length - totalActive;
   const totalBestSellers = packages.filter(p => p.isBestSeller).length;
   const totalDiscounted = packages.filter(p => p.fakePrice && p.fakePrice > p.price).length;
   const totalData = packages.reduce((sum, p) => sum + p.data, 0);
   const avgPrice = packages.length > 0 
      ? (packages.reduce((sum, p) => sum + p.price, 0) / packages.length).toFixed(2) 
      : 0;
   const avgDiscount = packages.filter(p => p.fakePrice && p.fakePrice > p.price).length > 0
      ? (packages.filter(p => p.fakePrice && p.fakePrice > p.price).reduce((sum, p) => sum + getDiscountPercentage(p.price, p.fakePrice!), 0) / packages.filter(p => p.fakePrice && p.fakePrice > p.price).length).toFixed(0)
      : 0;

   return (
      <DashboardLayout>
         <div className="p-6 space-y-6 bg-gray-800 min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
               <div>
                  <h1 className="text-3xl font-bold text-white">📦 eSIM Package Manager</h1>
                  <p className="text-gray-400 mt-1">Manage packages with flags, discounts, and best sellers</p>
               </div>
               <div className="flex flex-wrap gap-3">
                  <button
                     onClick={() => setViewMode(viewMode === 'table' ? 'cards' : 'table')}
                     className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                     title={viewMode === 'table' ? 'Switch to Cards View' : 'Switch to Table View'}
                  >
                     {viewMode === 'table' ? <Grid className="w-4 h-4" /> : <List className="w-4 h-4" />}
                     <span>{viewMode === 'table' ? 'Cards' : 'Table'}</span>
                  </button>

   {/* TAMBAH BUTTON INI */}
   <button
      onClick={handleGeneratePolarLinks}
      disabled={generatingPolarLinks}
      className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      title="Generate Polar.sh checkout links for all packages"
   >
      {generatingPolarLinks ? (
         <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
         <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
         </svg>
      )}
      <span>Generate Polar Links</span>
   </button>
   {/* END TAMBAHAN */}
                  
                  <button
                     onClick={handleAdd}
                     className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                     <Plus className="w-4 h-4" />
                     <span>Add Package</span>
                  </button>
                  
                  <button
                     onClick={syncPackages}
                     disabled={syncing}
                     className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                     {syncing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                     ) : (
                        <RefreshCw className="w-4 h-4" />
                     )}
                     <span>Sync from eSIM</span>
                  </button>

                  <button
                     onClick={syncToMainApp}
                     disabled={syncingToMain || packages.length === 0}
                     className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                     title="Sync packages to main application for users"
                  >
                     {syncingToMain ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                     ) : (
                        <Database className="w-4 h-4" />
                     )}
                     <span>Sync to Main App</span>
                  </button>
               </div>
            </div>

            {/* Sync Results */}
            {syncResult && (
               <div className={`p-4 rounded-lg flex items-start space-x-3 ${
                  syncResult.success ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
               }`}>
                  {syncResult.success ? (
                     <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  ) : (
                     <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                     <p className="font-medium">{syncResult.message}</p>
                     {syncResult.success && syncResult.data && (
                        <p className="text-sm mt-1">
                           📍 {syncResult.data.locations} locations · 📦 {syncResult.data.packages} new packages
                        </p>
                     )}
                  </div>
                  <button onClick={() => setSyncResult(null)} className="text-gray-400 hover:text-gray-400">
                     <XCircle className="w-4 h-4" />
                  </button>
               </div>
            )}

            {/* Main App Sync Result */}
            {mainSyncResult && (
               <div className={`p-4 rounded-lg flex items-start space-x-3 ${
                  mainSyncResult.startsWith('✅') ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-orange-50 text-orange-700 border border-orange-200'
               }`}>
                  {mainSyncResult.startsWith('✅') ? (
                     <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  ) : (
                     <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                     <p className="font-medium">{mainSyncResult}</p>
                  </div>
                  <button onClick={() => setMainSyncResult(null)} className="text-gray-400 hover:text-gray-400">
                     <XCircle className="w-4 h-4" />
                  </button>
               </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-8 gap-4">
               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-blue-900/30 rounded-lg">
                        <Package className="w-5 h-5 text-blue-400" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Total</p>
                        <p className="text-2xl font-bold text-white">{packages.length}</p>
                     </div>
                  </div>
               </div>
               
               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-green-100 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Active</p>
                        <p className="text-2xl font-bold text-green-600">{totalActive}</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-red-100 rounded-lg">
                        <XCircle className="w-5 h-5 text-red-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Inactive</p>
                        <p className="text-2xl font-bold text-red-600">{totalInactive}</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-yellow-100 rounded-lg">
                        <Star className="w-5 h-5 text-yellow-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Best Sellers</p>
                        <p className="text-2xl font-bold text-yellow-600">{totalBestSellers}</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-orange-100 rounded-lg">
                        <Tag className="w-5 h-5 text-orange-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Discounted</p>
                        <p className="text-2xl font-bold text-orange-600">{totalDiscounted}</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-indigo-100 rounded-lg">
                        <Globe className="w-5 h-5 text-indigo-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Regions</p>
                        <p className="text-2xl font-bold text-white">{totalRegions}</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-purple-100 rounded-lg">
                        <Database className="w-5 h-5 text-purple-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Total Data</p>
                        <p className="text-2xl font-bold text-white">{totalData} GB</p>
                     </div>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                     <div className="p-3 bg-pink-100 rounded-lg">
                        <Percent className="w-5 h-5 text-pink-600" />
                     </div>
                     <div>
                        <p className="text-sm text-gray-400">Avg Discount</p>
                        <p className="text-2xl font-bold text-pink-600">{avgDiscount}%</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Platform Management Section */}
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 shadow-sm">
               <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                  Platform Management
                  <span className="text-sm font-normal text-gray-400 ml-2">
                    {selectedPlatforms.length} selected
                  </span>
               </h2>

               {/* Platform Cards with Flags */}
               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
                  {Object.entries(
                     packages.reduce((acc: any, pkg) => {
                        if (!acc[pkg.regionCode]) {
                           acc[pkg.regionCode] = {
                              code: pkg.regionCode,
                              name: pkg.regionName,
                              total: 0,
                              active: 0,
                              discounted: 0
                           };
                        }
                        acc[pkg.regionCode].total++;
                        if (pkg.isActive) acc[pkg.regionCode].active++;
                        if (pkg.fakePrice && pkg.fakePrice > pkg.price) acc[pkg.regionCode].discounted++;
                        return acc;
                     }, {})
                   )
                     .sort(([,a]: any, [,b]: any) => b.total - a.total)
                     .map(([code, data]: [string, any]) => (
                        <div
                           key={code}
                           onClick={() => togglePlatform(code)}
                           className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                              selectedPlatforms.includes(code)
                                 ? 'border-blue-500 bg-blue-50'
                                 : 'border-gray-800 hover:border-blue-200'
                           }`}
                        >
                           <div className="flex items-center gap-2 mb-2">
                              <img 
                                 src={getFlagUrl(code)} 
                                 alt={data.name}
                                 className="w-6 h-4 object-cover rounded shadow-sm"
                                 onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://flagcdn.com/w320/un.png';
                                 }}
                              />
                              <span className="font-medium text-sm truncate">{data.name}</span>
                           </div>
                           <div className="flex justify-between items-start">
                              <div>
                                 <div className="text-sm font-semibold">{data.total} services</div>
                                 <div className="text-xs text-gray-400">
                                    {data.active} active · {data.discounted} disc
                                 </div>
                              </div>
                              <input
                                 type="checkbox"
                                 checked={selectedPlatforms.includes(code)}
                                 onChange={() => {}}
                                 className="mt-1"
                              />
                           </div>
                           <div className="flex gap-1 mt-2">
                              <button
                                 onClick={(e) => {
                                    e.stopPropagation();
                                    bulkToggleRegion(code, true);
                                 }}
                                 className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 flex-1"
                              >
                                 Enable
                              </button>
                              <button
                                 onClick={(e) => {
                                    e.stopPropagation();
                                    bulkToggleRegion(code, false);
                                 }}
                                 className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 flex-1"
                              >
                                 Disable
                              </button>
                           </div>
                        </div>
                     ))}
               </div>

               {/* Bulk Actions */}
               <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-800">
                  <button
                     onClick={selectAllPlatforms}
                     className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                     Select All
                  </button>
                  <button
                     onClick={clearSelections}
                     className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                     Clear All
                  </button>
                  
                  <div className="h-6 w-px bg-gray-300 mx-2" />
                  
                  <button
                     onClick={() => bulkToggleSelected(true)}
                     disabled={selectedPlatforms.length === 0}
                     className="px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm"
                  >
                     Enable Selected
                  </button>
                  <button
                     onClick={() => bulkToggleSelected(false)}
                     disabled={selectedPlatforms.length === 0}
                     className="px-4 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm"
                  >
                     Disable Selected
                  </button>

                  <div className="h-6 w-px bg-gray-300 mx-2" />

                  <select
                     onChange={(e) => bulkSetFakePrice(Number(e.target.value))}
                     disabled={selectedPlatforms.length === 0}
                     className="px-3 py-1.5 border border-gray-600 rounded-lg text-sm disabled:opacity-50"
                     defaultValue=""
                  >
                     <option value="" disabled>Set Discount %</option>
                     <option value="10">+10% Discount</option>
                     <option value="20">+20% Discount</option>
                     <option value="30">+30% Discount</option>
                     <option value="40">+40% Discount</option>
                     <option value="50">+50% Discount</option>
                  </select>
               </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 shadow-sm">
               <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex-1 relative">
                     <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                     <input
                        type="text"
                        placeholder="🔍 Search packages by name, code, region..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                     />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                     <input
                        type="checkbox"
                        checked={showBestSellersOnly}
                        onChange={(e) => setShowBestSellersOnly(e.target.checked)}
                        className="rounded text-blue-400"
                     />
                     <Star className="w-4 h-4 text-yellow-500" />
                     Best Sellers Only
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                     <input
                        type="checkbox"
                        checked={showDiscountedOnly}
                        onChange={(e) => setShowDiscountedOnly(e.target.checked)}
                        className="rounded text-blue-400"
                     />
                     <Tag className="w-4 h-4 text-orange-500" />
                     Discounted Only
                  </label>
               </div>
            </div>

            {/* View Mode: Cards or Table */}
            {viewMode === 'cards' ? (
               // CARDS VIEW - Grouped by Region with Flags
               <div className="space-y-6">
                  {regionCards.map((region: any) => (
                     <div key={region.regionCode} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-sm">
                        <div className="bg-gray-800 px-6 py-4 border-b border-gray-800 flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              <img 
                                 src={getFlagUrl(region.regionCode)} 
                                 alt={region.regionName}
                                 className="w-8 h-6 object-cover rounded shadow-sm"
                                 onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://flagcdn.com/w320/un.png';
                                 }}
                              />
                              <div>
                                 <h3 className="text-lg font-semibold flex items-center gap-2">
                                    {region.regionName} ({region.regionCode})
                                 </h3>
                                 <p className="text-sm text-gray-400">
                                    {region.packages.length} packages · {region.totalActive} active · {region.totalDiscounted} discounted
                                 </p>
                              </div>
                           </div>
                           <div className="flex gap-2">
                              <button
                                 onClick={() => bulkToggleRegion(region.regionCode, true)}
                                 className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                              >
                                 Enable All
                              </button>
                              <button
                                 onClick={() => bulkToggleRegion(region.regionCode, false)}
                                 className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                              >
                                 Disable All
                              </button>
                           </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                           {region.packages.map((pkg: Package) => {
                              const discountPercent = getDiscountPercentage(pkg.price, pkg.fakePrice || 0);
                              const hasDiscount = discountPercent > 0;
                              
                              return (
                                 <div
                                    key={pkg.packageCode}
                                    className={`border rounded-lg p-4 transition-all ${
                                       pkg.isActive 
                                          ? hasDiscount 
                                             ? 'border-orange-200 bg-orange-50' 
                                             : 'border-green-200 bg-green-50'
                                          : 'border-gray-800 bg-gray-800 opacity-75'
                                    }`}
                                 >
                                    <div className="flex justify-between items-start mb-2">
                                       <span className="text-xs font-mono bg-gray-200 px-2 py-1 rounded">
                                          {pkg.packageCode}
                                       </span>
                                       <div className="flex gap-1">
                                          {pkg.isBestSeller && (
                                             <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                          )}
                                          {hasDiscount && (
                                             <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                                                -{discountPercent}%
                                             </span>
                                          )}
                                          <button
                                             onClick={() => toggleBestSeller(pkg.packageCode)}
                                             className={`p-1 rounded hover:bg-yellow-100 ${
                                                pkg.isBestSeller ? 'text-yellow-600' : 'text-gray-400'
                                             }`}
                                             title="Toggle Best Seller"
                                          >
                                             <Star className="w-4 h-4" />
                                          </button>
                                       </div>
                                    </div>
                                    
                                    <h4 className="font-medium mb-2">{pkg.name}</h4>
                                    
                                    <div className="grid grid-cols-3 gap-2 text-sm mb-3">
                                       <div>
                                          <span className="text-gray-400">Data</span>
                                          <p className="font-medium">{pkg.data} {pkg.dataUnit}</p>
                                       </div>
                                       <div>
                                          <span className="text-gray-400">Duration</span>
                                          <p className="font-medium">{pkg.duration} {pkg.durationUnit}</p>
                                       </div>
                                       <div>
                                          <span className="text-gray-400">Price</span>
                                          {hasDiscount ? (
                                             <div>
                                                <p className="font-medium text-green-600">${pkg.price}</p>
                                                <p className="text-xs text-gray-400 line-through">${pkg.fakePrice}</p>
                                             </div>
                                          ) : (
                                             <p className="font-medium text-green-600">${pkg.price}</p>
                                          )}
                                       </div>
                                    </div>
                                    
                                    <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                                       <button
                                          onClick={() => toggleActive(pkg.packageCode)}
                                          className={`flex items-center gap-1 text-sm px-2 py-1 rounded ${
                                             pkg.isActive
                                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                          }`}
                                       >
                                          <Power className="w-3 h-3" />
                                          {pkg.isActive ? 'Active' : 'Inactive'}
                                       </button>
                                       
                                       <div className="flex gap-1">
                                          <button
                                             onClick={() => {
                                                const newPrice = prompt('Enter fake price (original price):', pkg.fakePrice?.toString() || '');
                                                if (newPrice && !isNaN(Number(newPrice))) {
                                                   updateFakePrice(pkg.packageCode, Number(newPrice));
                                                }
                                             }}
                                             className="p-1 text-orange-600 hover:bg-orange-100 rounded"
                                             title="Set Fake Price"
                                          >
                                             <Tag className="w-4 h-4" />
                                          </button>
                                          <button
                                             onClick={() => handleEdit(pkg)}
                                             className="p-1 text-blue-400 hover:bg-blue-900/30 rounded"
                                             title="Edit"
                                          >
                                             <Edit className="w-4 h-4" />
                                          </button>
                                          <button
                                             onClick={() => handleDelete(pkg.packageCode)}
                                             className="p-1 text-red-600 hover:bg-red-100 rounded"
                                             title="Delete"
                                          >
                                             <Trash2 className="w-4 h-4" />
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               // TABLE VIEW
               <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead className="bg-gray-800 border-b border-gray-800">
                           <tr>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Flag
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Status
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Best
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Disc
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Package Code
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Name
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Region
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Data
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Duration
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Price
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                 Actions
                              </th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {loading ? (
                              <tr>
                                 <td colSpan={11} className="px-6 py-12 text-center">
                                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-400" />
                                    <p className="mt-2 text-gray-400">Loading packages...</p>
                                 </td>
                              </tr>
                           ) : paginatedPackages.length === 0 ? (
                              <tr>
                                 <td colSpan={11} className="px-6 py-12 text-center text-gray-400">
                                    <Package className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                                    <p className="text-lg font-medium">No packages found</p>
                                    <p className="text-sm mt-1">Click "Sync from eSIM" to fetch packages or "Add Package" to create manually.</p>
                                 </td>
                              </tr>
                           ) : (
                              paginatedPackages.map((pkg, idx) => {
                                 const discountPercent = getDiscountPercentage(pkg.price, pkg.fakePrice || 0);
                                 const hasDiscount = discountPercent > 0;
                                 
                                 return (
                                    <tr key={idx} className={`hover:bg-gray-800 transition-colors ${
                                       !pkg.isActive ? 'bg-gray-800 opacity-75' : ''
                                    }`}>
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <img 
                                             src={getFlagUrl(pkg.regionCode)} 
                                             alt={pkg.regionName}
                                             className="w-8 h-6 object-cover rounded shadow-sm"
                                             onError={(e) => {
                                                (e.target as HTMLImageElement).src = 'https://flagcdn.com/w320/un.png';
                                             }}
                                          />
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <button
                                             onClick={() => toggleActive(pkg.packageCode)}
                                             className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                                pkg.isActive
                                                   ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                   : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                             }`}
                                          >
                                             <Power className="w-3 h-3" />
                                             {pkg.isActive ? 'Active' : 'Inactive'}
                                          </button>
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          <button
                                             onClick={() => toggleBestSeller(pkg.packageCode)}
                                             className={`p-1 rounded hover:bg-yellow-100 ${
                                                pkg.isBestSeller ? 'text-yellow-600' : 'text-gray-300'
                                             }`}
                                          >
                                             <Star className={`w-5 h-5 ${pkg.isBestSeller ? 'fill-yellow-500' : ''}`} />
                                          </button>
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap">
                                          {hasDiscount && (
                                             <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                                                -{discountPercent}%
                                             </span>
                                          )}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-white">
                                          {pkg.packageCode}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                          {pkg.name}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm">
                                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-800">
                                             {pkg.regionCode} · {pkg.regionName}
                                          </span>
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                          {pkg.data} {pkg.dataUnit}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                          {pkg.duration} {pkg.durationUnit}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm">
                                          {hasDiscount ? (
                                             <div>
                                                <span className="font-medium text-green-600">${pkg.price}</span>
                                                <span className="text-xs text-gray-400 line-through ml-1">${pkg.fakePrice}</span>
                                             </div>
                                          ) : (
                                             <span className="font-medium text-green-600">${pkg.price}</span>
                                          )}
                                       </td>
                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                          <div className="flex space-x-2">
                                             <button
                                                onClick={() => {
                                                   const newPrice = prompt('Enter fake price (original price):', pkg.fakePrice?.toString() || '');
                                                   if (newPrice && !isNaN(Number(newPrice))) {
                                                      updateFakePrice(pkg.packageCode, Number(newPrice));
                                                   }
                                                }}
                                                className="p-1 text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded transition-colors"
                                                title="Set Fake Price"
                                             >
                                                <Tag className="w-4 h-4" />
                                             </button>
                                             <button
                                                onClick={() => handleEdit(pkg)}
                                                className="p-1 text-blue-400 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                                                title="Edit Package"
                                             >
                                                <Edit className="w-4 h-4" />
                                             </button>
                                             <button
                                                onClick={() => handleDelete(pkg.packageCode)}
                                                className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                                                title="Delete Package"
                                             >
                                                <Trash2 className="w-4 h-4" />
                                             </button>
                                          </div>
                                       </td>
                                    </tr>
                                 );
                              })
                           )}
                        </tbody>
                     </table>
                  </div>

                  {/* Pagination */}
                  {filteredPackages.length > 0 && (
                     <div className="px-6 py-4 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-400">
                           Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                           <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredPackages.length)}</span> of{' '}
                           <span className="font-medium">{filteredPackages.length}</span> packages
                        </div>
                        <div className="flex space-x-2">
                           <button
                              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                              disabled={currentPage === 1}
                              className="px-3 py-2 border border-gray-600 rounded-lg disabled:opacity-50 hover:bg-gray-800 transition-colors"
                           >
                              <ChevronLeft className="w-4 h-4" />
                           </button>
                           <span className="px-4 py-2 text-sm text-gray-700 bg-gray-800 rounded-lg">
                              Page {currentPage} of {totalPages}
                           </span>
                           <button
                              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                              disabled={currentPage === totalPages}
                              className="px-3 py-2 border border-gray-600 rounded-lg disabled:opacity-50 hover:bg-gray-800 transition-colors"
                           >
                              <ChevronRight className="w-4 h-4" />
                           </button>
                        </div>
                     </div>
                  )}
               </div>
            )}

            {/* Modal for Add/Edit Package */}
            {showModal && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full shadow-xl">
                     <h2 className="text-xl font-bold mb-4">
                        {editingPackage ? '✏ Edit Package' : '➕ Add New Package'}
                     </h2>
                     
                     <div className="space-y-4">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">
                              Package Code <span className="text-red-500">*</span>
                           </label>
                           <input
                              type="text"
                              name="packageCode"
                              value={formData.packageCode}
                              onChange={handleInputChange}
                              className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              required
                              placeholder="e.g., ID_10_30"
                           />
                        </div>

                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">
                              Name <span className="text-red-500">*</span>
                           </label>
                           <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleInputChange}
                              className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              required
                              placeholder="e.g., Indonesia 10GB 30 Days"
                           />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Data (GB)
                              </label>
                              <input
                                 type="number"
                                 name="data"
                                 value={formData.data}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 min="0.1"
                                 step="0.1"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Data Unit
                              </label>
                              <select
                                 name="dataUnit"
                                 value={formData.dataUnit}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              >
                                 <option value="GB">GB</option>
                                 <option value="MB">MB</option>
                              </select>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Duration
                              </label>
                              <input
                                 type="number"
                                 name="duration"
                                 value={formData.duration}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 min="1"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Duration Unit
                              </label>
                              <select
                                 name="durationUnit"
                                 value={formData.durationUnit}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                              >
                                 <option value="DAY">Days</option>
                                 <option value="MONTH">Months</option>
                              </select>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Price ($)
                              </label>
                              <input
                                 type="number"
                                 name="price"
                                 value={formData.price}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 min="0"
                                 step="0.01"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Fake Price ($)
                              </label>
                              <input
                                 type="number"
                                 name="fakePrice"
                                 value={formData.fakePrice}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 min="0"
                                 step="0.01"
                                 placeholder="Original price for discount"
                              />
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Region Code
                              </label>
                              <input
                                 type="text"
                                 name="regionCode"
                                 value={formData.regionCode}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 placeholder="e.g., ID"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Region Name
                              </label>
                              <input
                                 type="text"
                                 name="regionName"
                                 value={formData.regionName}
                                 onChange={handleInputChange}
                                 className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                 placeholder="e.g., Indonesia"
                              />
                           </div>
                        </div>

                        <div className="flex items-center gap-6 pt-2">
                           <label className="flex items-center gap-2">
                              <input
                                 type="checkbox"
                                 name="isActive"
                                 checked={formData.isActive}
                                 onChange={handleInputChange}
                                 className="rounded text-green-600"
                              />
                              <span className="text-sm">Active</span>
                           </label>
                           <label className="flex items-center gap-2">
                              <input
                                 type="checkbox"
                                 name="isBestSeller"
                                 checked={formData.isBestSeller}
                                 onChange={handleInputChange}
                                 className="rounded text-yellow-600"
                              />
                              <span className="text-sm">Best Seller</span>
                              <Star className="w-4 h-4 text-yellow-500" />
                           </label>
                        </div>
                     </div>

                     <div className="flex justify-end space-x-3 mt-6">
                        <button
                           onClick={() => setShowModal(false)}
                           className="px-4 py-2 border border-gray-600 rounded-lg text-gray-700 hover:bg-gray-800 transition-colors"
                        >
                           Cancel
                        </button>
                        <button
                           onClick={handleSave}
                           className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                           {editingPackage ? 'Update Package' : 'Create Package'}
                        </button>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </DashboardLayout>
   );
}
