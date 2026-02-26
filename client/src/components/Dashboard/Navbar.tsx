import { Wallet, LogOut } from 'lucide-react';

export const Navbar = ({ onLogout }: { onLogout: () => void }) => (
  <nav className="bg-[#2d3a7f] p-4 text-white shadow-md">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2 font-bold text-xl">
        <Wallet size={28} />
        <span>Virtual Bank Campus</span>
      </div>
      <button onClick={onLogout} className="flex items-center gap-2 bg-[#ffffff20] hover:bg-[#ffffff30] px-4 py-2 rounded-lg transition-all">
        <LogOut size={18} /> Odjavi se
      </button>
    </div>
  </nav>
);