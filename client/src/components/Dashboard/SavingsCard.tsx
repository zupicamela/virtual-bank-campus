import { PiggyBank, Plus, Target, CheckCircle2 } from 'lucide-react';

export const SavingsCard = ({ goals, onAdd, onNewGoal }: any) => {
  // Nađi prvi cilj koji nije 100% pun
  const activeGoal = goals.find((g: any) => g.currentAmount < g.targetAmount) || goals[goals.length - 1];
  
  if (!activeGoal) {
    return (
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
        <Target size={40} className="text-gray-200 mb-2" />
        <p className="text-gray-400 text-sm">Nema aktivnih ciljeva</p>
        <button onClick={onNewGoal} className="mt-2 text-[#2d3a7f] font-bold text-xs">+ Kreiraj prvi cilj</button>
      </div>
    );
  }

  const progress = (activeGoal.currentAmount / activeGoal.targetAmount) * 100;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-full group hover:shadow-md transition-all">
      <div className="flex justify-between items-start">
        <div className="p-3 bg-pink-50 rounded-2xl text-pink-600">
          <PiggyBank size={24} />
        </div>
        <div className="flex gap-1">
          <button onClick={onNewGoal} className="p-2 hover:bg-blue-50 text-blue-400 rounded-full transition-all"><Target size={18} /></button>
          <button onClick={onAdd} className="p-2 hover:bg-pink-100 text-pink-600 rounded-full transition-all bg-pink-50"><Plus size={18} /></button>
        </div>
      </div>
      
      <div className="mt-4">
        <div className="flex items-center gap-2">
           <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Cilj: {activeGoal.name}</p>
           {progress >= 100 && <CheckCircle2 size={12} className="text-green-500" />}
        </div>
        <h4 className="text-2xl font-black text-[#2c3854]">{activeGoal.currentAmount.toLocaleString()} <span className="text-xs text-gray-400">RSD</span></h4>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-[10px] font-bold mb-1">
          <span className="text-pink-600">{Math.round(progress)}%</span>
          <span className="text-gray-400">{activeGoal.targetAmount.toLocaleString()} RSD</span>
        </div>
        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
          <div className="bg-pink-500 h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="text-[9px] text-center mt-2 text-gray-400">Preostalo još {goals.filter((g:any) => g.currentAmount < g.targetAmount).length} ciljeva</p>
      </div>
    </div>
  );
};