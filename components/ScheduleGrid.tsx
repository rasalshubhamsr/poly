import React, { useState } from 'react';
import { WeeklySchedule, ClassName, SubjectType, Session, DayOfWeek } from '../types';
import { Clock, Coffee, Upload, FileText, FlaskConical, FileUp } from 'lucide-react';

interface ScheduleGridProps {
  schedule: WeeklySchedule;
  onCellClick: (day: DayOfWeek, timeIndex: number, className: string) => void;
  selectedCell: { day: DayOfWeek; timeIndex: number; className: string } | null;
}

const SessionCard: React.FC<{ session: Session }> = ({ session }) => {
  const isPractical = session.type === SubjectType.PRACTICAL;
  
  return (
    <div className={`p-2 rounded border text-xs mb-1 last:mb-0 ${
      isPractical 
        ? 'bg-blue-50 border-blue-200 text-blue-800' 
        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
    }`}>
      <div className="flex justify-between font-bold">
        <span>{session.courseAbbr}</span>
        {isPractical && <span className="text-blue-600 bg-blue-100 px-1 rounded">{session.batch}</span>}
      </div>
      <div className="truncate opacity-75">{session.facultyId}</div>
      <div className="text-[10px] uppercase font-mono mt-1 text-slate-500">
        {session.resourceId}
      </div>
    </div>
  );
};

const getWeekDates = () => {
  const today = new Date();
  const day = today.getDay(); // 0 is Sunday
  const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  const monday = new Date(today.setDate(diff));
  
  const dates = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
};

