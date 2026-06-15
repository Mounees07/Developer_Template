import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  GraduationCap, 
  Calendar, 
  Clock, 
  Database, 
  FileText, 
  BookOpen, 
  ChevronRight,
  Sparkles,
  CheckCircle2,
  X
} from 'lucide-react';

export default function AcademicSessionModule() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showRollModal, setShowRollModal] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [rollSuccess, setRollSuccess] = useState(false);

  // Mock data matching the screenshot
  const examSchedule = [
    { code: 'CS101', subject: 'Introduction to Computer Science', date: 'June 20, 2026', session: 'Forenoon' },
    { code: 'MA101', subject: 'Calculus I', date: 'June 22, 2026', session: 'Afternoon' },
    { code: 'PH101', subject: 'Physics I', date: 'June 25, 2026', session: 'Forenoon' },
  ];

  const sidebarItems = [
    { icon: Search, label: 'Search', active: false },
    { icon: LayoutDashboard, label: 'Dashboard', active: false },
    { icon: Database, label: 'Masters', active: false },
    { icon: FileText, label: 'Regulations', active: false },
    { icon: BookOpen, label: 'Curriculum', active: false },
    { icon: GraduationCap, label: 'Academics', active: true }, // Highlighted as active
    { icon: Calendar, label: 'Academic Calendar', active: false },
    { icon: Clock, label: 'Daily Calendar', active: false },
  ];

  const handleStartSemesterRoll = () => {
    setShowRollModal(true);
  };

  const confirmSemesterRoll = () => {
    setShowRollModal(false);
    setRollSuccess(true);
    setTimeout(() => setRollSuccess(false), 4000);
  };

  return (
    <div className="flex min-h-screen bg-[#f4f6fb] font-sans antialiased text-[#1e293b]">
      
      {/* Left Sidebar */}
      <aside 
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
        className={`bg-white border-r border-[#e2e8f0] flex flex-col justify-between py-6 shrink-0 transition-all duration-300 ${
          isSidebarExpanded ? 'w-64 px-4' : 'w-16 md:w-20 px-2'
        }`}
      >
        <div className="flex flex-col gap-8 w-full transition-all duration-300">
          {/* Logo / Brand Icon */}
          <div className={`flex w-full transition-all duration-300 ${isSidebarExpanded ? 'items-start px-2' : 'items-center justify-center'}`}>
            <div className="w-10 h-10 rounded-xl bg-[#4f46e5] flex items-center justify-center text-white shadow-sm shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>

          {/* Navigation Items */}
          <nav className={`flex flex-col gap-2.5 w-full ${isSidebarExpanded ? 'items-stretch' : 'items-center'}`}>
            {sidebarItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button 
                  key={idx}
                  title={item.label}
                  className={`rounded-xl flex items-center transition-all ${
                    isSidebarExpanded ? 'w-full h-11 px-4 gap-3' : 'w-10 h-10 justify-center'
                  } ${
                    item.active 
                      ? 'bg-[#4f46e5] text-white shadow-md' 
                      : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {isSidebarExpanded && (
                    <span className="text-xs font-semibold whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile at bottom (Matching screenshot: just a blue square with white letter 'A') */}
        <div className={`flex w-full ${isSidebarExpanded ? 'px-0' : 'justify-center'}`}>
          <div className={`rounded-xl flex items-center bg-[#4f46e5] text-white font-bold transition-all justify-center ${
            isSidebarExpanded ? 'w-full h-11 px-4 gap-3' : 'w-10 h-10'
          }`}>
            <span className="text-sm shrink-0 font-bold">A</span>
            {isSidebarExpanded && (
              <span className="text-xs font-bold whitespace-nowrap text-white">
                Admin
              </span>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-[#e2e8f0] flex items-center justify-between px-8 shrink-0">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-normal">
            <span className="hover:text-indigo-600 cursor-pointer">System</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-slate-800 font-semibold">Academics</span>
          </div>

          {/* Search & Actions */}
          <div className="flex items-center gap-5">
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#f8fafc] border border-[#e2e8f0] rounded-lg pl-9 pr-4 py-1.5 text-xs w-64 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Logged in as:</span>
              <span className="bg-[#4f46e5] text-white text-xs px-3 py-1 font-bold rounded-lg shadow-sm">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-8 space-y-6 overflow-y-auto">

          {/* Alert Success Banner */}
          {rollSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="text-xs font-semibold">Semester roll process initiated successfully! Data is now synchronized for the next cycle.</div>
            </div>
          )}

          {/* Page Heading & Main Action */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#1e293b]">Academic Session Operations</h1>
              <p className="text-xs text-slate-400 mt-1">Monitor semester progress, timelines, and class scheduling registries.</p>
            </div>
            <button 
              onClick={handleStartSemesterRoll}
              className="bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition flex items-center gap-2"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M22 7 12 17l-5-5-5 5" />
                <path d="M16 7h6v6" />
              </svg>
              Start Semester Roll
            </button>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Current Cycle */}
            <div className="bg-white p-6 rounded-2xl border border-[#e2e8f0]/80 shadow-sm flex flex-col items-center justify-center text-center space-y-1.5 h-36">
              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Current Cycle</div>
              <div className="text-3xl font-extrabold text-[#4f46e5] tracking-tight">Fall 2026</div>
              <div className="text-xs text-slate-400 font-medium">Ongoing (Ended in Dec 2026)</div>
            </div>

            {/* Card 2: Active Enrollment */}
            <div className="bg-white p-6 rounded-2xl border border-[#e2e8f0]/80 shadow-sm flex flex-col items-center justify-center text-center space-y-1.5 h-36">
              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Active Enrollment</div>
              <div className="text-3xl font-extrabold text-[#1e293b] tracking-tight">1420</div>
              <div className="text-xs text-slate-400 font-medium">Undergraduate & Postgraduates</div>
            </div>

            {/* Card 3: Active Faculty Members */}
            <div className="bg-white p-6 rounded-2xl border border-[#e2e8f0]/80 shadow-sm flex flex-col items-center justify-center text-center space-y-1.5 h-36">
              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Active Faculty Members</div>
              <div className="text-3xl font-extrabold text-[#1e293b] tracking-tight">85</div>
              <div className="text-xs text-slate-400 font-medium">Approved teaching staff</div>
            </div>

          </div>

          {/* Upcoming Exams Table Section */}
          <div className="bg-white rounded-2xl border border-[#e2e8f0]/80 shadow-sm overflow-hidden">
            <div className="px-6 py-4.5 border-b border-[#e2e8f0] flex items-center gap-2">
              <svg className="w-4 h-4 text-[#4f46e5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                <line x1="16" x2="16" y1="2" y2="6"/>
                <line x1="8" x2="8" y1="2" y2="6"/>
                <line x1="3" x2="21" y1="10" y2="10"/>
                <path d="M8 14h.01"/>
                <path d="M12 14h.01"/>
                <path d="M16 14h.01"/>
                <path d="M8 18h.01"/>
                <path d="M12 18h.01"/>
                <path d="M16 18h.01"/>
              </svg>
              <h2 className="font-bold text-slate-800 text-sm">Upcoming Semester Examinations</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs text-slate-600">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-[#e2e8f0] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-6 py-3.5">Course Code</th>
                    <th className="px-6 py-3.5">Subject Name</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Timing Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {examSchedule.map((exam, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/20 transition-all duration-150">
                      <td className="px-6 py-4 font-semibold text-[#4f46e5] hover:text-indigo-800 cursor-pointer">
                        {exam.code}
                      </td>
                      <td className="px-6 py-4 text-[#1e293b] font-medium">{exam.subject}</td>
                      <td className="px-6 py-4 text-slate-400">{exam.date}</td>
                      <td className="px-6 py-4 text-slate-400">{exam.session}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      {/* Confirmation Modal */}
      {showRollModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <button 
                  onClick={() => setShowRollModal(false)}
                  className="text-slate-400 hover:text-slate-600 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">Initiate Semester Roll?</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  This action will roll over the academic register to the next session cycle. Current configurations for courses, classes, and schedules will be archived, and active classes will advance.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
              <button 
                onClick={() => setShowRollModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button 
                onClick={confirmSemesterRoll}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Confirm Roll
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
