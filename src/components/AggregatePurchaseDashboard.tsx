import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Printer, FileText, DollarSign, Edit2, Trash2, Search } from 'lucide-react';
import AggregateBillPrint from './AggregateBillPrint';
import AggregateSlipPrint from './AggregateSlipPrint';
import AggregatePaymentModal from './AggregatePaymentModal';
import AggregateEditBillModal from './AggregateEditBillModal';
import type { Database } from '../lib/database.types';

type AggregatePurchase = Database['public']['Tables']['aggregate_purchases']['Row'];
type Customer = Database['public']['Tables']['customers']['Row'];

interface AggregateBillWithDetails extends AggregatePurchase {
  customers?: Customer;
  total_paid?: number;
}

export default function AggregatePurchaseDashboard() {
  const [bills, setBills] = useState<AggregateBillWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBill, setSelectedBill] = useState<AggregateBillWithDetails | null>(null);
  const [printMode, setPrintMode] = useState<'bill' | 'slip' | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    setLoading(true);
    const { data: billsData } = await supabase
      .from('aggregate_purchases')
      .select(`
        *,
        customers (*)
      `)
      .order('created_at', { ascending: false });

    if (billsData) {
      const billsWithPayments = await Promise.all(
        billsData.map(async (bill) => {
          const { data: payments } = await supabase
            .from('aggregate_payments')
            .select('amount_paid')
            .eq('bill_id', bill.id);

          const totalPaid = payments?.reduce((sum, p) => sum + Number(p.amount_paid), 0) || 0;
          return { ...bill, total_paid: totalPaid };
        })
      );
      setBills(billsWithPayments);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this bill?')) {
      const { error } = await supabase.from('aggregate_purchases').delete().eq('id', id);
      if (!error) {
        fetchBills();
      }
    }
  };

  const handlePrintBill = (bill: AggregateBillWithDetails) => {
    setSelectedBill(bill);
    setPrintMode('bill');
  };

  const handlePrintSlip = (bill: AggregateBillWithDetails) => {
    setSelectedBill(bill);
    setPrintMode('slip');
  };

  const handlePayment = (bill: AggregateBillWithDetails) => {
    setSelectedBill(bill);
    setShowPaymentModal(true);
  };

  const handleEdit = (bill: AggregateBillWithDetails) => {
    setSelectedBill(bill);
    setShowEditModal(true);
  };

  const filteredBills = bills.filter(
    (bill) =>
      bill.bill_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.customers?.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.truck_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (printMode && selectedBill) {
    return printMode === 'bill' ? (
      <AggregateBillPrint
        bill={selectedBill}
        onClose={() => {
          setPrintMode(null);
          setSelectedBill(null);
        }}
      />
    ) : (
      <AggregateSlipPrint
        bill={selectedBill}
        onClose={() => {
          setPrintMode(null);
          setSelectedBill(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Aggregate Purchase Dashboard</h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search bills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="text-sm font-medium text-gray-600">Total Bills</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{bills.length}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="text-sm font-medium text-gray-600">Total Amount</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            ₹{bills.reduce((sum, bill) => sum + Number(bill.total_amount), 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="text-sm font-medium text-gray-600">Pending Amount</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            ₹
            {bills
              .reduce((sum, bill) => sum + (Number(bill.total_amount) - Number(bill.total_paid || 0)), 0)
              .toFixed(2)}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading bills...</div>
        ) : filteredBills.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {searchTerm ? 'No bills match your search.' : 'No aggregate purchase bills found.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bill Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Material
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Weight (Ton)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBills.map((bill) => {
                  const pending = Number(bill.total_amount) - Number(bill.total_paid || 0);
                  return (
                    <tr key={bill.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                        {bill.bill_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(bill.bill_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {bill.customers?.customer_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {bill.material_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {bill.net_weight_ton} T
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        ₹{Number(bill.total_amount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            pending <= 0
                              ? 'bg-green-100 text-green-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {pending <= 0 ? 'Paid' : `₹${pending.toFixed(2)} Pending`}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handlePrintBill(bill)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                            title="Print Bill"
                          >
                            <Printer size={18} />
                          </button>
                          <button
                            onClick={() => handlePrintSlip(bill)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded"
                            title="Print Slip"
                          >
                            <FileText size={18} />
                          </button>
                          <button
                            onClick={() => handlePayment(bill)}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded"
                            title="Add Payment"
                          >
                            <DollarSign size={18} />
                          </button>
                          <button
                            onClick={() => handleEdit(bill)}
                            className="p-2 text-orange-600 hover:bg-orange-50 rounded"
                            title="Edit Bill"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(bill.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            title="Delete Bill"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showPaymentModal && selectedBill && (
        <AggregatePaymentModal
          bill={selectedBill}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedBill(null);
            fetchBills();
          }}
        />
      )}

      {showEditModal && selectedBill && (
        <AggregateEditBillModal
          bill={selectedBill}
          onClose={() => {
            setShowEditModal(false);
            setSelectedBill(null);
            fetchBills();
          }}
        />
      )}
    </div>
  );
}
