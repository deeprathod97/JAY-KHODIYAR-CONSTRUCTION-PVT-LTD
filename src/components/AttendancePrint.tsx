import { X, Printer } from 'lucide-react';
import { COMPANY_INFO } from '../lib/constants';
import type { Database } from '../lib/database.types';

type Employee = Database['public']['Tables']['employees']['Row'];
type Attendance = Database['public']['Tables']['attendance']['Row'];

interface AttendanceWithEmployee extends Attendance {
  employees?: Employee;
}

interface AttendancePrintProps {
  employee: Employee;
  month: Date;
  attendanceData: Map<string, AttendanceWithEmployee>;
  onClose: () => void;
}

export default function AttendancePrint({
  employee,
  month,
  attendanceData,
  onClose,
}: AttendancePrintProps) {
  const handlePrint = () => {
    window.print();
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const calculateStats = () => {
    let present = 0;
    let absent = 0;
    let half_day = 0;

    attendanceData.forEach((record) => {
      switch (record.status) {
        case 'present':
          present++;
          break;
        case 'absent':
          absent++;
          break;
        case 'half_day':
          half_day++;
          break;
      }
    });

    return { present, absent, half_day };
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'present':
        return 'P';
      case 'absent':
        return 'A';
      case 'half_day':
        return 'H';
      default:
        return '';
    }
  };

  const monthName = month.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = getDaysInMonth(month);
  const stats = calculateStats();
  const attendanceDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dateStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(i + 1).padStart(2, '0')}`;
    return { day: i + 1, record: attendanceData.get(dateStr) };
  });

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg mb-4 print:hidden flex justify-between items-center p-4">
          <h2 className="text-xl font-bold">Attendance Report</h2>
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

        <div className="bg-white p-8 rounded-lg shadow-lg print:shadow-none" id="printable-attendance">
          <div className="border-4 border-gray-800 p-6">
            <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{COMPANY_INFO.name}</h1>
              <p className="text-sm text-gray-600">{COMPANY_INFO.location}</p>
              <p className="text-sm text-gray-600">GST No: {COMPANY_INFO.gst}</p>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-gray-400 inline-block pb-1">
                ATTENDANCE REPORT
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-sm mb-1">
                  <span className="font-semibold">Employee Name:</span> {employee.name}
                </p>
                <p className="text-sm mb-1">
                  <span className="font-semibold">Work Name:</span> {employee.work_name}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Mobile:</span> {employee.mobile_number || '-'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm mb-1">
                  <span className="font-semibold">Month:</span> {monthName}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Date of Report:</span>{' '}
                  {new Date().toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>

            <div className="border-2 border-gray-800 mb-6">
              <div className="bg-gray-200 px-4 py-2">
                <h3 className="font-bold text-gray-900">Attendance by Date</h3>
              </div>
              <div className="grid grid-cols-7 border-collapse text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="border border-gray-800 px-3 py-2 font-semibold bg-gray-100">
                    {day}
                  </div>
                ))}
                {attendanceDays.map((item) => (
                  <div key={item.day} className="border border-gray-800 px-3 py-3 text-center">
                    <div className="font-bold text-sm mb-1">{item.day}</div>
                    {item.record ? (
                      <div className="text-xs font-bold">{getStatusLabel(item.record.status)}</div>
                    ) : (
                      <div className="text-xs text-gray-400">-</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="border-2 border-green-400 p-3 text-center">
                <p className="text-xs text-gray-600">Total Present</p>
                <p className="text-2xl font-bold text-green-600">{stats.present}</p>
              </div>
              <div className="border-2 border-red-400 p-3 text-center">
                <p className="text-xs text-gray-600">Total Absent</p>
                <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
              </div>
              <div className="border-2 border-blue-400 p-3 text-center">
                <p className="text-xs text-gray-600">Total Half Day</p>
                <p className="text-2xl font-bold text-blue-600">{stats.half_day}</p>
              </div>
              <div className="border-2 border-gray-400 p-3 text-center">
                <p className="text-xs text-gray-600">Total Recorded</p>
                <p className="text-2xl font-bold text-gray-600">
                  {stats.present + stats.absent + stats.half_day}
                </p>
              </div>
            </div>

            <div className="border-2 border-gray-800 p-4 mb-6">
              <h4 className="font-bold mb-2 text-gray-900">Legend:</h4>
              <p className="text-sm text-gray-600">P = Present | A = Absent | H = Half Day</p>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-8">
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-6">
                  <p className="text-xs font-semibold">Authorized Signature</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-gray-800 inline-block pt-2 px-6">
                  <p className="text-xs font-semibold">Employee Signature</p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center text-xs text-gray-500 border-t border-gray-300 pt-4">
              <p>This is a computer-generated report and is valid without signature</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-attendance, #printable-attendance * {
            visibility: visible;
          }
          #printable-attendance {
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