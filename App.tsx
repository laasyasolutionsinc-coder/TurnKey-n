import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { SplashScreen, Footer } from './components/Layout';
import { AuthScreen } from './components/Auth';
import { EmployerDashboard } from './components/EmployerDashboard';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { User, ServiceRequest, UserRole, EmployeeHierarchy, ServiceCategory, RequestStatus } from './types';
import { MOCK_EMPLOYER_ID, SOUTH_INDIAN_CITIES } from './constants';
import { generateServiceDescription } from './services/geminiService';

// --- Mock Database / Context ---

export const DataContext = React.createContext<{
  users: User[];
  requests: ServiceRequest[];
  currentUser: User | null;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  addRequest: (req: ServiceRequest) => void;
  updateRequest: (req: ServiceRequest) => void;
  deleteUser: (id: string) => void;
  login: (email: string, role: UserRole) => boolean;
  logout: () => void;
  setGuest: () => void;
} | null>(null);

const AppContent: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([
    { id: MOCK_EMPLOYER_ID, name: 'Admin Employer', email: 'admin@turnkey.com', role: UserRole.EMPLOYER, password: 'Password@123' },
    { id: 'emp_002', name: 'John Manager', email: 'john@turnkey.com', role: UserRole.EMPLOYEE, hierarchy: EmployeeHierarchy.MANAGER, password: 'Password@123', category: ServiceCategory.CIVIL, location: 'Bangalore' }
  ]);
  const [requests, setRequests] = useState<ServiceRequest[]>([
    {
      id: 'req_101',
      companyName: 'Tech Solutions Ltd',
      industryName: 'IT Services',
      location: 'Bangalore',
      address: 'Electronic City Phase 1',
      pinCode: '560100',
      contactPerson: 'Mr. Ramesh',
      contactNumber: '9876543210',
      department: 'Facilities',
      fullAddress: 'Building A, Floor 5',
      issue: 'AC Failure in Server Room',
      startDate: '2024-05-20',
      endDate: '2024-05-22',
      durationDays: 2,
      description: 'Urgent cooling issue in primary server farm.',
      status: RequestStatus.PENDING,
      priority: 'High',
      createdAt: new Date().toISOString(),
      createdBy: 'emp_002'
    }
  ]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  const addUser = (user: User) => setUsers([...users, user]);
  const updateUser = (updatedUser: User) => setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  const deleteUser = (id: string) => setUsers(users.filter(u => u.id !== id));
  
  const addRequest = (req: ServiceRequest) => {
    setRequests([...requests, req]);
    // Simulate Email Notification
    alert(`Email Notification: New High Priority Request Submitted by ${req.companyName}`);
  };

  const updateRequest = (updatedReq: ServiceRequest) => {
    setRequests(requests.map(r => r.id === updatedReq.id ? updatedReq : r));
    // Simulate Status Change Email
    const assignee = users.find(u => u.id === updatedReq.assignedToId);
    if (assignee) {
      // Mock notification toast
      console.log(`Notification sent to ${assignee.email}: Status changed to ${updatedReq.status}`);
    }
  };

  const login = (email: string, role: UserRole) => {
    // Simplified login for prototype
    const user = users.find(u => u.email === email && u.role === role);
    if (user) {
      setCurrentUser(user);
      if (role === UserRole.EMPLOYER) navigate('/employer-dashboard');
      else navigate('/employee-dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    navigate('/');
  };

  const setGuest = () => {
    setCurrentUser({ id: 'guest', name: 'Guest User', email: '', role: UserRole.GUEST });
    navigate('/guest-view');
  };

  // Check LocalStorage for Remember Me
  useEffect(() => {
    const savedEmail = localStorage.getItem('turnkey_user_email');
    if (savedEmail) {
      // Auto fill logic would go here in a real app, 
      // or simplistic auto-login if token existed.
    }
  }, []);

  const showFooter = location.pathname !== '/' && location.pathname !== '/login';

  if (loading) {
    return <SplashScreen onFinish={() => setLoading(false)} />;
  }

  return (
    <DataContext.Provider value={{ users, requests, currentUser, addUser, updateUser, addRequest, updateRequest, deleteUser, login, logout, setGuest }}>
      <div className="min-h-screen bg-slate-50 pb-20">
        <Routes>
          <Route path="/" element={<AuthScreen />} />
          <Route path="/employer-dashboard" element={currentUser?.role === UserRole.EMPLOYER ? <EmployerDashboard /> : <Navigate to="/" />} />
          <Route path="/employee-dashboard" element={currentUser?.role === UserRole.EMPLOYEE ? <EmployeeDashboard /> : <Navigate to="/" />} />
          <Route path="/guest-view" element={<div className="p-10 text-center"><h1 className="text-2xl font-bold">Guest Mode</h1><p>Limited View Access Only.</p></div>} />
        </Routes>
        
        {showFooter && (
          <Footer onHome={logout} onBack={() => navigate(-1)} />
        )}
      </div>
    </DataContext.Provider>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
