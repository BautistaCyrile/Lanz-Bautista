import React, { useState } from 'react';
import { Chore, ProgressReport, User } from '../types';
import { CustomSelect } from './CustomSelect';
import {
  Award,
  Camera,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Calendar,
  Layers,
  ChevronRight,
  Star,
  CheckSquare,
  AlertCircle,
  Package
} from 'lucide-react';

interface StaffDashboardProps {
  currentUser: User;
  chores: Chore[];
  reports: ProgressReport[];
  onOpenReportModal: (chore: Chore) => void;
  onViewAssessmentsTab: () => void;
  onNavigateToSupplies?: () => void;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  currentUser,
  chores,
  reports,
  onOpenReportModal,
  onViewAssessmentsTab,
  onNavigateToSupplies
}) => {
  const [filterRoom, setFilterRoom] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Filter chores assigned to this user (or unassigned/open)
  const myChores = chores.filter(
    c => c.assignedTo === currentUser.id || c.assignedTo === 'all' || c.assignedTo === 'unassigned'
  );

  const filteredChores = myChores.filter(c => {
    if (filterRoom !== 'all' && c.room.toLowerCase() !== filterRoom.toLowerCase()) return false;
    if (filterStatus === 'pending' && c.status !== 'pending' && c.status !== 'needs_revision') return false;
    if (filterStatus === 'submitted' && c.status !== 'submitted') return false;
    if (filterStatus === 'approved' && c.status !== 'approved') return false;
    return true;
  });

  // User's submitted reports
  const myReports = reports.filter(r => r.staffId === currentUser.id);
  const myAssessedReports = myReports.filter(r => r.assessment !== null);
  const needsRevisionReports = myReports.filter(r => r.status === 'needs_revision');

  const roomsList = Array.from(new Set(myChores.map(c => c.room)));

  return (
    <div className="space-y-6">
      {/* Top Banner: Staff Stats & Welcome */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#6B0D28] via-[#5B061E] to-[#4C0519] border-2 border-amber-400 p-4 sm:p-8 shadow-xl text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-[#380312] text-amber-300 border border-amber-400/40">
                School Custodial &amp; Janitorial Portal
              </span>
              <span className="text-[11px] sm:text-xs text-amber-200/90 font-mono">@{currentUser.username}</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Welcome on duty, <span className="text-amber-300">{currentUser.name}</span>
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-normal">
              Track your assigned campus zone routines, capture photo proof of sanitized areas, and maintain high health &amp; safety inspection ratings.
            </p>
          </div>

          {/* Quick Metrics Badges */}
          <div className="grid grid-cols-3 divide-x divide-amber-400/20 bg-[#380312]/80 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-400/30 backdrop-blur-sm shrink-0 shadow-inner">
            <div className="text-center px-1 sm:px-2 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center text-amber-400 mb-0.5 sm:mb-1">
                <Award className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-white leading-none">{currentUser.points}</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-300/90 mt-1 leading-tight">Total Points</p>
            </div>

            <div className="text-center px-1 sm:px-2 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center text-amber-300 mb-0.5 sm:mb-1">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-white leading-none">{currentUser.streak} d</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-300/90 mt-1 leading-tight">Clean Streak</p>
            </div>

            <div className="text-center px-1 sm:px-2 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center text-amber-400 mb-0.5 sm:mb-1">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-white leading-none">{currentUser.tasksCompleted}</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-300/90 mt-1 leading-tight">Sanitized</p>
            </div>
          </div>
        </div>

        {/* Ambient gold glow decoration */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Revision Alerts Banner if Admin requested redo */}
      {needsRevisionReports.length > 0 && (
        <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 shadow-sm">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-900">
                Action Required: {needsRevisionReports.length} Task(s) Need Re-Cleaning &amp; New Photo Proof
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                The facilities director left inspection feedback on your submission. Please review notes and submit verified photo proof.
              </p>
            </div>
          </div>
          <button
            onClick={onViewAssessmentsTab}
            className="px-4 py-2 bg-[#6B0D28] hover:bg-[#800020] text-amber-300 font-bold text-xs rounded-xl shadow-md transition-colors shrink-0"
          >
            View Director Feedback
          </button>
        </div>
      )}

      {/* Main Section: Assigned Chores List */}
      <div className="space-y-4">
        {/* Section Header & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-[#6B0D28]" />
            <h2 className="text-lg font-extrabold text-stone-900">My Cleaning Schedule</h2>
            <span className="px-2.5 py-0.5 text-xs font-bold bg-amber-100 text-[#6B0D28] rounded-full border border-amber-300">
              {filteredChores.length} tasks
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="flex bg-white p-1 rounded-xl border border-stone-200 text-xs overflow-x-auto max-w-full shadow-sm">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap min-h-[36px] ${
                  filterStatus === 'all' ? 'bg-[#6B0D28] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap min-h-[36px] ${
                  filterStatus === 'pending' ? 'bg-amber-500 text-[#4C0519] shadow-sm' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                To Do
              </button>
              <button
                onClick={() => setFilterStatus('submitted')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap min-h-[36px] ${
                  filterStatus === 'submitted' ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                In Review
              </button>
              <button
                onClick={() => setFilterStatus('approved')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap min-h-[36px] ${
                  filterStatus === 'approved' ? 'bg-emerald-600 text-white font-bold' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Approved
              </button>
            </div>

            {/* Room Filter */}
            {roomsList.length > 0 && (
              <CustomSelect
                value={filterRoom}
                onChange={setFilterRoom}
                options={[
                  { value: 'all', label: 'All Rooms / Zones' },
                  ...roomsList.map(r => ({ value: r, label: r }))
                ]}
                className="w-full sm:w-48"
              />
            )}

            {onNavigateToSupplies && (
              <button
                type="button"
                onClick={onNavigateToSupplies}
                className="px-3.5 py-2 bg-[#6B0D28] hover:bg-[#4C0519] text-amber-300 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center space-x-1.5 min-h-[36px] cursor-pointer"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Request Supplies</span>
              </button>
            )}
          </div>
        </div>

        {/* Chores Cards Grid */}
        {filteredChores.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-[#6B0D28] flex items-center justify-center mx-auto mb-3 border border-amber-200">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-stone-900">No chores matching filter</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              You're all caught up on this list! Check back later or adjust the filter above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredChores.map((chore) => {
              const isSubmitted = chore.status === 'submitted';
              const isApproved = chore.status === 'approved';
              const isRevision = chore.status === 'needs_revision';

              return (
                <div
                  key={chore.id}
                  id={`chore-card-${chore.id}`}
                  className="bg-white hover:bg-[#FDFCFB] border border-stone-200 hover:border-amber-400/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    {/* Top Row: Room & Status & Points */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-[#6B0D28] border border-amber-200 whitespace-nowrap">
                        {chore.room}
                      </span>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        {isApproved ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1 whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>Approved</span>
                          </span>
                        ) : isSubmitted ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 flex items-center space-x-1 animate-pulse whitespace-nowrap">
                            <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>In Review</span>
                          </span>
                        ) : isRevision ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-300 flex items-center space-x-1 whitespace-nowrap">
                            <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>Needs Redo</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-200 whitespace-nowrap">
                            To Do
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 flex items-center space-x-1 shadow-sm whitespace-nowrap">
                          <Award className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>+{chore.pointsReward} pts</span>
                        </span>
                      </div>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-base font-bold text-stone-900 group-hover:text-[#6B0D28] transition-colors">
                        {chore.title}
                      </h3>
                      {chore.description && (
                        <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                          {chore.description}
                        </p>
                      )}
                    </div>

                    {/* Checklist summary */}
                    {chore.checklist && chore.checklist.length > 0 && (
                      <div className="space-y-1 bg-stone-50 p-3 rounded-xl border border-stone-200 text-xs">
                        <div className="flex items-center justify-between text-stone-600 text-[11px] font-semibold mb-1">
                          <span>Checklist Protocol</span>
                          <span>
                            {chore.checklist.filter(c => c.done).length}/{chore.checklist.length} Done
                          </span>
                        </div>
                        {chore.checklist.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex items-center space-x-2 text-stone-700">
                            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                              item.done || isApproved ? 'bg-[#6B0D28] border-[#6B0D28] text-white' : 'border-stone-400 bg-white'
                            }`}>
                              {(item.done || isApproved) && <CheckSquare className="w-3 h-3 text-amber-300" />}
                            </div>
                            <span className={`truncate text-xs ${item.done || isApproved ? 'line-through text-stone-400' : ''}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                        {chore.checklist.length > 3 && (
                          <p className="text-[10px] text-stone-500 pt-0.5">
                            +{chore.checklist.length - 3} more protocol items
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bottom details & Submit action */}
                  <div className="mt-4 pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-3 text-xs text-stone-500 font-medium">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        <span>Due {chore.dueDate}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        <span>~{chore.estimatedMinutes}m</span>
                      </div>
                    </div>

                    {isApproved ? (
                      <div className="flex items-center space-x-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Completed</span>
                      </div>
                    ) : (
                      <button
                        id={`btn-submit-report-${chore.id}`}
                        onClick={() => onOpenReportModal(chore)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 min-h-[34px] ${
                          isSubmitted
                            ? 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300'
                            : isRevision
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-[#4C0519]'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isSubmitted ? 'Update Photo' : isRevision ? 'Retake Photo' : 'Take Photo Proof'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Admin Assessments Quick Strip */}
      {myAssessedReports.length > 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h3 className="text-sm font-bold text-stone-900">Recent Admin Progress Assessments &amp; Feedback</h3>
            </div>
            <button
              onClick={onViewAssessmentsTab}
              className="text-xs text-[#6B0D28] hover:text-[#800020] font-bold flex items-center space-x-1"
            >
              <span>View All ({myAssessedReports.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myAssessedReports.slice(0, 2).map((rep) => (
              <div
                key={rep.id}
                className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 flex items-start space-x-3"
              >
                <img
                  src={rep.photoUrl}
                  alt="Proof"
                  className="w-14 h-14 rounded-lg object-contain p-0.5 bg-stone-950 shrink-0 border border-stone-300"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-stone-900 truncate">{rep.choreTitle}</p>
                    <div className="flex items-center text-amber-600 text-xs font-extrabold shrink-0 ml-1">
                      <Star className="w-3 h-3 fill-amber-500 mr-0.5" />
                      <span>{rep.assessment?.rating} / 5</span>
                    </div>
                  </div>
                  <p className="text-xs text-stone-700 italic line-clamp-1 mt-1 font-medium">
                    "{rep.assessment?.feedback}"
                  </p>
                  <p className="text-[10px] text-[#6B0D28] mt-1 font-bold">
                    Cleanliness Score: {rep.assessment?.cleanlinessScore}% • +{rep.assessment?.bonusPoints || 0} bonus pts
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
