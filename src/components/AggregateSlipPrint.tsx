import { X, Printer } from 'lucide-react';
import { COMPANY_INFO } from '../lib/constants';
import type { Database } from '../lib/database.types';

type AggregatePurchase = Database['public']['Tables']['aggregate_purchases']['Row'];
type Customer = Database['public']['Tables']['customers']['Row'];

interface AggregateBillWithDetails extends AggregatePurchase {
  customers?: Customer;
}

interface AggregateSlipPrintProps {
  bill: AggregateBillWithDetails;
  onClose: () => void;
}

export default function AggregateSlipPrint({ bill, onClose }: AggregateSlipPrintProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg mb-4 print:hidden flex justify-between items-center p-4">
          <h2 className="text-xl font-bold">Aggregate Purchase Slip</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Printer size={20} />
              Print
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              <X size={20} />
              Close
            </button>
          </div>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-lg print:shadow-none" id="printable-aggregate-slip">
          <div className="border-4 border-green-700 p-6">
            <div className="text-center border-b-2 border-green-700 pb-4 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{COMPANY_INFO.name}</h1>
              <p className="text-sm text-gray-600">{COMPANY_INFO.location}</p>
              <p className="text-sm text-gray-600">GST No: {COMPANY_INFO.gst}</p>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-green-700 border-b-2 border-green-400 inline-block pb-1">
                AGGREGATE DELIVERY SLIP
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm mb-1">
                  <span className="font-semibold">Slip No:</span> SLP-{bill.bill_number}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Date:</span>{' '}
                  {new Date(bill.bill_date).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm mb-1">
                  <span className="font-semibold">Time:</span> {new Date().toLocaleTimeString('en-IN')}
                </p>
              </div>
            </div>

            <div className="border-2 border-green-700 p-4 mb-6">
              <h3 className="font-bold text-lg mb-3 text-green-700">Customer Information</h3>
              <div className="grid grid-cols-2 gap-3">
                <p className="text-sm">
                  <span className="font-semibold">Name:</span> {bill.customers?.customer_name}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Mobile:</span> {bill.customers?.mobile_number}
                </p>
                <p className="text-sm col-span-2">
                  <span className="font-semibold">Address:</span> {bill.customers?.address}
                </p>
              </div>
            </div>

            <div className="border-2 border-green-700 p-4 mb-6">
              <h3 className="font-bold text-lg mb-3 text-green-700">Delivery Details</h3>
              <table className="w-full">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold w-1/3">Truck Number</td>
                    <td className="py-2 text-sm">{bill.truck_number}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Royalty Number</td>
                    <td className="py-2 text-sm">{bill.royalty_number}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Royalty Ton</td>
                    <td className="py-2 text-sm">{bill.royalty_ton}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Material</td>
                    <td className="py-2 text-sm">{bill.material_name}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Gross Weight</td>
                    <td className="py-2 text-sm">{bill.gross_weight_kg} Kg</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Tare Weight</td>
                    <td className="py-2 text-sm">{bill.tare_weight_kg} Kg</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-sm font-semibold">Net Weight</td>
                    <td className="py-2 text-sm font-bold text-green-700">{bill.net_weight_ton} Ton</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-sm font-semibold">Rate/Ton</td>
                    <td className="py-2 text-sm">₹ {Number(bill.price_per_ton).toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border-2 border-green-700 bg-green-50 p-4 mb-6">
              <p className="text-sm font-semibold mb-2">Reference Bill:</p>
              <p className="text-xl font-bold text-green-700">{bill.bill_number}</p>
            </div>

            <div className="border-2 border-yellow-500 bg-yellow-50 p-3 mb-6">
              <p className="text-xs font-semibold text-center">
                This aggregate material is authorized for delivery to the above customer only
              </p>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-8">
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-6">
                  <p className="text-xs font-semibold">Issued By</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-6">
                  <p className="text-xs font-semibold">Truck Driver</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-6">
                  <p className="text-xs font-semibold">Customer Sign</p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center text-xs text-gray-500 border-t border-gray-300 pt-4">
              <p>This slip is valid only for the mentioned date and material</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-aggregate-slip, #printable-aggregate-slip * {
            visibility: visible;
          }
          #printable-aggregate-slip {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
