import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../App';
import { EmployeeHierarchy, ServiceRequest, RequestStatus } from '../types';
import { SOUTH_INDIAN_CITIES } from '../constants';
import { BillingModal } from './Billing';
import { generateServiceDescription } from '../services/geminiService';
import { LayoutGrid, List, Filter, PlusCircle, Calendar, MapPin, AlertCircle, Search } from 'lucide-react';

export const EmployeeDashboard: React.FC = () => {
  const context = useContext(DataContext);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreateReq, setShowCreateReq] = useState(false);
  const [filter, setFilter] = useState('');
  
  // Create Request Form State
  const [reqData, setReqData] = useState<Partial<ServiceRequest>>({});
  const [generatingDesc, setGeneratingDesc] = useState(false);
  
  // Billing State
  const [showBilling, setShowBilling] = useState(false);
  const [billingAmount, setBillingAmount] = useState(0);

  if (!context || !context.currentUser) return null;
  const user = context.currentUser;

  const canCreateRequest = user.hierarchy === EmployeeHierarchy.MANAGER || user.hierarchy === EmployeeHierarchy.SUPERVISOR;

  const filteredRequests = context.requests.filter(r => 
    r.companyName.toLowerCase().includes(filter.toLowerCase()) || 
    r.description.toLowerCase().includes(filter.toLowerCase()) ||
    r.location.toLowerCase().includes(filter.toLowerCase())
  );

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqData.startDate || !reqData.endDate) return;

    // Calculate Duration
    const start = new Date(reqData.startDate);
    const end = new Date(reqData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const newReq: ServiceRequest = {
      id: `req_${Date.now()}`,
      companyName: reqData.companyName || '',
      industryName: reqData.industryName || '',
      location: reqData.location || '',
      address: reqData.address || '',
      pinCode: reqData.pinCode || '',
      contactPerson: reqData.contactPerson || '',
      contactNumber: reqData.contactNumber || '',
      department: reqData.department || '',
      fullAddress: reqData.fullAddress || '',
      issue: reqData.issue || '',
      startDate: reqData.startDate,
      endDate: reqData.endDate,
      durationDays,
      description: reqData.description || 'Pending details...',
      assignedToId: reqData.assignedToId,
      createdBy: user.id,
      status: RequestStatus.PENDING,
      priority: 'Medium', // Default
      createdAt: new Date().toISOString()
    };

    context.addRequest(newReq);
    setShowCreateReq(false);
    setReqData({});
    alert('Service Request Created!');
  };

  const handleGenerateDescription = async () => {
    if (!reqData.issue || !reqData.industryName) {
      alert("Please enter Industry Name and Issue first.");
      return;
    }
    setGeneratingDesc(true);
    const desc = await generateServiceDescription(reqData.issue, reqData.industryName);
    setReqData(prev => ({ ...prev, description: desc }));
    setGeneratingDesc(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-6 px-4 pb-24 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h1>
          <p className="text-slate-500 text-sm">{user.hierarchy} • {user.category}</p>
        </div>
        <button 
           onClick={() => { setBillingAmount(1500); setShowBilling(true); }}
           className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition"
        >
          Billing System
        </button>
      </header>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between items-center bg-white p-4 rounded-xl shadow-sm">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search services..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {canCreateRequest && (
            <button onClick={() => setShowCreateReq(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
              <PlusCircle size={18} /> <span className="hidden md:inline">New Request</span>
            </button>
          )}
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="p-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-slate-600">
            {viewMode === 'grid' ? <List size={20} /> : <LayoutGrid size={20} />}
          </button>
        </div>
      </div>

      {/* Request List */}
      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-4"}>
        {filteredRequests.map(req => (
          <div key={req.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden">
            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-slate-800">{req.companyName}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${req.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {req.status}
                </span>
              </div>
              <div className="text-sm text-slate-500 space-y-2 mb-4">
                 <p className="flex items-center gap-2"><MapPin size={14} /> {req.location}, {req.pinCode}</p>
                 <p className="flex items-center gap-2"><Calendar size={14} /> {req.durationDays} Days ({req.startDate} - {req.endDate})</p>
                 <p className="flex items-center gap-2"><AlertCircle size={14} /> {req.issue}</p>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2">{req.description}</p>
            </div>
            
            {/* Status Updater for Assigned Employee */}
            <div className="bg-slate-50 p-3 border-t flex justify-between items-center text-sm">
               <span className="text-slate-500">Assignee: {req.assignedToName || 'Unassigned'}</span>
               <select 
                 className="bg-white border rounded px-2 py-1 text-xs"
                 value={req.status}
                 onChange={(e) => context.updateRequest({...req, status: e.target.value as RequestStatus})}
               >
                 {Object.values(RequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
               </select>
            </div>
          </div>
        ))}
      </div>

      {/* Create Request Modal */}
      {showCreateReq && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-2xl font-bold mb-6">Create Service Request</h2>
              <form onSubmit={handleCreateRequest} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                
                <input required placeholder="Company Name" className="border p-2 rounded" onChange={e => setReqData({...reqData, companyName: e.target.value})} />
                <input required placeholder="Industry Name" className="border p-2 rounded" onChange={e => setReqData({...reqData, industryName: e.target.value})} />
                
                <input required placeholder="Contact Person" className="border p-2 rounded" onChange={e => setReqData({...reqData, contactPerson: e.target.value})} />
                <input required placeholder="Contact Number" className="border p-2 rounded" onChange={e => setReqData({...reqData, contactNumber: e.target.value})} />
                
                <input required placeholder="Department" className="border p-2 rounded" onChange={e => setReqData({...reqData, department: e.target.value})} />
                <select required className="border p-2 rounded" onChange={e => setReqData({...reqData, location: e.target.value})}>
                    <option value="">Select Location</option>
                    {SOUTH_INDIAN_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>

                <input required placeholder="Address" className="border p-2 rounded" onChange={e => setReqData({...reqData, address: e.target.value})} />
                <input required placeholder="Pin Code" className="border p-2 rounded" onChange={e => setReqData({...reqData, pinCode: e.target.value})} />
                <textarea placeholder="Full Address of Location" className="border p-2 rounded md:col-span-2" rows={2} onChange={e => setReqData({...reqData, fullAddress: e.target.value})} />

                <input required placeholder="Issue Title" className="border p-2 rounded md:col-span-2" onChange={e => setReqData({...reqData, issue: e.target.value})} />
                
                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Start Date</label>
                    <input required type="date" className="border p-2 rounded w-full" onChange={e => setReqData({...reqData, startDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">End Date</label>
                    <input required type="date" className="border p-2 rounded w-full" onChange={e => setReqData({...reqData, endDate: e.target.value})} />
                  </div>
                </div>

                <div className="md:col-span-2">
                   <div className="flex justify-between items-center mb-1">
                     <label className="block text-xs text-slate-500">Service Description</label>
                     <button 
                       type="button" 
                       onClick={handleGenerateDescription}
                       disabled={generatingDesc}
                       className="text-xs text-blue-600 hover:underline disabled:opacity-50"
                     >
                       {generatingDesc ? 'Generating...' : '✨ Generate with AI'}
                     </button>
                   </div>
                   <textarea 
                     className="border p-2 rounded w-full" 
                     rows={3} 
                     value={reqData.description || ''}
                     onChange={e => setReqData({...reqData, description: e.target.value})} 
                     placeholder="Detailed description of the issue..."
                   />
                </div>
                
                <div className="md:col-span-2">
                   <label className="block text-xs text-slate-500 mb-1">Assign To (Optional)</label>
                   <select className="border p-2 rounded w-full" onChange={e => setReqData({...reqData, assignedToId: e.target.value})}>
                     <option value="">Select Employee</option>
                     {context.users.filter(u => u.role === 'EMPLOYEE').map(u => (
                       <option key={u.id} value={u.id}>{u.name} ({u.category})</option>
                     ))}
                   </select>
                </div>

                <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                  <button type="button" onClick={() => setShowCreateReq(false)} className="px-4 py-2 text-slate-600">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">Submit Request</button>
                </div>
              </form>
           </div>
        </div>
      )}

      <BillingModal isOpen={showBilling} onClose={() => setShowBilling(false)} amount={billingAmount} />
    </div>
  );
};
