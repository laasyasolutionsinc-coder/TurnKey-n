import React, { useState } from 'react';
import { CreditCard, Wallet, Building, Check } from 'lucide-react';

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
}

export const BillingModal: React.FC<BillingModalProps> = ({ isOpen, onClose, amount }) => {
  const [activeTab, setActiveTab] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePayment = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    }, 2000);
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-2xl w-full max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Payment Successful!</h2>
          <p className="text-slate-600 mt-2">Transaction ID: TXN_{Math.floor(Math.random() * 1000000)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="bg-slate-900 p-6 text-white">
          <h2 className="text-xl font-bold">Secure Payment Gateway</h2>
          <p className="text-slate-400 text-sm">Amount to pay: ₹{amount.toLocaleString()}</p>
        </div>

        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('card')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'card' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
          >
            <CreditCard size={18} /> Card
          </button>
          <button 
            onClick={() => setActiveTab('upi')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'upi' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
          >
            <Wallet size={18} /> UPI
          </button>
          <button 
            onClick={() => setActiveTab('netbanking')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'netbanking' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
          >
            <Building size={18} /> NetBanking
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'card' && (
            <div className="space-y-4">
              <input type="text" placeholder="Card Number" className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none" />
              <div className="flex gap-4">
                <input type="text" placeholder="MM/YY" className="w-1/2 border rounded-lg p-3 outline-none" />
                <input type="text" placeholder="CVV" className="w-1/2 border rounded-lg p-3 outline-none" />
              </div>
              <input type="text" placeholder="Card Holder Name" className="w-full border rounded-lg p-3 outline-none" />
            </div>
          )}

          {activeTab === 'upi' && (
            <div className="space-y-4 text-center py-4">
              <p className="text-slate-600 mb-2">Scan QR or enter VPA</p>
              <div className="w-40 h-40 bg-slate-200 mx-auto rounded-lg flex items-center justify-center text-slate-400 text-xs">QR CODE MOCK</div>
              <input type="text" placeholder="example@upi" className="w-full border rounded-lg p-3 outline-none" />
            </div>
          )}

          {activeTab === 'netbanking' && (
            <div className="grid grid-cols-2 gap-3">
              {['HDFC', 'SBI', 'ICICI', 'Axis'].map(bank => (
                <button key={bank} className="border rounded-lg p-3 hover:bg-slate-50 font-medium text-slate-700">
                  {bank} Bank
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition">Cancel</button>
          <button 
            onClick={handlePayment} 
            disabled={processing}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            {processing ? 'Processing...' : `Pay ₹${amount}`}
          </button>
        </div>
      </div>
    </div>
  );
};
