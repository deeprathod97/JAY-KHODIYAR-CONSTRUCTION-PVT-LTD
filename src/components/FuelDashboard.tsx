import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Trash2, Printer, Edit2 } from 'lucide-react';
import FuelForm from './FuelForm';
import FuelSlipPrint from './FuelSlipPrint';
import type { Database } from '../lib/database.types';

type FuelSlip = Database['public']['Tables']['fuel_slips']['Row'];
type PetrolPump = Database['public']['Tables']['petrol_pumps']['Row'];

export default function FuelDashboard() {
  const [fuelSlips, setFuelSlips] = useState<FuelSlip[]>([]);
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlip, setSelectedSlip] = useState<FuelSlip | null>(null);
  const [showPrint, setShowPrint] = useState(false);
  const [filterFuelType, setFilterFuelType] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [slipsRes, pumpsRes] = await Promise.all([
      supabase.from('fuel_slips').select('*').order('created_at', { ascending: false }),
      supabase.from('petrol_pumps').select('*'),
    ]);

    if (slipsRes.data) setFuelSlips(slipsRes.data);
    if (pumpsRes.data) setPumps(pumpsRes.data);
    setLoading(false);
  };

  const getPumpName = (pumpId: string | null) => {
    if (!pumpId) return 'N/A';
    return pumps.find((p) => p.id === pumpId)?.pump_name || 'N/A';
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this fuel slip?')) return;

    const { error } = await supabase.from('fuel_slips').delete().eq('id', id);

    if (!error) {
      alert('Fuel slip deleted successfully!');
      fetchData();
    } else {
      alert('Error deleting fuel slip. Please try again.');
    }
  };

  const filteredSlips = filterFuelType
    ? fuelSlips.filter((slip) => slip.fuel_type === filterFuelType)
    : fuelSlips;

  const totalLiters = filteredSlips.reduce((sum, slip) => sum + (slip.total_liters || 0), 0);
  const totalAmount = filteredSlips.reduce((sum, slip) => sum + (slip.total_amount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Fuel Management</h1>
        <FuelForm />
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading fuel slips...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Total Slips</p>
              <p className="text-3xl font-bold text-blue-600">{filteredSlips.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Total Liters</p>
              <p className="text-3xl font-bold text-green-600">{totalLiters.toFixed(2)}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Total Amount</p>
              <p className="text-3xl font-bold text-purple-600">₹{totalAmount.toFixed(2)}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Fuel Type:
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterFuelType('')}
                className={`px-4 py-2 rounded-lg transition ${
                  filterFuelType === ''
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterFuelType('petrol')}
                className={`px-4 py-2 rounded-lg transition ${
                  filterFuelType === 'petrol'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Petrol
              </button>
              <button
                onClick={() => setFilterFuelType('diesel')}
                className={`px-4 py-2 rounded-lg transition ${
                  filterFuelType === 'diesel'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Diesel
              </button>
            </div>
          </div>

          {filteredSlips.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
              No fuel slips found. Create one to get started.
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Slip Number
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Pump Name
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Liters
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Price/L
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSlips.map((slip) => (
                    <tr key={slip.id} className="border-b hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-sm text-gray-700">{slip.slip_number}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getPumpName(slip.petrol_pump_id)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            slip.fuel_type === 'petrol'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {slip.fuel_type.charAt(0).toUpperCase() + slip.fuel_type.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {(slip.total_liters || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        ₹{(slip.price_per_liter || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        ₹{(slip.total_amount || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedSlip(slip);
                              setShowPrint(true);
                            }}
                            className="text-blue-600 hover:text-blue-800 transition"
                            title="Print"
                          >
                            <Printer size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(slip.id)}
                            className="text-red-600 hover:text-red-800 transition"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {showPrint && selectedSlip && (
            <FuelSlipPrint
              slip={selectedSlip}
              pumpName={getPumpName(selectedSlip.petrol_pump_id)}
              onClose={() => {
                setShowPrint(false);
                setSelectedSlip(null);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
