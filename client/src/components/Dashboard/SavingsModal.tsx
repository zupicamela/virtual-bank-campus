import React, { useState, useEffect } from 'react';
import { X, Target, PiggyBank, AlertCircle } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number, goalName?: string) => void;
  type: 'add' | 'newGoal';
}

export const SavingsModal = ({ isOpen, onClose, onConfirm, type }: ModalProps) => {
  const [amount, setAmount] = useState('');
  const [goalName, setGoalName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Resetujemo grešku svaki put kada se modal otvori/zatvori
  useEffect(() => {
    if (!isOpen) {
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const numAmount = parseFloat(amount);

    // --- ERROR HANDLING LOGIKA ---
    if (type === 'newGoal' && !goalName.trim()) {
      setError("Morate uneti naziv cilja.");
      return;
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Iznos mora biti veći od 0 RSD.");
      return;
    }

    onConfirm(numAmount, goalName);

    setAmount('');
    setGoalName('');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${type === 'add' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>
              {type === 'add' ? <PiggyBank size={24} /> : <Target size={24} />}
            </div>
            <h3 className="text-xl font-bold text-[#2c3854]">
              {type === 'add' ? 'Dodaj na štednju' : 'Novi cilj štednje'}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-all">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-2 text-sm font-medium animate-shake">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="space-y-4">
          {type === 'newGoal' && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Naziv cilja</label>
              <input 
                type="text" 
                placeholder="npr. Putovanje, Novi laptop..."
                className={`w-full p-3 border rounded-xl outline-none transition-all ${error && !goalName ? 'border-red-300 ring-2 ring-red-50' : 'border-gray-200 focus:ring-2 focus:ring-[#2d3a7f]'}`}
                value={goalName}
                onChange={(e) => {
                  setGoalName(e.target.value);
                  setError(null);
                }}
              />
            </div>
          )}
          
          <div>
            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Iznos (RSD)</label>
            <input 
              type="number" 
              placeholder="0.00"
              className={`w-full p-3 border rounded-xl outline-none transition-all ${error && (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) ? 'border-red-300 ring-2 ring-red-50' : 'border-gray-200 focus:ring-2 focus:ring-[#2d3a7f]'}`}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError(null);
              }}
            />
          </div>

          <button 
            onClick={handleConfirm}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg active:scale-[0.98] ${type === 'add' ? 'bg-pink-500 hover:bg-pink-600 shadow-pink-100' : 'bg-[#2d3a7f] hover:bg-[#1e2756] shadow-blue-100'}`}
          >
            Potvrdi akciju
          </button>
        </div>
      </div>
    </div>
  );
};