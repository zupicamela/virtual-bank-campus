import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, Clock, ChevronDown, ChevronUp } from 'lucide-react';

export const TransactionHistory = ({ transactions }: { transactions: any[] }) => {
  const [showAll, setShowAll] = useState(false);

  // Određujemo koje transakcije prikazujemo
  const displayedTransactions = showAll ? transactions : transactions.slice(0, 4);
  const hasMore = transactions.length > 3;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-full relative flex flex-col">
      <h3 className="text-lg font-bold text-[#2c3854] mb-4 flex items-center gap-2">
        <Clock size={18} className="text-[#2d3a7f]" /> Poslednje aktivnosti
      </h3>
      
      <div className={`space-y-4 transition-all duration-500 overflow-hidden ${!showAll && hasMore ? 'max-h-[280px]' : 'max-h-[1000px]'}`}>
        {transactions.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-4">Nema zabeleženih transakcija.</p>
        )}
        
        {displayedTransactions.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-all border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${tx.type === 'SEND' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {tx.type === 'SEND' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
              </div>
              <div>
                <p className="text-sm font-bold text-[#2c3854]">
                  {tx.type === 'SEND' ? `${tx.otherUser}` : `${tx.otherUser}`}
                </p>
                <p className="text-[10px] text-gray-400 font-medium">
                  {new Date(tx.createdAt).toLocaleDateString('sr-RS')}
                </p>
              </div>
            </div>
            <span className={`font-bold text-sm ${tx.type === 'SEND' ? 'text-red-600' : 'text-green-600'}`}>
              {tx.type === 'SEND' ? '-' : '+'}{tx.amount}
            </span>
          </div>
        ))}
      </div>

      {/* FAKE FADE EFFECT & BUTTON */}
      {!showAll && hasMore && (
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white via-white/80 to-transparent rounded-b-3xl flex items-end justify-center pb-4">
          <button 
            onClick={() => setShowAll(true)}
            className="flex items-center gap-1 text-xs font-bold text-[#2d3a7f] bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-all shadow-sm"
          >
            Pregledaj ostale transakcije <ChevronDown size={14} />
          </button>
        </div>
      )}

      {showAll && hasMore && (
        <div className="mt-4 flex justify-center border-t pt-4">
          <button 
            onClick={() => setShowAll(false)}
            className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-[#2d3a7f] transition-all"
          >
            Prikaži manje <ChevronUp size={14} />
          </button>
        </div>
      )}
    </div>
  );
};