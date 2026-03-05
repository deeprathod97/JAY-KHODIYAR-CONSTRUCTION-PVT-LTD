import { X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type FuelSlip = Database['public']['Tables']['fuel_slips']['Row'];

interface FuelSlipPrintProps {
  slip: FuelSlip;
  pumpName: string;
  onClose: () => void;
}

export default function FuelSlipPrint({ slip, pumpName, onClose }: FuelSlipPrintProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Fuel Slip</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-8 print:p-0">
          <div id="print-content" className="space-y-6">
            <div className="text-center border-b-2 border-gray-800 pb-4">
              <h1 className="text-3xl font-bold text-gray-800">FUEL SLIP</h1>
              <p className="text-gray-600 mt-2">Petrol Pump Receipt</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Slip Number</p>
                <p className="text-lg font-bold text-gray-800">{slip.slip_number}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Date</p>
                <p className="text-lg font-bold text-gray-800">
                  {new Date(slip.created_at || '').toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>

            <div className="border-t border-b py-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Petrol Pump Name:</span>
                <span className="font-semibold text-gray-800">{pumpName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Fuel Lane:</span>
                <span className="font-semibold text-gray-800">{slip.fuel_lane_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Fuel Type:</span>
                <span className="font-semibold text-gray-800">
                  {slip.fuel_type.charAt(0).toUpperCase() + slip.fuel_type.slice(1)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-lg">
                <span className="text-gray-700">Total Liters:</span>
                <span className="font-bold text-gray-800">
                  {(slip.total_liters || 0).toFixed(2)} L
                </span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="text-gray-700">Price per Liter:</span>
                <span className="font-bold text-gray-800">
                  ₹{(slip.price_per_liter || 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
              <div className="flex justify-between items-center">
                <span className="text-xl text-gray-700 font-semibold">Total Amount:</span>
                <span className="text-3xl font-bold text-blue-600">
                  ₹{(slip.total_amount || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {slip.notes && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Notes:</p>
                <p className="text-gray-800">{slip.notes}</p>
              </div>
            )}

            <div className="text-center text-sm text-gray-500 pt-4 border-t">
              <p>This is a computer-generated document</p>
              <p>Generated on {new Date(slip.created_at || '').toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 px-8 py-4 border-t flex gap-2 print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Print / Download as PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
          >
            Close
          </button>
        </div>
      </div>

      <style>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          .fixed {
            position: static;
            background: white;
          }
          .print\\:hidden {
            display: none;
          }
          .print\\:p-0 {
            padding: 0;
          }
        }
      `}</style>
    </div>
  );
}