const ScheduleGrid: React.FC<ScheduleGridProps> = ({ schedule, onCellClick, selectedCell }) => {
  const [activeTab, setActiveTab] = useState<string>('ALL');
  // Day selection for "All Classes" view
  const [activeDay, setActiveDay] = useState<DayOfWeek>(DayOfWeek.MONDAY);

  const allClasses = [ClassName.SY_A, ClassName.SY_B, ClassName.TY_A, ClassName.TY_B];
  const weekDates = getWeekDates();
  const days = [DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY];

  const handleFileUpload = (type: string) => {
    alert(`Upload ${type} for ${activeTab}\n(This would open a file picker in production)`);
  };

  const isSingleClassView = activeTab !== 'ALL';

  return (
    <div className="space-y-4">
      {/* Class Filtering Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="bg-slate-100 p-1 rounded-lg inline-flex shadow-inner self-start">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === 'ALL' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            All Classes
          </button>
          {allClasses.map(cls => (
            <button
              key={cls}
              onClick={() => setActiveTab(cls)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === cls 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        {/* Upload Toolbar - Visible for both All Classes and Single Class Views */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <button 
              onClick={() => handleFileUpload('Curriculum')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded transition-colors"
              title="Upload MSBTE Curriculum File"
            >
              <FileUp size={14} />
              <span className="hidden md:inline">Curriculum</span>
            </button>
            <div className="w-px h-4 bg-slate-200"></div>
            <button 
              onClick={() => handleFileUpload('Load Distribution')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded transition-colors"
              title="Upload Faculty Load CSV"
            >
              <Upload size={14} />
              <span className="hidden md:inline">Load Dist.</span>
            </button>
            <div className="w-px h-4 bg-slate-200"></div>
            <button 
              onClick={() => handleFileUpload('Lab Requirements')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded transition-colors"
              title="Upload Lab Hardware/Software Specs"
            >
              <FlaskConical size={14} />
              <span className="hidden md:inline">Lab Req.</span>
            </button>
        </div>
      </div>

      {/* View Logic */}
      {!isSingleClassView ? (
        // VIEW 1: ALL CLASSES (Single Day)
        <div className="space-y-4">
            {/* Day Selector */}
            <div className="flex border-b border-slate-200">
                {days.map((day, idx) => {
                    const dateStr = weekDates[idx].toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });
                    return (
                        <button
                            key={day}
                            onClick={() => setActiveDay(day)}
                            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                                activeDay === day
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <span className="block">{day.charAt(0) + day.slice(1).toLowerCase()}</span>
                            <span className="text-xs text-slate-400 font-normal">{dateStr}</span>
                        </button>
                    );
                })}
            </div>

            {/* Grid for Active Day */}
            <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
                <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="p-4 text-left w-32 font-semibold text-slate-600 sticky left-0 bg-slate-50 z-20 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
                                Time
                            </th>
                            {allClasses.map(cls => (
                                <th key={cls} className="p-4 text-left font-semibold text-slate-600 border-l border-slate-200 min-w-[220px]">
                                    {cls}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {schedule[activeDay].map((slot, idx) => {
                            if (slot.type === 'BREAK') {
                                return (
                                    <tr key={idx} className="bg-amber-50/50">
                                        <td className="p-3 text-sm font-mono text-amber-700 border-r border-amber-100 sticky left-0 bg-amber-50/95 z-10 shadow-[1px_0_0_0_rgba(254,243,199,1)]">
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} />
                                                {slot.timeStart}
                                            </div>
                                        </td>
                                        <td colSpan={allClasses.length} className="p-3 text-center text-amber-600 font-medium text-sm">
                                            <div className="flex items-center justify-center gap-2">
                                                <Coffee size={16} />
                                                {slot.label}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }

                            return (
                                <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors group">
                                    <td className="p-4 border-r border-slate-200 align-top bg-white group-hover:bg-slate-50/50 sticky left-0 z-10 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
                                        <div className="font-mono text-sm font-medium text-slate-700">
                                            {slot.timeStart} <br />
                                            <span className="text-slate-400 text-xs">{slot.timeEnd}</span>
                                        </div>
                                        <div className="mt-2 text-xs text-slate-500 font-medium px-2 py-1 bg-slate-100 rounded-full inline-block">
                                            {slot.label.split(' ')[0]}
                                        </div>
                                    </td>
                                    {allClasses.map(cls => {
                                        const sessions = slot.allocations[cls] || [];
                                        const hasSessions = sessions.length > 0;
                                        const isPrac = hasSessions && sessions[0].type === SubjectType.PRACTICAL;
                                        const isSelected = selectedCell?.day === activeDay && selectedCell?.timeIndex === idx && selectedCell?.className === cls;

                                        return (
                                            <td
                                                key={`${idx}-${cls}`}
                                                onClick={() => onCellClick(activeDay, idx, cls)}
                                                className={`p-2 border-l border-slate-200 align-top h-32 cursor-pointer transition-all duration-200 ${
                                                    isSelected
                                                        ? 'ring-2 ring-inset ring-indigo-600 bg-indigo-50/30'
                                                        : 'hover:bg-indigo-50/10'
                                                }`}
                                            >
                                                {!hasSessions ? (
                                                    <div className="h-full w-full border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center text-slate-300 text-xs group-hover:border-slate-200">
                                                        {isSelected ? <span className="text-indigo-400 font-medium">Drafting...</span> : "Free"}
                                                    </div>
                                                ) : (
                                                    <div className={`h-full flex flex-col gap-1 ${isPrac ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2' : ''}`}>
                                                        {sessions.map(s => <SessionCard key={s.id} session={s} />)}
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
      ) : (
        // VIEW 2: SINGLE CLASS (Monday-Friday)
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
            <table className="w-full min-w-[600px] border-collapse">
                <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="p-4 text-left w-32 font-semibold text-slate-600 sticky left-0 bg-slate-50 z-20 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
                            Time
                        </th>
                        {days.map((day, idx) => {
                            const dateStr = weekDates[idx].toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
                            return (
                                <th key={day} className="p-4 text-left font-semibold text-slate-600 border-l border-slate-200 min-w-[200px]">
                                    {dateStr}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {/* Iterate through time slots (using Monday's structure as template since structure is consistent) */}
                    {schedule[DayOfWeek.MONDAY].map((templateSlot, timeIdx) => {
                        if (templateSlot.type === 'BREAK') {
                             return (
                                <tr key={timeIdx} className="bg-amber-50/50">
                                    <td className="p-3 text-sm font-mono text-amber-700 border-r border-amber-100 sticky left-0 bg-amber-50/95 z-10 shadow-[1px_0_0_0_rgba(254,243,199,1)]">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} />
                                            {templateSlot.timeStart}
                                        </div>
                                    </td>
                                    <td colSpan={days.length} className="p-3 text-center text-amber-600 font-medium text-sm">
                                        <div className="flex items-center justify-center gap-2">
                                            <Coffee size={16} />
                                            {templateSlot.label}
                                        </div>
                                    </td>
                                </tr>
                            );
                        }

                        return (
                            <tr key={timeIdx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors group">
                                <td className="p-4 border-r border-slate-200 align-top bg-white group-hover:bg-slate-50/50 sticky left-0 z-10 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
                                    <div className="font-mono text-sm font-medium text-slate-700">
                                        {templateSlot.timeStart} <br />
                                        <span className="text-slate-400 text-xs">{templateSlot.timeEnd}</span>
                                    </div>
                                    <div className="mt-2 text-xs text-slate-500 font-medium px-2 py-1 bg-slate-100 rounded-full inline-block">
                                        {templateSlot.label.split(' ')[0]}
                                    </div>
                                </td>
                                {days.map(day => {
                                    const slot = schedule[day][timeIdx];
                                    const sessions = slot.allocations[activeTab] || [];
                                    const hasSessions = sessions.length > 0;
                                    const isPrac = hasSessions && sessions[0].type === SubjectType.PRACTICAL;
                                    const isSelected = selectedCell?.day === day && selectedCell?.timeIndex === timeIdx && selectedCell?.className === activeTab;

                                    return (
                                        <td
                                            key={`${day}-${timeIdx}`}
                                            onClick={() => onCellClick(day, timeIdx, activeTab)}
                                            className={`p-2 border-l border-slate-200 align-top h-32 cursor-pointer transition-all duration-200 ${
                                                isSelected
                                                    ? 'ring-2 ring-inset ring-indigo-600 bg-indigo-50/30'
                                                    : 'hover:bg-indigo-50/10'
                                            }`}
                                        >
                                             {!hasSessions ? (
                                                <div className="h-full w-full border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center text-slate-300 text-xs group-hover:border-slate-200">
                                                    {isSelected ? <span className="text-indigo-400 font-medium">Drafting...</span> : "Free"}
                                                </div>
                                            ) : (
                                                <div className={`h-full flex flex-col gap-1 ${isPrac ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2' : ''}`}>
                                                    {sessions.map(s => <SessionCard key={s.id} session={s} />)}
                                                </div>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      )}
    </div>
  );
};

export default ScheduleGrid;