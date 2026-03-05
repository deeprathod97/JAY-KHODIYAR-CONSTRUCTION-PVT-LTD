import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BillForm from './components/BillForm';
import SiteManagement from './components/SiteManagement';
import TruckManagement from './components/TruckManagement';
import AggregatePurchaseForm from './components/AggregatePurchaseForm';
import AggregatePurchaseDashboard from './components/AggregatePurchaseDashboard';
import SiteBillDashboard from './components/SiteBillDashboard';
import SiteFicharDashboard from './components/SiteFicharDashboard';
import EmployeeManagement from './components/EmployeeManagement';
import AttendanceForm from './components/AttendanceForm';
import AttendanceDashboard from './components/AttendanceDashboard';
import FuelDashboard from './components/FuelDashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'new-bill':
        return <BillForm />;
      case 'sites':
        return <SiteManagement />;
      case 'trucks':
        return <TruckManagement />;
      case 'aggregate-dashboard':
        return <AggregatePurchaseDashboard />;
      case 'new-aggregate-bill':
        return <AggregatePurchaseForm />;
      case 'site-bills':
        return <SiteBillDashboard />;
      case 'site-fichar':
        return <SiteFicharDashboard />;
      case 'employees':
        return <EmployeeManagement />;
      case 'attendance-form':
        return <AttendanceForm />;
      case 'attendance-dashboard':
        return <AttendanceDashboard />;
      case 'fuel-dashboard':
        return <FuelDashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
