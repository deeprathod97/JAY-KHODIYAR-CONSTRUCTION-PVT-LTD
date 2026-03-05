import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { BITUMEN_CATEGORIES } from '../lib/constants';
import { FileText, Save, Plus, X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Site = Database['public']['Tables']['sites']['Row'];
type TruckType = Database['public']['Tables']['trucks']['Row'];
type BitumenType = Database['public']['Tables']['bitumen_types']['Row'];
type Operator = Database['public']['Tables']['operators']['Row'];
type Supplier = Database['public']['Tables']['suppliers']['Row'];

export default function BillForm() {
  const [sites, setSites] = useState<Site[]>([]);
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [bitumenPrices, setBitumenPrices] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(false);
  const [showAddOperator, setShowAddOperator] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [newOperator, setNewOperator] = useState('');
  const [newSupplier, setNewSupplier] = useState('');
  const [formData, setFormData] = useState({
    site_id: '',
    truck_id: '',
    operator_name: '',
    bitumen_category: '',
    bitumen_grade: '',
    quantity_tons: '',
    price_per_ton: '',
    total_batch: '',
    supplier: '',
    bill_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchSitesAndTrucks();
    fetchBitumenPrices();
    fetchOperatorsAndSuppliers();
  }, []);

  const fetchSitesAndTrucks = async () => {
    const [sitesRes, trucksRes] = await Promise.all([
      supabase.from('sites').select('*').order('site_name'),
      supabase.from('trucks').select('*').order('truck_number'),
    ]);

    if (sitesRes.data) setSites(sitesRes.data);
    if (trucksRes.data) setTrucks(trucksRes.data);
  };

  const fetchOperatorsAndSuppliers = async () => {
    const [operatorsRes, suppliersRes] = await Promise.all([
      supabase.from('operators').select('*').order('name'),
      supabase.from('suppliers').select('*').order('name'),
    ]);

    if (operatorsRes.data) setOperators(operatorsRes.data);
    if (suppliersRes.data) setSuppliers(suppliersRes.data);
  };

  const fetchBitumenPrices = async () => {
    const { data } = await supabase
      .from('bitumen_types')
      .select('grade, price');

    if (data) {
      const priceMap = new Map<string, number>();
      data.forEach((item: any) => {
        priceMap.set(item.grade, parseFloat(item.price));
      });
      setBitumenPrices(priceMap);
    }
  };

  const addOperator = async () => {
    if (!newOperator.trim()) return;

    const { error } = await supabase.from('operators').insert([
      { name: newOperator.trim() }
    ]);

    if (!error) {
      setNewOperator('');
      setShowAddOperator(false);
      fetchOperatorsAndSuppliers();
    } else {
      console.error('Error adding operator:', error);
      alert(`Error adding operator: ${error.message}`);
    }
  };

  const addSupplier = async () => {
    if (!newSupplier.trim()) return;

    const { error } = await supabase.from('suppliers').insert([
      { name: newSupplier.trim() }
    ]);

    if (!error) {
      setNewSupplier('');
      setShowAddSupplier(false);
      fetchOperatorsAndSuppliers();
    } else {
      console.error('Error adding supplier:', error);
      alert(`Error adding supplier: ${error.message}`);
    }
  };

  const getNextBillNumber = async () => {
    const { data } = await supabase
      .from('bills')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const billNumber = await getNextBillNumber();
    const totalAmount = parseFloat(formData.quantity_tons) * parseFloat(formData.price_per_ton);

    const { error } = await supabase.from('bills').insert([
      {
        bill_number: billNumber,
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
      },
    ]);

    if (!error) {
      alert(`Bill created successfully! Bill Number: ${billNumber}`);
      setFormData({
        site_id: '',
        truck_id: '',
        operator_name: '',
        bitumen_category: '',
        bitumen_grade: '',
        quantity_tons: '',
        price_per_ton: '',
        total_batch: '',
        supplier: '',
        bill_date: new Date().toISOString().split('T')[0],
      });
    } else {
      alert('Error creating bill. Please try again.');
    }

    setLoading(false);
  };

  const totalAmount = formData.quantity_tons && formData.price_per_ton
    ? (parseFloat(formData.quantity_tons) * parseFloat(formData.price_per_ton)).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <FileText className="text-blue-600" size={32} />
        <h2 className="text-2xl font-bold text-gray-900">New Damar Road Bill</h2>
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
            {!showAddOperator ? (
              <div className="flex gap-2">
                <select
                  required
                  value={formData.operator_name}
                  onChange={(e) => setFormData({ ...formData, operator_name: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Operator</option>
                  {operators.map((op) => (
                    <option key={op.id} value={op.name}>
                      {op.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddOperator(true)}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  title="Add new operator"
                >
                  <Plus size={20} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter operator name"
                  value={newOperator}
                  onChange={(e) => setNewOperator(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addOperator}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Save size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddOperator(false);
                    setNewOperator('');
                  }}
                  className="px-3 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier
            </label>
            {!showAddSupplier ? (
              <div className="flex gap-2">
                <select
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map((supp) => (
                    <option key={supp.id} value={supp.name}>
                      {supp.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddSupplier(true)}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  title="Add new supplier"
                >
                  <Plus size={20} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter supplier name"
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addSupplier}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Save size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddSupplier(false);
                    setNewSupplier('');
                  }}
                  className="px-3 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            )}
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
              onChange={(e) => {
                const grade = e.target.value;
                const price = bitumenPrices.get(grade);
                setFormData({
                  ...formData,
                  bitumen_grade: grade,
                  price_per_ton: price ? price.toString() : formData.price_per_ton,
                });
              }}
              disabled={!formData.bitumen_category}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Choose grade</option>
              {formData.bitumen_category &&
                BITUMEN_CATEGORIES[formData.bitumen_category as keyof typeof BITUMEN_CATEGORIES].map((grade) => {
                  const price = bitumenPrices.get(grade);
                  return (
                    <option key={grade} value={grade}>
                      {grade} {price ? `- ₹${price.toLocaleString('en-IN')}` : ''}
                    </option>
                  );
                })}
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
            {loading ? 'Creating Bill...' : 'Create Bill'}
          </button>
        </div>
      </form>
    </div>
  );
}
