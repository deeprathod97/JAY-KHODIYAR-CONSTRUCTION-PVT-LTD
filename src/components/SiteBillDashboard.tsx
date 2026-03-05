import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Printer, Download, Search, Filter } from 'lucide-react';
import BillPrint from './BillPrint';
import type { Database } from '../lib/database.types';

type Bill = Database['public']['Tables']['bills']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];
type TruckType = Database['public']['Tables']['trucks']['Row'];

interface BillWithDetails extends Bill {
  sites?: Site;
  trucks?: TruckType;
}

export default function SiteBillDashboard() {
  const [bills, setBills] = useState<BillWithDetails[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBill, setSelectedBill] = useState<BillWithDetails | null>(null);
  const [printMode, setPrintMode] = useState(false);

  useEffect(() => {
    fetchBillsAndSites();
  }, []);

  const fetchBillsAndSites = async () => {
    setLoading(true);
    const [billsRes, sitesRes] = await Promise.all([
      supabase
        .from('bills')
        .select('*, sites (*), trucks (*)')
        .order('bill_date', { ascending: false }),
      supabase.from('sites').select('*').order('site_name'),
    ]);

    if (billsRes.data) setBills(billsRes.data);
    if (sitesRes.data) setSites(sitesRes.data);
    setLoading(false);
  };

  const exportToExcel = () => {
    if (filteredBills.length === 0) {
      alert('No bills to export');
      return;
    }

    let csvContent = 'Bill Number,Date,Site Name,Site Number,Location,Truck Number,Operator,Bitumen Type,Grade,Quantity (Tons),Price per Ton,Total Amount\n';

    filteredBills.forEach((bill) => {
      const row = [
        bill.bill_number,
        new Date(bill.bill_date).toLocaleDateString('en-IN'),
        bill.sites?.site_name || '',
        bill.sites?.site_number || '',
        bill.sites?.location || '',
        bill.trucks?.truck_number || '',
        bill.operator_name,
        bill.bitumen_category,
        bill.bitumen_grade,
        bill.quantity_tons,
        bill.price_per_ton,
        bill.total_amount,
      ]
        .map((field) => {
          const stringField = String(field || '');
          return stringField.includes(',') ? `"${stringField}"` : stringField;
        })
        .join(',');
      csvContent += row + '\n';
    });

    csvContent += `\n\nTotal Bills,${filteredBills.length}\n`;
    csvContent += `Total Amount,${filteredBills.reduce((sum, bill) => sum + Number(bill.total_amount), 0).toFixed(2)}\n`;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute(
      'download',
      `Site_Bills_${new Date().toISOString().split('T')[0]}.csv`
    );
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const filteredBills = bills.filter((bill) => {
    const siteMatch = selectedSite === 'all' || bill.site_id === selectedSite;
    const searchMatch =
      bill.bill_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.sites?.site_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.operator_name.toLowerCase().includes(searchTerm.toLowerCase());
    return siteMatch && searchMatch;
  });

  const billsByBitumen = filteredBills.reduce(
    (acc, bill) => {
      const key = `${bill.bitumen_category} - ${bill.bitumen_grade}`;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(bill);
      return acc;
    },
    {} as Record<string, BillWithDetails[]>
  );

  if (printMode && selectedBill) {
    return (
      <BillPrint
        bill={selectedBill}
        onClose={() => {
          setPrintMode(false);
          setSelectedBill(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Site Bills Report</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Site
            </label>
            <select
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.site_name} ({site.site_number})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Bills
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by bill, site, operator..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={exportToExcel}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download size={20} />
              Export Excel
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="text-sm font-medium text-gray-600">Total Bills</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{filteredBills.length}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="text-sm font-medium text-gray-600">Total Quantity</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            {filteredBills.reduce((sum, bill) => sum + Number(bill.quantity_tons), 0).toFixed(2)} T
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="text-sm font-medium text-gray-600">Total Amount</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            ₹{filteredBills.reduce((sum, bill) => sum + Number(bill.total_amount), 0).toFixed(2)}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
          Loading bills...
        </div>
      ) : filteredBills.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
          No bills found matching your filters.
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(billsByBitumen).map(([bitumenType, typeBills]) => (
            <div key={bitumenType} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Filter size={20} />
                  {bitumenType}
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bill #
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Site
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Operator
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Truck
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Qty (T)
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {typeBills.map((bill) => (
                      <tr key={bill.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                          {bill.bill_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(bill.bill_date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {bill.sites?.site_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {bill.sites?.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {bill.operator_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {bill.trucks?.truck_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                          {bill.quantity_tons}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-green-600">
                          ₹{Number(bill.total_amount).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => {
                              setSelectedBill(bill);
                              setPrintMode(true);
                            }}
                            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                          >
                            <Printer size={16} />
                            Print
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                    <tr>
                      <td colSpan={6} className="px-6 py-3 text-right font-semibold text-gray-900">
                        Subtotal:
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-gray-900">
                        {typeBills.reduce((sum, bill) => sum + Number(bill.quantity_tons), 0).toFixed(2)} T
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-green-600">
                        ₹{typeBills.reduce((sum, bill) => sum + Number(bill.total_amount), 0).toFixed(2)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
