import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Save } from 'lucide-react';
import { BITUMEN_CATEGORIES } from '../lib/constants';
import type { Database } from '../lib/database.types';

type Bill = Database['public']['Tables']['bills']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];
type TruckType = Database['public']['Tables']['trucks']['Row'];

interface EditBillModalProps {
  bill: Bill;
  onClose: () => void;
}

export default function EditBillModal({ bill, onClose }: EditBillModalProps) {
  const [sites, setSites] = useState<Site[]>([]);
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    site_id: bill.site_id,
    truck_id: bill.truck_id,
    operator_name: bill.operator_name,
    bitumen_category: bill.bitumen_category,
    bitumen_grade: bill.bitumen_grade,
    quantity_tons: bill.quantity_tons.toString(),
    price_per_ton: bill.price_per_ton.toString(),
    total_batch: bill.total_batch,
    supplier: bill.supplier,
    bill_date: bill.bill_date,
  });

  useEffect(() => {
    fetchSitesAndTrucks();
  }, []);

  const fetchSitesAndTrucks = async () => {
    const [sitesRes, trucksRes] = await Promise.all([
      supabase.from('sites').select('*').order('site_name'),
      supabase.from('trucks').select('*').order('truck_number'),
    ]);

    if (sitesRes.data) setSites(sitesRes.data);
    if (trucksRes.data) setTrucks(trucksRes.data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const totalAmount = parseFloat(formData.quantity_tons) * parseFloat(formData.price_per_ton);

    const { error } = await supabase
      .from('bills')
      .update({
        site_id: formData.site_id,
        truck_id: formData.truck_id,
        operator_name: formData.operator_name,
        bitumen_category: formData.bitumen_category,
        bitumen_grade: formData.bitumen_grade,
        quantity_tons: parseFloat(formData.quantity_tons),
        price_per_ton: parseFloat(formData.price_per_ton),
        total_amount: totalAmount,
        total_batch: formData.total_batch,
        supplier: formData.supplier,
        bill_date: formData.bill_date,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bill.id);

    if (!error) {
      alert('Bill updated successfully!');
      onClose();
    } else {
      alert('Error updating bill. Please try again.');
    }

    setLoading(false);
  };

  const totalAmount = formData.quantity_tons && formData.price_per_ton
    ? (parseFloat(formData.quantity_tons) * parseFloat(formData.price_per_ton)).toFixed(2)
    : '0.00';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Edit Bill</h2>
            <p className="text-sm text-gray-600">Bill No: {bill.bill_number}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bill Date *
              </label>
              <input
                type="date"
                required
                value={formData.bill_date}
                onChange={(e) => setFormData({ ...formData, bill_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Site *
              </label>
              <select
                required
                value={formData.site_id}
                onChange={(e) => setFormData({ ...formData, site_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a site</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.site_number} - {site.site_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Truck *
              </label>
              <select
                required
                value={formData.truck_id}
                onChange={(e) => setFormData({ ...formData, truck_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a truck</option>
                {trucks.map((truck) => (
                  <option key={truck.id} value={truck.id}>
                    {truck.truck_number} ({truck.wheels} Wheeler)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Operator Name *
              </label>
              <input
                type="text"
                required
                value={formData.operator_name}
                onChange={(e) => setFormData({ ...formData, operator_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Supplier
              </label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Batch
              </label>
              <input
                type="text"
                value={formData.total_batch}
                onChange={(e) => setFormData({ ...formData, total_batch: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bitumen Category *
              </label>
              <select
                required
                value={formData.bitumen_category}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    bitumen_category: e.target.value,
                    bitumen_grade: '',
                  });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose category</option>
                {Object.keys(BITUMEN_CATEGORIES).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bitumen Grade/Type *
              </label>
              <select
                required
                value={formData.bitumen_grade}
                onChange={(e) => setFormData({ ...formData, bitumen_grade: e.target.value })}
                disabled={!formData.bitumen_category}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">Choose grade</option>
                {formData.bitumen_category &&
                  BITUMEN_CATEGORIES[formData.bitumen_category as keyof typeof BITUMEN_CATEGORIES].map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity (Tons) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.quantity_tons}
                onChange={(e) => setFormData({ ...formData, quantity_tons: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price per Ton (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.price_per_ton}
                onChange={(e) => setFormData({ ...formData, price_per_ton: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-end">
              <div className="w-full">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Amount (₹)
                </label>
                <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-semibold text-lg text-blue-600">
                  ₹ {totalAmount}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              <Save size={20} />
              {loading ? 'Updating Bill...' : 'Update Bill'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
