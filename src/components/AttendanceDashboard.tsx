import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import AttendancePrint from './AttendancePrint';
import type { Database } from '../lib/database.types';

type Employee = Database['public']['Tables']['employees']['Row'];
type Attendance = Database['public']['Tables']['attendance']['Row'];

interface AttendanceWithEmployee extends Attendance {
  employees?: Employee;
}

export default function AttendanceDashboard() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState<Map<string, AttendanceWithEmployee>>(new Map());
  const [stats, setStats] = useState({ present: 0, absent: 0, half_day: 0 });
  const [printEmployee, setPrintEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      fetchAttendanceData();
    }
  }, [selectedEmployee, currentMonth]);

  const fetchEmployees = async () => {
    const { data } = await supabase
      .from('employees')
      .select('*')
      .order('name');

    if (data) {
      setEmployees(data);
      if (data.length > 0) {
        setSelectedEmployee(data[0].id);
      }
    }
  };

  const fetchAttendanceData = async () => {
    if (!selectedEmployee) return;

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0];
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0];

    const { data } = await supabase
      .from('attendance')
      .select('*, employees(*)')
      .eq('employee_id', selectedEmployee)
      .gte('attendance_date', firstDay)
      .lte('attendance_date', lastDay);

    if (data) {
      const attendanceMap = new Map();
      data.forEach((record) => {
        attendanceMap.set(record.attendance_date, record);
      });
      setAttendanceData(attendanceMap);
      calculateStats(data);
    }
  };

  const calculateStats = (data: AttendanceWithEmployee[]) => {
    const counts = { present: 0, absent: 0, half_day: 0 };
    data.forEach((record) => {
      counts[record.status as keyof typeof counts]++;
    });
    setStats(counts);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-500 text-white';
      case 'absent':
        return 'bg-red-500 text-white';
      case 'half_day':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-200';
    }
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

  const monthName = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = [];
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const selectedEmployeeData = employees.find((emp) => emp.id === selectedEmployee);

  if (printEmployee) {
    return (
      <AttendancePrint
        employee={printEmployee}
        month={currentMonth}
        attendanceData={attendanceData}
        onClose={() => setPrintEmployee(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Calendar className="text-purple-600" size={32} />
        <h2 className="text-2xl font-bold text-gray-900">Attendance Dashboard</h2>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Employee
            </label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.work_name}
                </option>
              ))}
            </select>
          </div>
          {selectedEmployeeData && (
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee Details
              </label>
              <div className="px-3 py-2 bg-gray-50 rounded-lg text-sm">
                <p>Mobile: {selectedEmployeeData.mobile_number || '-'}</p>
                <p>Address: {selectedEmployeeData.address || '-'}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900">{monthName}</h3>
            <div className="flex gap-2">
              <button
                onClick={previousMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-4">
            {weekDays.map((day) => (
              <div key={day} className="text-center font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateStr = `${currentMonth.getFullYear()}-${String(
                currentMonth.getMonth() + 1
              ).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const attendance = attendanceData.get(dateStr);

              return (
                <div
                  key={day}
                  className={`aspect-square rounded-lg flex items-center justify-center font-semibold text-sm cursor-default ${
                    attendance
                      ? getStatusColor(attendance.status)
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  title={attendance ? attendance.notes : `${day} - No attendance`}
                >
                  {attendance ? (
                    <span>{getStatusLabel(attendance.status)}</span>
                  ) : (
                    <span>{day}</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3">Legend</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm text-gray-600">Present: {stats.present}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-sm text-gray-600">Absent: {stats.absent}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-sm text-gray-600">Half Day: {stats.half_day}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Statistics</h3>

          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-gray-600">Total Present</p>
              <p className="text-3xl font-bold text-green-600">{stats.present}</p>
            </div>

            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <p className="text-sm text-gray-600">Total Absent</p>
              <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600">Total Half Day</p>
              <p className="text-3xl font-bold text-blue-600">{stats.half_day}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">Total Days</p>
              <p className="text-3xl font-bold text-gray-600">
                {stats.present + stats.absent + stats.half_day}
              </p>
            </div>
          </div>

          {selectedEmployeeData && (
            <button
              onClick={() => setPrintEmployee(selectedEmployeeData)}
              className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Printer size={20} />
              Print Report
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Calendar(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  );
}