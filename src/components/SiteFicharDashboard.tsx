import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Download, Search, Printer } from 'lucide-react';
import SiteFicharForm from './SiteFicharForm';
import SiteFicharPrint from './SiteFicharPrint';
import type { Database } from '../lib/database.types';

type SiteFichar = Database['public']['Tables']['site_fichar']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

interface SiteFicharWithSite extends SiteFichar {
  sites?: Site;
}

export default function SiteFicharDashboard() {
  const [ficharRecords, setFicharRecords] = useState<SiteFicharWithSite[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [printMode, setPrintMode] = useState(false);
  const [printData, setPrintData] = useState<SiteFicharWithSite[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [ficharRes, sitesRes] = await Promise.all([
      supabase
        .from('site_fichar')
        .select('*, sites (*)')
        .order('fichar_date', { ascending: false }),
      supabase.from('sites').select('*').order('site_name'),
    ]);

    if (ficharRes.data) setFicharRecords(ficharRes.data);
    if (sitesRes.data) setSites(sitesRes.data);
    setLoading(false);
  };

  const handleDeleteRecord = async (id: string) => {
    if (!confirm('Delete this attendance record?')) return;

    const { error } = await supabase.from('site_fichar').delete().eq('id', id);
    if (error) {
      alert(`Error deleting record: ${error.message}`);
    } else {
      fetchData();
    }
  };

  const filteredRecords = ficharRecords.filter((record) => {
    const siteMatch = selectedSite === 'all' || record.site_id === selectedSite;
    const searchMatch =
      record.worker_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.sites?.site_name.toLowerCase().includes(searchTerm.toLowerCase());
    return siteMatch && searchMatch;
  });

  const exportToExcel = () => {
    if (filteredRecords.length === 0) {
      alert('No records to export');
      return;
    }

    let csvContent = 'Date,Site Name,Site Number,Worker Name,Status,Notes\n';

    filteredRecords.forEach((record) => {
      const row = [
        new Date(record.fichar_date).toLocaleDateString('en-IN'),
        record.sites?.site_name || '',
        record.sites?.site_number || '',
        record.worker_name,
        record.status,
        record.notes || '',
      ]
        .map((field) => {
          const stringField = String(field || '');
          return stringField.includes(',') ? `"${stringField}"` : stringField;
        })
        .join(',');
      csvContent += row + '\n';
    });

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute(
      'download',
      `Site_Fichar_${new Date().toISOString().split('T')[0]}.csv`
    );
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    if (selectedRecords.size === 0) {
      alert('Please select records to print');
      return;
    }

    const recordsToPrint = filteredRecords.filter((r) => selectedRecords.has(r.id));
    setPrintData(recordsToPrint);
    setPrintMode(true);
  };

  if (printMode) {
    return (
      <SiteFicharPrint
        records={printData}
        onClose={() => {
          setPrintMode(false);
          setPrintData([]);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Site Fichar (Attendance Register)</h2>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Add New Entry
          </button>
        </div>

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
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by worker or site..."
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
              Export
            </button>
            <button
              onClick={handlePrint}
              disabled={selectedRecords.size === 0}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Printer size={20} />
              Print
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="text-sm font-medium text-gray-600">Total Records</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{filteredRecords.length}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="text-sm font-medium text-gray-600">Present</div>
          <div className="text-3xl font-bold text-green-600 mt-2">
            {filteredRecords.filter((r) => r.status === 'present').length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="text-sm font-medium text-gray-600">Absent</div>
          <div className="text-3xl font-bold text-red-600 mt-2">
            {filteredRecords.filter((r) => r.status === 'absent').length}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
          Loading records...
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
          No attendance records found.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedRecords(new Set(filteredRecords.map((r) => r.id)));
                        } else {
                          setSelectedRecords(new Set());
                        }
                      }}
                      checked={selectedRecords.size === filteredRecords.length && filteredRecords.length > 0}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Site
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Worker Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedRecords.has(record.id)}
                        onChange={(e) => {
                          const newSelected = new Set(selectedRecords);
                          if (e.target.checked) {
                            newSelected.add(record.id);
                          } else {
                            newSelected.delete(record.id);
                          }
                          setSelectedRecords(newSelected);
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(record.fichar_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {record.sites?.site_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {record.worker_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          record.status === 'present'
                            ? 'bg-green-100 text-green-800'
                            : record.status === 'absent'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                      {record.notes}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleDeleteRecord(record.id)}
                        className="text-red-600 hover:text-red-800 transition-colors text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <SiteFicharForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}
