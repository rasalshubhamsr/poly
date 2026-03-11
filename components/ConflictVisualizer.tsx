import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, User, Monitor, BookOpen, AlertTriangle, XCircle } from 'lucide-react';
import { ScheduleSlot, Conflict, DayOfWeek } from '../types';
import { COURSES, FACULTY, RESOURCES } from '../constants';
import { detectConflicts } from '../services/conflictDetector';

interface ConflictVisualizerProps {
  schedule: ScheduleSlot[];
  selectedCell: { day?: DayOfWeek; timeIndex: number; className: string } | null;
  onClose: () => void;
}

const ConflictVisualizer: React.FC<ConflictVisualizerProps> = ({ schedule, selectedCell, onClose }) => {
  const [courseAbbr, setCourseAbbr] = useState<string>("");
  const [facultyId, setFacultyId] = useState<string>("");
  const [resourceId, setResourceId] = useState<string>("");
  const [conflicts, setConflicts] = useState<Conflict[]>([]);

  // Reset form when selection changes
  useEffect(() => {
    setCourseAbbr("");
    setFacultyId("");
    setResourceId("");
    setConflicts([]);
  }, [selectedCell]);

  // Run detection when inputs change
  useEffect(() => {
    if (selectedCell && courseAbbr && facultyId && resourceId) {
      const results = detectConflicts(schedule, selectedCell.timeIndex, selectedCell.className, {
        courseAbbr,
        facultyId,
        resourceId
      });
      setConflicts(results);
    } else {
      setConflicts([]);
    }
  }, [courseAbbr, facultyId, resourceId, schedule, selectedCell]);

  if (!selectedCell) return null;

  const slot = schedule[selectedCell.timeIndex];
  const timeLabel = `${slot.timeStart} - ${slot.timeEnd}`;
  const isCritical = conflicts.some(c => c.severity === 'CRITICAL');
  const dayLabel = selectedCell.day ? `${selectedCell.day.charAt(0) + selectedCell.day.slice(1).toLowerCase()} • ` : '';

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-[600px] sticky top-24 animate-in slide-in-from-right duration-300">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-xl">
        <div>
          <h3 className="font-bold text-slate-800">Scheduler / Validator</h3>
          <p className="text-xs text-slate-500 font-mono mt-1">
            {dayLabel}{timeLabel} • <span className="text-indigo-600 font-bold">{selectedCell.className}</span>
          </p>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <XCircle size={20} />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        
        {/* Form Controls */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block flex items-center gap-2">
              <BookOpen size={14} /> Subject
            </label>
            <select 
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={courseAbbr}
              onChange={(e) => setCourseAbbr(e.target.value)}
            >
              <option value="">Select Subject...</option>
              {COURSES.map(c => (
                <option key={c.abbr} value={c.abbr}>{c.abbr} - {c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block flex items-center gap-2">
              <User size={14} /> Faculty
            </label>
            <select 
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
            >
              <option value="">Select Faculty...</option>
              {FACULTY.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block flex items-center gap-2">
              <Monitor size={14} /> Resource
            </label>
            <select 
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
            >
              <option value="">Select Lab / Room...</option>
              {RESOURCES.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.type})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Analysis Zone */}
        <div className="pt-4 border-t border-slate-100">
          <h4 className="text-sm font-semibold text-slate-800 mb-3">Live Constraint Analysis</h4>
          
          {(!courseAbbr || !facultyId || !resourceId) ? (
            <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              <span className="text-xs">Select all fields to check for conflicts</span>
            </div>
          ) : conflicts.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
              <div>
                <p className="text-sm font-medium text-emerald-800">All Clear</p>
                <p className="text-xs text-emerald-600 mt-1">Resource is available and Faculty is free.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {conflicts.map((conflict, idx) => (
                <div 
                  key={idx} 
                  className={`rounded-lg p-3 flex items-start gap-3 border ${
                    conflict.severity === 'CRITICAL' 
                      ? 'bg-red-50 border-red-100' 
                      : 'bg-amber-50 border-amber-100'
                  }`}
                >
                  {conflict.severity === 'CRITICAL' ? (
                    <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                  ) : (
                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${
                      conflict.severity === 'CRITICAL' ? 'text-red-800' : 'text-amber-800'
                    }`}>
                      {conflict.type} Issue
                    </p>
                    <p className={`text-xs mt-1 ${
                      conflict.severity === 'CRITICAL' ? 'text-red-600' : 'text-amber-700'
                    }`}>
                      {conflict.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-200 rounded-b-xl">
         <button 
           disabled={isCritical || !courseAbbr || !facultyId || !resourceId}
           className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-sm"
         >
           Assign Slot (Demo Only)
         </button>
      </div>
    </div>
  );
};

export default ConflictVisualizer;