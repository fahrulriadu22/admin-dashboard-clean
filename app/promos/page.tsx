"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import {
   Plus,
   Edit,
   Trash2,
   Loader2,
   CheckCircle,
   XCircle,
   Search,
   Tag,
   Calendar,
   Users,
   DollarSign,
   Percent,
   Globe,
   Power
} from "lucide-react";

interface PromoCode {
   id: string;
   code: string;
   discount: number;
   validUntil?: string;
   maxUses?: number;
   usedCount: number;
   minPurchase?: number;
   packageSpecific?: string[];
   isActive: boolean;
   createdAt: string;
   updatedAt: string;
}

export default function PromosPage() {
   const [promos, setPromos] = useState<PromoCode[]>([]);
   const [loading, setLoading] = useState(true);
   const [searchQuery, setSearchQuery] = useState("");
   const [showModal, setShowModal] = useState(false);
   const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);
   const [formData, setFormData] = useState({
      code: '',
      discount: 0,
      validUntil: '',
      maxUses: '',
      minPurchase: '',
      packageSpecific: '',
      isActive: true
   });

   // Fetch promos
   const fetchPromos = async () => {
      try {
         setLoading(true);
         const response = await fetch('/api/admin/promos');
         const data = await response.json();
         if (data.success) setPromos(data.data);
      } catch (error) {
         console.error('Failed to fetch promos:', error);
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchPromos();
   }, []);

   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      setFormData(prev => ({
         ...prev,
         [name]: type === 'checkbox' 
            ? (e.target as HTMLInputElement).checked 
            : value
      }));
   };

   const handleSubmit = async () => {
      try {
         const url = editingPromo 
            ? `/api/admin/promos?id=${editingPromo.id}`
            : '/api/admin/promos';
         
         const method = editingPromo ? 'PUT' : 'POST';
         
         const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               ...formData,
               discount: Number(formData.discount),
               maxUses: formData.maxUses ? Number(formData.maxUses) : null,
               minPurchase: formData.minPurchase ? Number(formData.minPurchase) : null,
               packageSpecific: formData.packageSpecific 
                  ? formData.packageSpecific.split(',').map(s => s.trim()) 
                  : null
            })
         });

         if (response.ok) {
            setShowModal(false);
            fetchPromos();
         }
      } catch (error) {
         console.error('Failed to save promo:', error);
      }
   };

   const handleDelete = async (id: string) => {
      if (!confirm('Delete this promo code?')) return;
      try {
         await fetch(`/api/admin/promos?id=${id}`, { method: 'DELETE' });
         fetchPromos();
      } catch (error) {
         console.error('Failed to delete promo:', error);
      }
   };

   const filteredPromos = promos.filter(promo =>
      promo.code.toLowerCase().includes(searchQuery.toLowerCase())
   );

   return (
      <DashboardLayout>
         <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
               <h1 className="text-3xl font-bold">🎟️ Promo Codes</h1>
               <button
                  onClick={() => {
                     setEditingPromo(null);
                     setFormData({
                        code: '', discount: 0, validUntil: '',
                        maxUses: '', minPurchase: '', packageSpecific: '', isActive: true
                     });
                     setShowModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
               >
                  <Plus className="w-4 h-4" />
                  New Promo
               </button>
            </div>

            {/* Search */}
            <div className="relative">
               <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
               <input
                  type="text"
                  placeholder="Search promo codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg"
               />
            </div>

            {/* Promo List */}
            {loading ? (
               <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" />
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredPromos.map((promo) => (
                     <div key={promo.id} className="border rounded-lg p-4 bg-gray-900 shadow-sm">
                        <div className="flex justify-between items-start">
                           <div>
                              <div className="flex items-center gap-2">
                                 <Tag className="w-4 h-4 text-blue-400" />
                                 <span className="font-mono font-bold">{promo.code}</span>
                              </div>
                              <div className="mt-2 space-y-1">
                                 <p className="text-sm">💰 Discount: ${promo.discount}</p>
                                 {promo.minPurchase && (
                                    <p className="text-sm">🛒 Min: ${promo.minPurchase}</p>
                                 )}
                                 {promo.validUntil && (
                                    <p className="text-sm">📅 Until: {new Date(promo.validUntil).toLocaleDateString()}</p>
                                 )}
                                 <p className="text-sm">👥 Used: {promo.usedCount}/{promo.maxUses || '∞'}</p>
                              </div>
                           </div>
                           <div className="flex gap-2">
                              <button
                                 onClick={() => {
                                    setEditingPromo(promo);
                                    setFormData({
                                       code: promo.code,
                                       discount: promo.discount,
                                       validUntil: promo.validUntil || '',
                                       maxUses: promo.maxUses?.toString() || '',
                                       minPurchase: promo.minPurchase?.toString() || '',
                                       packageSpecific: promo.packageSpecific?.join(', ') || '',
                                       isActive: promo.isActive
                                    });
                                    setShowModal(true);
                                 }}
                                 className="p-1 text-blue-400 hover:bg-blue-50 rounded"
                              >
                                 <Edit className="w-4 h-4" />
                              </button>
                              <button
                                 onClick={() => handleDelete(promo.id)}
                                 className="p-1 text-red-600 hover:bg-red-50 rounded"
                              >
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                           <span className={`text-xs px-2 py-1 rounded-full ${
                              promo.isActive 
                                 ? 'bg-green-100 text-green-700' 
                                 : 'bg-gray-100 text-gray-700'
                           }`}>
                              {promo.isActive ? 'Active' : 'Inactive'}
                           </span>
                        </div>
                     </div>
                  ))}
               </div>
            )}

            {/* Modal */}
            {showModal && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                  <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full">
                     <h2 className="text-xl font-bold mb-4">
                        {editingPromo ? 'Edit Promo' : 'New Promo Code'}
                     </h2>
                     
                     <div className="space-y-4">
                        <input
                           name="code"
                           placeholder="Promo Code"
                           value={formData.code}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <input
                           name="discount"
                           type="number"
                           step="0.01"
                           placeholder="Discount Amount ($)"
                           value={formData.discount}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <input
                           name="validUntil"
                           type="date"
                           placeholder="Valid Until"
                           value={formData.validUntil}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <input
                           name="maxUses"
                           type="number"
                           placeholder="Max Uses (optional)"
                           value={formData.maxUses}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <input
                           name="minPurchase"
                           type="number"
                           step="0.01"
                           placeholder="Min Purchase (optional)"
                           value={formData.minPurchase}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <input
                           name="packageSpecific"
                           placeholder="Package Codes (comma separated)"
                           value={formData.packageSpecific}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border rounded-lg"
                        />
                        
                        <label className="flex items-center gap-2">
                           <input
                              type="checkbox"
                              name="isActive"
                              checked={formData.isActive}
                              onChange={handleInputChange}
                              className="rounded"
                           />
                           Active
                        </label>
                     </div>

                     <div className="flex justify-end gap-3 mt-6">
                        <button
                           onClick={() => setShowModal(false)}
                           className="px-4 py-2 border rounded-lg hover:bg-gray-800"
                        >
                           Cancel
                        </button>
                        <button
                           onClick={handleSubmit}
                           className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                           Save
                        </button>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </DashboardLayout>
   );
}
