import { X, Printer } from 'lucide-react';
import { COMPANY_INFO } from '../lib/constants';
import type { Database } from '../lib/database.types';

type Bill = Database['public']['Tables']['bills']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];
type TruckType = Database['public']['Tables']['trucks']['Row'];

interface BillWithDetails extends Bill {
  sites?: Site;
  trucks?: TruckType;
}

interface BillPrintProps {
  bill: BillWithDetails;
  onClose: () => void;
}

export default function BillPrint({ bill, onClose }: BillPrintProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg mb-4 print:hidden flex justify-between items-center p-4">
          <h2 className="text-xl font-bold">Bill Preview</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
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

        <div className="bg-white p-8 rounded-lg shadow-lg print:shadow-none" id="printable-bill">
          <div className="border-4 border-gray-800 p-6">
            <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{COMPANY_INFO.name}</h1>
              <p className="text-sm text-gray-600">{COMPANY_INFO.location}</p>
              <p className="text-sm text-gray-600">GST No: {COMPANY_INFO.gst}</p>
              <p className="text-xs text-gray-500 mt-1">{COMPANY_INFO.owners.join(' | ')}</p>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-gray-400 inline-block pb-1">
                DAMAR ROAD BILL
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm">
                  <span className="font-semibold">Bill No:</span> {bill.bill_number}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Date:</span>{' '}
                  {new Date(bill.bill_date).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm">
                  <span className="font-semibold">Site:</span> {bill.sites?.site_name}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Location:</span> {bill.sites?.location}
                </p>
              </div>
            </div>

            <table className="w-full mb-6 border-2 border-gray-800">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-gray-800 px-4 py-2 text-left text-sm">Description</th>
                  <th className="border border-gray-800 px-4 py-2 text-left text-sm">Details</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Site Number</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.sites?.site_number}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Site Incharge</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.sites?.incharge}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Truck Number</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.trucks?.truck_number}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Operator Name</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.operator_name}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Bitumen Type</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">
                    {bill.bitumen_category} - {bill.bitumen_grade}
                  </td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Supplier</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.supplier || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Total Batch</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.total_batch || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Quantity</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">{bill.quantity_tons} Tons</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 px-4 py-2 text-sm font-semibold">Rate per Ton</td>
                  <td className="border border-gray-800 px-4 py-2 text-sm">₹ {Number(bill.price_per_ton).toFixed(2)}</td>
                </tr>
                <tr className="bg-gray-100">
                  <td className="border border-gray-800 px-4 py-3 text-base font-bold">TOTAL AMOUNT</td>
                  <td className="border border-gray-800 px-4 py-3 text-base font-bold">
                    ₹ {Number(bill.total_amount).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-12 grid grid-cols-2 gap-8">
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-8">
                  <p className="text-sm font-semibold">Authorized Signatory</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-8">
                  <p className="text-sm font-semibold">Receiver's Signature</p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center text-xs text-gray-500 border-t border-gray-300 pt-4">
              <p>This is a computer-generated document and does not require a physical signature</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-bill, #printable-bill * {
            visibility: visible;
          }
          #printable-bill {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
