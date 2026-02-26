import { GraduationCap, Hash } from 'lucide-react';

export const FacultyInfo = ({ faculty, indexNumber }: { faculty: string, indexNumber: string }) => {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-blue-50 rounded-2xl text-[#2d3a7f]">
          <GraduationCap size={24} />
        </div>
      </div>

      <div>
        <p className="text-gray-400 text-xs uppercase font-semibold tracking-wider mb-1">Fakultet</p>
        <h4 className="text-lg font-bold text-[#2c3854] leading-tight mb-3 line-clamp-2">
          {faculty}
        </h4>
        
        <div className="flex items-center gap-2 text-[#2d3a7f] bg-blue-50 w-fit px-3 py-1 rounded-lg">
          <Hash size={14} />
          <span className="font-mono font-bold text-sm">{indexNumber}</span>
        </div>
      </div>
    </div>
  );
};