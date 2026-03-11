import React, { useState, useCallback } from 'react';
import { LayoutDashboard, Calendar, Zap, Bot, RefreshCw } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ScheduleGrid from './components/ScheduleGrid';
import ConflictVisualizer from './components/ConflictVisualizer';
import { INITIAL_SLOTS } from './constants';
import { runPhaseShiftAlgorithm } from './services/scheduler';
import { analyzeSchedule } from './services/geminiService';
import { WeeklySchedule, DayOfWeek, GenerationStats } from './types';

const INITIAL_WEEKLY_SCHEDULE: WeeklySchedule = {
  [DayOfWeek.MONDAY]: JSON.parse(JSON.stringify(INITIAL_SLOTS)),
  [DayOfWeek.TUESDAY]: JSON.parse(JSON.stringify(INITIAL_SLOTS)),
  [DayOfWeek.WEDNESDAY]: JSON.parse(JSON.stringify(INITIAL_SLOTS)),
  [DayOfWeek.THURSDAY]: JSON.parse(JSON.stringify(INITIAL_SLOTS)),
  [DayOfWeek.FRIDAY]: JSON.parse(JSON.stringify(INITIAL_SLOTS)),
};

const App: React.FC = () => {
  const [schedule, setSchedule] = useState<WeeklySchedule>(INITIAL_WEEKLY_SCHEDULE);
  const [stats, setStats] = useState<GenerationStats>({
    conflicts: 0,
    labUtilization: 0,
    facultyLoad: 0,
    unassignedSlots: 0,
  });
  const [isGenerated, setIsGenerated] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // New State for Conflict Visualization
  const [selectedCell, setSelectedCell] = useState<{ day: DayOfWeek; timeIndex: number; className: string } | null>(null);

  const handleGenerate = useCallback(() => {
    // Run the deterministic algorithm for each day
    const newSchedule: Partial<WeeklySchedule> = {};
    const days = Object.values(DayOfWeek);
    
    let totalConflicts = 0;
    let totalLabUtil = 0;
    let totalFacLoad = 0;

    days.forEach(day => {
       // Ideally the algorithm would be aware of the day or previous days to rotate better,
       // but for now we just run it independently or with slight variations if we had them.
       const result = runPhaseShiftAlgorithm(INITIAL_SLOTS);
       newSchedule[day] = result.slots;
       totalConflicts += result.stats.conflicts;
       totalLabUtil += result.stats.labUtilization;
       totalFacLoad += result.stats.facultyLoad;
    });

    setSchedule(newSchedule as WeeklySchedule);
    setStats({
       conflicts: totalConflicts,
       labUtilization: Math.floor(totalLabUtil / days.length),
       facultyLoad: totalFacLoad,
       unassignedSlots: 0
    });
    setIsGenerated(true);
    setAiAnalysis(""); // Clear previous analysis
    setSelectedCell(null); // Deselect
  }, []);

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeSchedule(schedule, stats);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleCellClick = (day: DayOfWeek, timeIndex: number, className: string) => {
    // Determine if it's an actionable slot (not a break)
    if (schedule[day][timeIndex].type === 'ACADEMIC') {
      setSelectedCell({ day, timeIndex, className });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Calendar className="text-white h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">PolySched AI</h1>
              <p className="text-xs text-slate-500">MSBTE 'K' Scheme Automation</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {!isGenerated ? (
                <button 
                  onClick={handleGenerate}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                >
                  <Zap size={18} />
                  Auto-Generate
                </button>
             ) : (
                <button 
                  onClick={handleGenerate}
                  className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  <RefreshCw size={18} />
                  Regenerate
                </button>
             )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Top Stats */}
        <Dashboard stats={stats} />

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
               <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                 <LayoutDashboard size={20} className="text-slate-400" />
                 Master Schedule
               </h2>
               <div className="flex gap-2 text-sm">
                 <span className="flex items-center gap-1 text-slate-600"><span className="w-3 h-3 bg-blue-100 border border-blue-200 rounded-sm"></span> Practical</span>
                 <span className="flex items-center gap-1 text-slate-600"><span className="w-3 h-3 bg-emerald-100 border border-emerald-200 rounded-sm"></span> Theory</span>
               </div>
            </div>
            <p className="text-xs text-slate-500 mb-4 flex items-center gap-2">
              <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono">TIP</span> 
              Click on any grid cell to manually check conflicts or assign a specific resource.
            </p>
            <ScheduleGrid 
              schedule={schedule} 
              onCellClick={handleCellClick}
              selectedCell={selectedCell}
            />
          </div>

          {/* Right Sidebar: Either AI or Conflict Visualizer */}
          <div className="w-full lg:w-80 shrink-0">
            {selectedCell ? (
              <ConflictVisualizer 
                schedule={schedule[selectedCell.day]}
                selectedCell={selectedCell}
                onClose={() => setSelectedCell(null)}
              />
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Bot size={20} className="text-purple-600" />
                    Gemini Insight
                  </h3>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100 mb-4">
                  <p className="text-xs text-purple-800 leading-relaxed">
                    Use Gemini to analyze the Phase-Shift distribution and detect potential instructor burnouts.
                  </p>
                </div>

                {aiAnalysis ? (
                  <div className="prose prose-sm prose-purple animate-in fade-in duration-500">
                    <div className="text-sm text-slate-700 whitespace-pre-wrap">
                      {aiAnalysis}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    {isAnalyzing ? (
                      <div className="flex flex-col items-center gap-3">
                        <RefreshCw className="animate-spin text-purple-600" size={24} />
                        <span className="text-sm text-slate-500">Analyzing schedule...</span>
                      </div>
                    ) : (
                      <button 
                        onClick={handleAiAnalysis}
                        disabled={!isGenerated}
                        className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                          isGenerated 
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Analyze with Gemini
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Legend/Info - Only show if not editing */}
            {!selectedCell && (
              <div className="mt-6 p-4 rounded-lg border border-slate-200 bg-slate-50/50">
                 <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Constraints Applied</h4>
                 <ul className="space-y-2 text-xs text-slate-600">
                   <li className="flex items-start gap-2">
                     <span className="text-green-500">✓</span> 
                     Max 6 batches (2 classes) in Labs
                   </li>
                   <li className="flex items-start gap-2">
                     <span className="text-green-500">✓</span> 
                     Faculty overlap check
                   </li>
                   <li className="flex items-start gap-2">
                     <span className="text-green-500">✓</span> 
                     Resource Type matching
                   </li>
                 </ul>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;