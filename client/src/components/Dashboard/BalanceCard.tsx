import { Wallet, Info } from 'lucide-react';

interface BalanceProps {
  balance: number;
  savings: number; // Dodajemo ovo
  firstName: string;
  lastName: string;
}

export const BalanceCard = ({ balance, savings, firstName, lastName }: BalanceProps) => {
  const available = balance - savings;

  return (
    <div className="bg-[#2d3a7f] p-6 rounded-3xl shadow-xl text-white relative overflow-hidden group h-full">
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className="p-3 bg-white/20 rounded-2xl">
          <Wallet size={24} />
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-200 font-bold uppercase tracking-widest leading-none">Vlasnik računa</p>
          <p className="text-sm font-medium">{firstName} {lastName}</p>
        </div>
      </div>

      <div className="relative z-10">
        <p className="text-xs text-blue-100/60 font-semibold mb-1 uppercase tracking-wider">Ukupan Balans</p>
        <h3 className="text-3xl font-black tracking-tight">
          {balance.toLocaleString()} <span className="text-sm font-medium">RSD</span>
        </h3>
        
        {/* NOVA SEKCIJA ZA ŠTEDNJU */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-1">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-blue-200/70 font-bold uppercase">U štednji:</span>
            <span className="font-mono font-bold text-pink-300">-{savings.toLocaleString()} RSD</span>
          </div>
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-blue-200/70 font-bold uppercase">Raspoloživo:</span>
            <span className="font-mono font-bold text-green-400">{available.toLocaleString()} RSD</span>
          </div>
        </div>
      </div>
    </div>
  );
};