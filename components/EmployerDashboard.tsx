import React, { useState, useContext } from 'react';
import { DataContext } from '../App';
import { UserRole, EmployeeHierarchy, ServiceCategory, RequestStatus, User } from '../types';
import { SOUTH_INDIAN_CITIES, HIERARCHY_OPTIONS, CATEGORY_OPTIONS } from '../constants';
import { RequestStatsChart, StatCard, PasswordStrengthMeter } from './DashboardComponents';
import { Users, Briefcase, Clock, CheckCircle, Eye, EyeOff, Trash2, Edit2, ShieldCheck, X } from 'lucide-react';

export const EmployerDashboard: React.FC = () => {
  const context = useContext(DataContext);
  const [activeTab, setActiveTab] = useState<'overview' | 'employees' | 'requests'>('overview');
  
  // --- Create Employee Form State ---
  const [showEmpForm, setShowEmpForm] = useState(false);
  const [empData, setEmpData] = useState<Partial<User>>({});
  const [empPassword, setEmpPassword] = useState('');
  const [empConfirmPassword, setEmpConfirmPassword] = useState('');
  const [showEmpPass, setShowEmpPass] = useState(false);
  
  // --- Request Management State ---
  const [filterStatus, setFilterStatus] = useState<string>('All');

  if (!context) return null;

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (empPassword !== empConfirmPassword) {
      alert('Passwords do not match');
      return;
    }
    // Validation: 8 chars, 1 upper, 1 lower, 1 number, 1 special
    const policy = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!policy.test(empPassword)) {
      alert('Password does not meet complexity requirements.');
      return;
    }

    const newUser: User = {
      id: `emp_${Date.now()}`,
      name: empData.name || '',
      email: empData.email || '',
      password: empPassword,
      role: UserRole.EMPLOYEE,
      contactNumber: empData.contactNumber,
      dob: empData.dob,
      address: empData.address,
      panCard: empData.panCard,
      adhaarCard: empData.adhaarCard,
      location: empData.location,
      hierarchy: empData.hierarchy as EmployeeHierarchy,
      category: empData.category as ServiceCategory
    };

    context.addUser(newUser);
    setShowEmpForm(false);
    setEmpData({});
    setEmpPassword('');
    setEmpConfirmPassword('');
    alert('Employee Created Successfully');
  };

  const myEmployees = context.users.filter(u => u.role === UserRole.EMPLOYEE);
  const myRequests = context.requests; // In real app, filter by employer creation if needed, but context implies global management for this employer

  const updateRequestStatus = (reqId: string, status: RequestStatus) => {
    const req = context.requests.find(r => r.id === reqId);
    if (req) {
      context.updateRequest({ ...req, status });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-6 px-4 pb-24 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employer Dashboard</h1>
          <p className="text-slate-500">Manage your workforce and service requests</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
            {context.currentUser?.name[0]}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="flex gap-4 mb-8 border-b overflow-x-auto pb-2">
        {['overview', 'employees', 'requests'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 font-medium capitalize whitespace-nowrap ${activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Employees" value={myEmployees.length} icon={<Users size={24} />} color="border-l-blue-500" />
            <StatCard title="Total Requests" value={myRequests.length} icon={<Briefcase size={24} />} color="border-l-indigo-500" />
            <StatCard title="Pending" value={myRequests.filter(r => r.status === RequestStatus.PENDING).length} icon={<Clock size={24} />} color="border-l-yellow-500" />
            <StatCard title="Completed" value={myRequests.filter(r => r.status === RequestStatus.RESOLVED).length} icon={<CheckCircle size={24} />} color="border-l-green-500" />
          </div>
          <RequestStatsChart requests={myRequests} />
        </div>
      )}

      {activeTab === 'employees' && (
        <div>
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold">Your Workforce</h2>
            <button onClick={() => setShowEmpForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
              + Add Employee
            </button>
          </div>

          {/* Employee List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myEmployees.map(emp => (
              <div key={emp.id} className="bg-white p-5 rounded-xl shadow border border-slate-100 hover:shadow-md transition">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{emp.name}</h3>
                    <p className="text-sm text-slate-500">{emp.hierarchy} • {emp.category}</p>
                  </div>
                  <button onClick={() => context.deleteUser(emp.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                </div>
                <div className="mt-4 text-sm text-slate-600 space-y-1">
                  <p>📍 {emp.location}</p>
                  <p>📞 {emp.contactNumber}</p>
                  <p>📧 {emp.email}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Modal for Creating Employee */}
          {showEmpForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Create New Employee</h2>
                  <button onClick={() => setShowEmpForm(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                </div>
                
                <form onSubmit={handleCreateEmployee} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input required placeholder="Full Name" className="border p-2 rounded" value={empData.name || ''} onChange={e => setEmpData({...empData, name: e.target.value})} />
                  <input required type="email" placeholder="Email ID" className="border p-2 rounded" value={empData.email || ''} onChange={e => setEmpData({...empData, email: e.target.value})} />
                  <input required placeholder="Contact Number" className="border p-2 rounded" value={empData.contactNumber || ''} onChange={e => setEmpData({...empData, contactNumber: e.target.value})} />
                  <input type="date" placeholder="DOB" className="border p-2 rounded" value={empData.dob || ''} onChange={e => setEmpData({...empData, dob: e.target.value})} />
                  
                  <div className="md:col-span-2 relative">
                     <div className="flex items-center gap-2">
                        <input required type={showEmpPass ? "text" : "password"} placeholder="Password" className="border p-2 rounded flex-1" value={empPassword} onChange={e => setEmpPassword(e.target.value)} />
                        <button type="button" onClick={() => setShowEmpPass(!showEmpPass)} className="text-slate-400"><Eye size={20}/></button>
                     </div>
                     <PasswordStrengthMeter password={empPassword} />
                  </div>
                  <div className="md:col-span-2">
                     <input required type={showEmpPass ? "text" : "password"} placeholder="Confirm Password" className="border p-2 rounded w-full" value={empConfirmPassword} onChange={e => setEmpConfirmPassword(e.target.value)} />
                  </div>

                  <input placeholder="Address" className="border p-2 rounded md:col-span-2" value={empData.address || ''} onChange={e => setEmpData({...empData, address: e.target.value})} />
                  <input placeholder="PAN Card" className="border p-2 rounded" value={empData.panCard || ''} onChange={e => setEmpData({...empData, panCard: e.target.value})} />
                  <input placeholder="Aadhar Card" className="border p-2 rounded" value={empData.adhaarCard || ''} onChange={e => setEmpData({...empData, adhaarCard: e.target.value})} />
                  
                  <select className="border p-2 rounded" value={empData.location || ''} onChange={e => setEmpData({...empData, location: e.target.value})}>
                    <option value="">Select Location (South India)</option>
                    {SOUTH_INDIAN_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}, {c.state}</option>)}
                  </select>

                  <select required className="border p-2 rounded" value={empData.hierarchy || ''} onChange={e => setEmpData({...empData, hierarchy: e.target.value as any})}>
                    <option value="">Select Hierarchy</option>
                    {HIERARCHY_OPTIONS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>

                  <select required className="border p-2 rounded" value={empData.category || ''} onChange={e => setEmpData({...empData, category: e.target.value as any})}>
                    <option value="">Select Category</option>
                    {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>

                  <button type="submit" className="md:col-span-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 mt-4">Create Employee Account</button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div>
          <h2 className="text-xl font-bold mb-4">Service Requests</h2>
           {/* Request Cards with Actions */}
           <div className="space-y-4">
             {myRequests.map(req => (
               <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
                 <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">{req.companyName}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${req.priority === 'High' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>{req.priority} Priority</span>
                      <span className="ml-2 text-xs text-slate-400">ID: {req.id}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-sm font-bold px-3 py-1 rounded-lg ${req.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{req.status}</span>
                      <span className="text-xs text-slate-400 mt-1">{req.location}</span>
                    </div>
                 </div>
                 <p className="text-slate-600 mb-4">{req.description}</p>
                 <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
                    <button onClick={() => updateRequestStatus(req.id, RequestStatus.ASSIGNED)} className="px-3 py-1 bg-blue-50 text-blue-600 text-sm font-medium rounded hover:bg-blue-100">Assign to Me</button>
                    <button onClick={() => updateRequestStatus(req.id, RequestStatus.IN_PROGRESS)} className="px-3 py-1 bg-indigo-50 text-indigo-600 text-sm font-medium rounded hover:bg-indigo-100">Mark In Progress</button>
                    <button onClick={() => updateRequestStatus(req.id, RequestStatus.RESOLVED)} className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded hover:bg-green-100">Resolve</button>
                    <button onClick={() => updateRequestStatus(req.id, RequestStatus.REJECTED)} className="px-3 py-1 bg-red-50 text-red-600 text-sm font-medium rounded hover:bg-red-100">Reject</button>
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};
