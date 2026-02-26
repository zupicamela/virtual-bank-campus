import { Trophy, Star, Crown, Info } from 'lucide-react';

export const StatsCard = ({ points }: { points: number }) => {
  const baseXP = 10; 
  const currentLevel = Math.floor(Math.sqrt(points / baseXP)) + 1;
  const xpForCurrentLevel = baseXP * Math.pow(currentLevel - 1, 2);
  const xpForNextLevel = baseXP * Math.pow(currentLevel, 2);
  const progress = Math.min(Math.max(((points - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100, 0), 100);

  // --- DINAMIČKI BENEFITI ZA TOOLTIP ---
  const getBenefits = (level: number) => {
    if (level >= 15) return ["15% popusta u kantini", "Besplatna Visa Gold", "Prioritet u studentskoj službi", "0 RSD provizije"];
    if (level >= 10) return ["10% popusta na kopiranje", "5% cashback na kafu", "Besplatno održavanje računa"];
    return ["5% popusta u partnerskim knjižarama", "Digitalna studentska kartica"];
  };

  const benefits = getBenefits(currentLevel);

  // --- VIZUELNI STILOVI ---
  let cardStyles = "bg-white border-gray-100 text-[#2c3854]";
  let iconStyles = "bg-blue-50 text-blue-600";
  let barColor = "bg-blue-500";
  let badgeText = "Student";
  let Icon = Trophy;

  if (currentLevel >= 15) {
    cardStyles = "bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 text-white border-none shadow-[0_10px_20px_rgba(202,138,4,0.3)]";
    iconStyles = "bg-white/20 text-white";
    barColor = "bg-white";
    badgeText = "Elite Partner";
    Icon = Crown;
  } else if (currentLevel >= 10) {
    cardStyles = "bg-gradient-to-br from-slate-300 via-gray-100 to-slate-400 text-[#2c3854] border-none shadow-lg";
    iconStyles = "bg-slate-500 text-white";
    barColor = "bg-slate-600";
    badgeText = "Pro Member";
    Icon = Star;
  }

  return (
    <div className={`${cardStyles} p-6 rounded-3xl shadow-sm border flex flex-col justify-between h-full transition-all duration-500 relative overflow-hidden group`}>
      
      {/* Tooltip "i" Ikona */}
      <div className="absolute top-4 right-4 z-30">
        <div className="relative flex flex-col items-center group/tooltip">
          <button className={`p-1.5 rounded-full transition-colors ${currentLevel >= 10 ? 'bg-white/20 hover:bg-white/40 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-400'}`}>
            <Info size={16} />
          </button>
          
          {/* Tooltip Card */}
          <div className="absolute top-8 right-0 w-48 p-3 mb-2 bg-[#1a2235] text-white text-[11px] rounded-2xl shadow-xl opacity-0 scale-90 translate-y-2 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 group-hover/tooltip:translate-y-0 transition-all duration-300 z-500">
            <p className="font-black uppercase tracking-widest border-b border-white/10 pb-2 mb-2">Tvoje pogodnosti:</p>
            <ul className="space-y-1.5">
              {benefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-2 italic">
                  <div className="w-1 h-1 rounded-full bg-amber-400 mt-1.5" />
                  {benefit}
                </li>
              ))}
            </ul>
            {/* Trougao na dnu tooltripa */}
            <div className="absolute -top-1 right-3 w-2 h-2 bg-[#1a2235] rotate-45"></div>
          </div>
        </div>
      </div>

      {/* Sjaj za zlatnu karticu */}
      {currentLevel >= 15 && (
        <div className="absolute top-0 -left-[100%] w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-25deg] animate-shimmer pointer-events-none"></div>
      )}

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className={`p-3 rounded-2xl ${iconStyles} transition-colors duration-500`}>
          <Icon size={24} />
        </div>
        <span className={`text-[10px] mr-8 font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm ${currentLevel >= 15 ? 'bg-white/20 text-white' : (currentLevel >= 10 ? 'bg-slate-700 text-white' : 'bg-blue-100 text-blue-600')}`}>
          {badgeText}
        </span>
      </div>
      
      <div className="relative z-10">
        <p className={`text-[10px] uppercase font-bold tracking-widest mb-1 ${currentLevel >= 10 ? 'text-black/60' : 'text-gray-400'}`}>
          Nivo {currentLevel}
        </p>
        <h4 className="text-2xl font-black">
          {points.toLocaleString()} <span className="text-xs font-medium opacity-70">XP</span>
        </h4>
      </div>

      <div className="mt-4 relative z-10">
        <div className={`flex justify-between text-[9px] mb-1 font-black uppercase ${currentLevel >= 10 ? 'text-black/60' : 'text-gray-400'}`}>
          <span>Sledeći nivo: {xpForNextLevel}</span>
          <span>{Math.floor(progress)}%</span>
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${currentLevel >= 10 ? 'bg-black/10' : 'bg-gray-100'}`}>
          <div 
            className={`${barColor} h-full transition-all duration-1000 ease-out rounded-full shadow-sm`} 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};