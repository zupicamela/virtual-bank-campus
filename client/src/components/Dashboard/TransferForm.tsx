import React from 'react';
import { Send, AlertTriangle } from 'lucide-react';

interface TransferFormProps {
  receiverUsername: string;
  setReceiverUsername: (val: string) => void;
  amount: string;
  setAmount: (val: string) => void;
  onTransfer: (e: React.FormEvent) => void;
  message: { type: string; text: string };
  availableBalance: number; // DODAJEMO OVO
}

export const TransferForm = ({ 
  receiverUsername, setReceiverUsername, 
  amount, setAmount, 
  onTransfer, message, 
  availableBalance 
}: TransferFormProps) => {
  
  const numAmount = parseFloat(amount) || 0;
  const isOverLimit = numAmount > availableBalance;

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-[#2c3854]">Transfer novca</h3>
        <div className="text-right">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Raspoloživo za slanje</p>
          <p className={`text-sm font-bold ${isOverLimit ? 'text-red-500' : 'text-green-600'}`}>
            {availableBalance.toLocaleString()} RSD
          </p>
        </div>
      </div>

      <form onSubmit={onTransfer} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Korisničko ime primaoca</label>
          <input 
            type="text" 
            placeholder="npr. petar.petrovic"
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#2d3a7f] transition-all"
            value={receiverUsername}
            onChange={(e) => setReceiverUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Iznos (RSD)</label>
          <input 
            type="number" 
            placeholder="0.00"
            className={`w-full p-4 bg-gray-50 border rounded-2xl outline-none transition-all ${isOverLimit ? 'border-red-200 focus:ring-red-500' : 'border-gray-100 focus:ring-[#2d3a7f]'}`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        {isOverLimit && (
          <div className="flex items-center gap-2 text-red-500 text-xs font-bold p-3 bg-red-50 rounded-xl animate-pulse">
            <AlertTriangle size={14} />
            Iznos prelazi raspoloživa sredstva (deo novca je u štednji)
          </div>
        )}

        {message.text && (
          <div className={`p-4 rounded-2xl text-sm font-bold ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {message.text}
          </div>
        )}

        <button 
          type="submit" 
          disabled={isOverLimit || !amount || numAmount <= 0}
          className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
            isOverLimit || !amount || numAmount <= 0
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
            : 'bg-[#2d3a7f] text-white hover:bg-[#1e2756] shadow-blue-100'
          }`}
        >
          <Send size={18} /> Pošalji novac
        </button>
      </form>
    </div>
  );
};