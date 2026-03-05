import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Save, X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type PetrolPump = Database['public']['Tables']['petrol_pumps']['Row'];

export default function FuelForm() {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [formData, setFormData] = useState({
    slip_number: '',
    petrol_pump_id: '',
    fuel_type: 'petrol',
    total_liters: '',
    price_per_liter: '',
    fuel_lane_name: '',
    notes: '',
  });

  useEffect(() => {
    fetchPumps();
  }, []);

  const fetchPumps = async () => {
    const { data } = await supabase
      .from('petrol_pumps')
      .select('*')
      .order('pump_name');

    if (data) setPumps(data);
  };

  const calculateTotal = (liters: string, price: string) => {
    const l = parseFloat(liters) || 0;
    const p = parseFloat(price) || 0;
    return (l * p).toFixed(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const total_amount = calculateTotal(formData.total_liters, formData.price_per_liter);

    const { error } = await supabase
      .from('fuel_slips')
      .insert([
        {
          slip_number: formData.slip_number,
          petrol_pump_id: formData.petrol_pump_id,
          fuel_type: formData.fuel_type,
          total_liters: parseFloat(formData.total_liters),
          price_per_liter: parseFloat(formData.price_per_liter),
          total_amount: parseFloat(total_amount),
          fuel_lane_name: formData.fuel_lane_name,
          notes: formData.notes,
        },
      ]);

    if (!error) {
      alert('Fuel slip added successfully!');
      setFormData({
        slip_number: '',
        petrol_pump_id: '',
        fuel_type: 'petrol',
        total_liters: '',
        price_per_liter: '',
        fuel_lane_name: '',
        notes: '',
      });
      setShowForm(false);
    } else {
      alert('Error adding fuel slip. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Add Fuel Slip
        </button>
      ) : (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">New Fuel Slip</h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slip Number *
                </label>
                <input
                  type="text"
                  value={formData.slip_number}
                  onChange={(e) =>
                    setFormData({ ...formData, slip_number: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter slip number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Petrol Pump Name *
                </label>
                <select
                  value={formData.petrol_pump_id}
                  onChange={(e) =>
                    setFormData({ ...formData, petrol_pump_id: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Pump</option>
                  {pumps.map((pump) => (
                    <option key={pump.id} value={pump.id}>
                      {pump.pump_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type *
                </label>
                <select
                  value={formData.fuel_type}
                  onChange={(e) =>
                    setFormData({ ...formData, fuel_type: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Lane Name *
                </label>
                <input
                  type="text"
                  value={formData.fuel_lane_name}
                  onChange={(e) =>
                    setFormData({ ...formData, fuel_lane_name: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter lane name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Liters *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.total_liters}
                  onChange={(e) =>
                    setFormData({ ...formData, total_liters: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price Per Liter *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price_per_liter}
                  onChange={(e) =>
                    setFormData({ ...formData, price_per_liter: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional notes"
                  rows={3}
                />
              </div>

              {formData.total_liters && formData.price_per_liter && (
                <div className="md:col-span-2 bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">
                    Total Amount: ₹{calculateTotal(formData.total_liters, formData.price_per_liter)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                <Save size={20} />
                {loading ? 'Submitting...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
