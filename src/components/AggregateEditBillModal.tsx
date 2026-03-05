import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Save } from 'lucide-react';
import type { Database } from '../lib/database.types';

type AggregatePurchase = Database['public']['Tables']['aggregate_purchases']['Row'];
type Customer = Database['public']['Tables']['customers']['Row'];

interface AggregateEditBillModalProps {
  bill: AggregatePurchase;
  onClose: () => void;
}

export default function AggregateEditBillModal({ bill, onClose }: AggregateEditBillModalProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: bill.customer_id,
    truck_number: bill.truck_number,
    royalty_number: bill.royalty_number,
    royalty_ton: bill.royalty_ton.toString(),
    material_name: bill.material_name,
    price_per_ton: bill.price_per_ton.toString(),
    gross_weight_kg: bill.gross_weight_kg.toString(),
    tare_weight_kg: bill.tare_weight_kg.toString(),
    bill_date: bill.bill_date,
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    const { data } = await supabase
      .from('customers')
      .select('*')
      .order('customer_name');

    if (data) setCustomers(data);
  };

  const calculateNetWeight = () => {
    if (formData.gross_weight_kg && formData.tare_weight_kg) {
      const netKg = parseFloat(formData.gross_weight_kg) - parseFloat(formData.tare_weight_kg);
      return (netKg / 1000).toFixed(2);
    }
    return '0.00';
  };

  const calculateTotal = () => {
    const netTon = parseFloat(calculateNetWeight());
    const pricePerTon = parseFloat(formData.price_per_ton) || 0;
    return (netTon * pricePerTon).toFixed(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const netWeightTon = parseFloat(calculateNetWeight());
    const totalAmount = parseFloat(calculateTotal());

    const { error } = await supabase
      .from('aggregate_purchases')
      .update({
        customer_id: formData.customer_id,
        truck_number: formData.truck_number,
        royalty_number: formData.royalty_number,
        royalty_ton: parseFloat(formData.royalty_ton),
        material_name: formData.material_name,
        price_per_ton: parseFloat(formData.price_per_ton),
        gross_weight_kg: parseFloat(formData.gross_weight_kg),
        tare_weight_kg: parseFloat(formData.tare_weight_kg),
        net_weight_ton: netWeightTon,
        total_amount: totalAmount,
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

  const netWeightTon = calculateNetWeight();
  const totalAmount = calculateTotal();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Edit Aggregate Bill</h2>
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

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Customer *
              </label>
              <select
                required
                value={formData.customer_id}
                onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.customer_name} - {customer.mobile_number}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Truck Number *
              </label>
              <input
                type="text"
                required
                value={formData.truck_number}
                onChange={(e) => setFormData({ ...formData, truck_number: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Royalty Number *
              </label>
              <input
                type="text"
                required
                value={formData.royalty_number}
                onChange={(e) => setFormData({ ...formData, royalty_number: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Royalty Ton *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.royalty_ton}
                onChange={(e) => setFormData({ ...formData, royalty_ton: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Material Name *
              </label>
              <input
                type="text"
                required
                value={formData.material_name}
                onChange={(e) => setFormData({ ...formData, material_name: e.target.value })}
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gross Weight (Kg) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.gross_weight_kg}
                onChange={(e) => setFormData({ ...formData, gross_weight_kg: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tare Weight (Kg) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.tare_weight_kg}
                onChange={(e) => setFormData({ ...formData, tare_weight_kg: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Net Weight (Ton)
              </label>
              <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-semibold text-blue-600">
                {netWeightTon}
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Amount (₹)
              </label>
              <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-bold text-2xl text-green-600">
                ₹ {totalAmount}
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
