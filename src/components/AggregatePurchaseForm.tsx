import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Save, X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Customer = Database['public']['Tables']['customers']['Row'];

export default function AggregatePurchaseForm() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    truck_number: '',
    royalty_number: '',
    royalty_ton: '',
    material_name: '',
    price_per_ton: '',
    gross_weight_kg: '',
    tare_weight_kg: '',
    bill_date: new Date().toISOString().split('T')[0],
  });
  const [newCustomer, setNewCustomer] = useState({
    customer_name: '',
    mobile_number: '',
    address: '',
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

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('customers')
      .insert([newCustomer])
      .select()
      .single();

    if (!error && data) {
      setCustomers([...customers, data]);
      setFormData({ ...formData, customer_id: data.id });
      setNewCustomer({ customer_name: '', mobile_number: '', address: '' });
      setShowNewCustomer(false);
    }
  };

  const getNextBillNumber = async () => {
    const { data } = await supabase
      .from('aggregate_purchases')
      .select('bill_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data && data.bill_number) {
      const currentNum = parseInt(data.bill_number.replace('JKCPL', ''));
      return `JKCPL${String(currentNum + 1).padStart(4, '0')}`;
    }
    return 'JKCPL0001';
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

    const billNumber = await getNextBillNumber();
    const netWeightTon = parseFloat(calculateNetWeight());
    const totalAmount = parseFloat(calculateTotal());

    const { error } = await supabase.from('aggregate_purchases').insert([
      {
        bill_number: billNumber,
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
      },
    ]);

    if (!error) {
      alert(`Aggregate Purchase bill created successfully! Bill Number: ${billNumber}`);
      setFormData({
        customer_id: '',
        truck_number: '',
        royalty_number: '',
        royalty_ton: '',
        material_name: '',
        price_per_ton: '',
        gross_weight_kg: '',
        tare_weight_kg: '',
        bill_date: new Date().toISOString().split('T')[0],
      });
    } else {
      alert('Error creating bill. Please try again.');
    }

    setLoading(false);
  };

  const netWeightTon = calculateNetWeight();
  const totalAmount = calculateTotal();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Save className="text-blue-600" size={32} />
        <h2 className="text-2xl font-bold text-gray-900">New Aggregate Purchase Bill</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-6">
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
            <div className="flex gap-2 items-end">
              <div className="flex-1">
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
              <button
                type="button"
                onClick={() => setShowNewCustomer(!showNewCustomer)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors"
              >
                {showNewCustomer ? <X size={20} /> : <Plus size={20} />}
              </button>
            </div>
          </div>

          {showNewCustomer && (
            <div className="md:col-span-2 lg:col-span-3 bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-semibold mb-3 text-green-900">Add New Customer</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Customer Name"
                  required
                  value={newCustomer.customer_name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, customer_name: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  required
                  value={newCustomer.mobile_number}
                  onChange={(e) => setNewCustomer({ ...newCustomer, mobile_number: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Address"
                  required
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddCustomer}
                  className="md:col-span-3 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add Customer
                </button>
              </div>
            </div>
          )}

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
            {loading ? 'Creating Bill...' : 'Create Bill'}
          </button>
        </div>
      </form>
    </div>
  );
}
