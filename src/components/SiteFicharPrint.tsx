import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type SiteFichar = Database['public']['Tables']['site_fichar']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

interface SiteFicharWithSite extends SiteFichar {
  sites?: Site;
}

interface SiteFicharPrintProps {
  records: SiteFicharWithSite[];
  onClose: () => void;
}

export default function SiteFicharPrint({ records, onClose }: SiteFicharPrintProps) {
  useEffect(() => {
    window.print();
  }, []);

  const groupedBySite = records.reduce(
    (acc, record) => {
      const siteKey = record.sites?.site_name || 'Unknown';
      if (!acc[siteKey]) {
        acc[siteKey] = [];
      }
      acc[siteKey].push(record);
      return acc;
    },
    {} as Record<string, SiteFicharWithSite[]>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <button
        onClick={onClose}
        className="fixed top-4 right-4 p-2 bg-white rounded-lg shadow-md hover:bg-gray-100 transition-colors print:hidden z-50"
      >
        <X size={24} />
      </button>

      <div className="max-w-4xl mx-auto bg-white p-8 shadow-lg print:shadow-none">
        <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Site Fichar</h1>
          <p className="text-gray-600 mt-2">Worker Attendance Register</p>
          <p className="text-sm text-gray-500 mt-1">
            Printed on {new Date().toLocaleDateString('en-IN')}
          </p>
        </div>

        {Object.entries(groupedBySite).map(([siteName, siteRecords]) => (
          <div key={siteName} className="mb-12 page-break">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900 border-b-2 border-gray-400 pb-2">
                {siteName}
              </h2>
              <p className="text-sm text-gray-600 mt-2">
                Total Entries: {siteRecords.length}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-200 border-2 border-gray-800">
                    <th className="border border-gray-800 px-4 py-2 text-left font-bold">
                      Date
                    </th>
                    <th className="border border-gray-800 px-4 py-2 text-left font-bold">
                      Worker Name
                    </th>
                    <th className="border border-gray-800 px-4 py-2 text-left font-bold">
                      Status
                    </th>
                    <th className="border border-gray-800 px-4 py-2 text-left font-bold">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {siteRecords.map((record, idx) => (
                    <tr key={record.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border border-gray-800 px-4 py-2">
                        {new Date(record.fichar_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="border border-gray-800 px-4 py-2">
                        {record.worker_name}
                      </td>
                      <td className="border border-gray-800 px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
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
                      <td className="border border-gray-800 px-4 py-2 text-xs">
                        {record.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-xs text-gray-600 space-y-1">
              <p>
                Present: {siteRecords.filter((r) => r.status === 'present').length}
              </p>
              <p>
                Absent: {siteRecords.filter((r) => r.status === 'absent').length}
              </p>
              <p>
                Half Day: {siteRecords.filter((r) => r.status === 'half_day').length}
              </p>
            </div>
          </div>
        ))}

        <div className="mt-8 pt-8 border-t border-gray-300 text-center text-xs text-gray-500">
          <p>This is an official record. For more information, contact the site management.</p>
        </div>
      </div>
    </div>
  );
}
