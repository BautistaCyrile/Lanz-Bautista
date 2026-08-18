import React, { useState } from 'react';
import { Chore, ProgressReport, User, CampusLocation } from '../types';
import { CustomSelect } from './CustomSelect';
import {
  Shield,
  ClipboardCheck,
  Plus,
  Clock,
  CheckCircle2,
  Users,
  Layers,
  Edit2,
  Trash2,
  Star,
  Search,
  MapPin,
  Building2,
  X,
  Package
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  chores: Chore[];
  reports: ProgressReport[];
  staffList: User[];
  locations?: CampusLocation[];
  onOpenChoreForm: (choreToEdit?: Chore | null) => void;
  onOpenAssessmentModal: (report: ProgressReport) => void;
  onDeleteChore: (id: string) => void;
  onNavigateToStaff: () => void;
  onNavigateToSupplies?: () => void;
  onAddLocation?: (loc: { name: string; building: string; description: string }) => Promise<void>;
  onDeleteLocation?: (id: string) => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  chores,
  reports,
  staffList,
  locations = [],
  onOpenChoreForm,
  onOpenAssessmentModal,
  onDeleteChore,
  onNavigateToStaff,
  onNavigateToSupplies,
  onAddLocation,
  onDeleteLocation
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'pending_assessments' | 'all_chores' | 'completed_assessments' | 'locations'>('pending_assessments');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [selectedStaff, setSelectedStaff] = useState('all');

  // Add location modal state
  const [isLocModalOpen, setIsLocModalOpen] = useState(false);
  const [locName, setLocName] = useState('');
  const [locBuilding, setLocBuilding] = useState('');
  const [locDesc, setLocDesc] = useState('');
  const [locSubmitting, setLocSubmitting] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  const pendingReports = reports.filter(r => r.status === 'pending_review');
  const assessedReports = reports.filter(r => r.status !== 'pending_review');
  const [selectedAuditPhoto, setSelectedAuditPhoto] = useState<string | null>(null);

  const filteredAssessedReports = reports.filter(r => {
    if (selectedRoom !== 'all' && r.room.toLowerCase() !== selectedRoom.toLowerCase()) return false;
    if (selectedStaff !== 'all' && r.staffId !== selectedStaff) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = r.choreTitle.toLowerCase().includes(q);
      const matchStaff = r.staffName.toLowerCase().includes(q);
      const matchNotes = r.notes?.toLowerCase().includes(q);
      const matchFeedback = r.assessment?.feedback.toLowerCase().includes(q);
      if (!matchTitle && !matchStaff && !matchNotes && !matchFeedback) return false;
    }
    return true;
  });

  // Filter chores
  const filteredChores = chores.filter(c => {
    if (selectedRoom !== 'all' && c.room.toLowerCase() !== selectedRoom.toLowerCase()) return false;
    if (selectedStaff !== 'all' && c.assignedTo !== selectedStaff) return false;
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase()) && !c.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleCreateLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocError(null);
    if (!locName.trim() || !locBuilding.trim()) {
      setLocError('Location Name and Building/Sector are required.');
      return;
    }
    if (onAddLocation) {
      setLocSubmitting(true);
      await onAddLocation({
        name: locName.trim(),
        building: locBuilding.trim(),
        description: locDesc.trim()
      });
      setLocSubmitting(false);
      setLocName('');
      setLocBuilding('');
      setLocDesc('');
      setLocError(null);
      setIsLocModalOpen(false);
    }
  };

  const roomsList = Array.from(new Set(chores.map(c => c.room)));

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Metrics */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#6B0D28] via-[#5B061E] to-[#4C0519] border-2 border-amber-400 p-4 sm:p-8 shadow-xl text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-black bg-blue-600 text-white border border-blue-400 flex items-center space-x-1.5 shrink-0 shadow-sm">
                <Shield className="w-3.5 h-3.5 text-white" />
                <span>Facilities Director Console</span>
              </span>
              <span className="px-2 py-0.5 text-[11px] sm:text-xs font-black rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/40 uppercase tracking-wider">
                Admin
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              School Facilities &amp; Custodial Hub
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-normal">
              Assign and monitor campus zone cleaning schedules, inspect custodial photo verification reports, rate EPA/health compliance, and log staff feedback.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 divide-x divide-amber-400/20 bg-[#380312]/80 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-400/30 backdrop-blur-sm shrink-0 shadow-inner">
            <div className="text-center px-1 sm:px-2 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center text-amber-400 mb-0.5 sm:mb-1">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-amber-300 leading-none">{pendingReports.length}</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-200/90 mt-1 leading-tight">Needs Rating</p>
            </div>

            <div className="text-center px-1 sm:px-2 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center text-amber-400 mb-0.5 sm:mb-1">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-white leading-none">{chores.length}</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-200/90 mt-1 leading-tight">Campus Tasks</p>
            </div>

            <div
              onClick={onNavigateToStaff}
              className="text-center px-1 sm:px-2 flex flex-col items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center justify-center text-amber-400 mb-0.5 sm:mb-1">
                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-base sm:text-xl font-black text-white leading-none">{staffList.length}</p>
              <p className="text-[10px] sm:text-[11px] font-bold text-amber-200/90 mt-1 leading-tight">Custodians</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-tabs Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-stone-200">
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 p-1.5 bg-stone-100 rounded-2xl border border-stone-200/80 text-xs shadow-inner w-full lg:w-auto">
          <button
            id="tab-pending-assessments"
            onClick={() => setActiveSubTab('pending_assessments')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[38px] ${
              activeSubTab === 'pending_assessments'
                ? 'bg-[#6B0D28] text-amber-300 shadow-md'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Assessments</span>
            {pendingReports.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-black bg-amber-400 text-[#4C0519] rounded-full ml-1 shrink-0">
                {pendingReports.length}
              </span>
            )}
          </button>

          <button
            id="tab-all-chores"
            onClick={() => setActiveSubTab('all_chores')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[38px] ${
              activeSubTab === 'all_chores'
                ? 'bg-[#6B0D28] text-amber-300 shadow-md'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Campus Schedules ({chores.length})</span>
          </button>

          <button
            id="tab-completed-assessments"
            onClick={() => setActiveSubTab('completed_assessments')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[38px] ${
              activeSubTab === 'completed_assessments'
                ? 'bg-[#6B0D28] text-amber-300 shadow-md'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Audit History ({assessedReports.length})</span>
          </button>

          <button
            id="tab-locations"
            onClick={() => setActiveSubTab('locations')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[38px] ${
              activeSubTab === 'locations'
                ? 'bg-[#6B0D28] text-amber-300 shadow-md'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Campus Locations ({locations.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto">
          {onNavigateToSupplies && (
            <button
              id="btn-admin-manage-supplies"
              type="button"
              onClick={onNavigateToSupplies}
              className="flex-1 lg:flex-none px-3 sm:px-3.5 py-2 sm:py-2.5 bg-[#6B0D28] hover:bg-[#4C0519] text-amber-300 font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5 min-h-[38px] cursor-pointer whitespace-nowrap"
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>Supply Management</span>
            </button>
          )}

          <button
            id="btn-assign-new-chore"
            type="button"
            onClick={() => onOpenChoreForm(null)}
            className="flex-1 lg:flex-none px-3 sm:px-3.5 py-2 sm:py-2.5 bg-amber-500 hover:bg-amber-400 text-[#4C0519] font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5 min-h-[38px] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Assign Chore</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: PROGRESS ASSESSMENTS QUEUE */}
      {activeSubTab === 'pending_assessments' && (
        <div className="space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-stone-100 sm:border-0">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
                  Submissions Awaiting Quality Assessment
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[#6B0D28] border border-amber-300 font-black text-[11px] whitespace-nowrap shrink-0">
                  {pendingReports.length} pending
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 font-medium mt-0.5">
                Review submitted photo proofs and provide quality grade ratings &amp; feedback
              </p>
            </div>
          </div>

          {pendingReports.length === 0 ? (
            <div className="p-8 sm:p-12 text-center bg-white rounded-2xl border border-stone-200 shadow-sm space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-stone-900">All submissions assessed!</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                There are no pending progress reports waiting for review. When staff submit photo proof, they will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {pendingReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white border border-stone-200 hover:border-amber-400 rounded-2xl overflow-hidden shadow-sm hover:shadow-md flex flex-col justify-between group transition-all"
                >
                  <div>
                    {/* Photo thumbnail */}
                    <div className="relative aspect-video bg-stone-950 overflow-hidden flex items-center justify-center">
                      {report.photoUrl ? (
                        <img
                          src={report.photoUrl}
                          alt="Proof"
                          className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                          No Photo Provided
                        </div>
                      )}
                      <span className="absolute top-2 left-2 max-w-[70%] truncate px-2.5 py-1 rounded-lg text-[10px] font-black bg-[#4C0519]/90 text-amber-300 border border-amber-400/40 backdrop-blur-md shadow-sm">
                        {report.room}
                      </span>
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/75 text-white backdrop-blur-md">
                        {new Date(report.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-3.5 sm:p-4 space-y-2">
                      <h3 className="text-xs sm:text-sm font-extrabold text-stone-900 leading-snug line-clamp-2">
                        {report.choreTitle}
                      </h3>

                      <div className="flex items-center space-x-2 text-[11px] sm:text-xs text-stone-600 font-medium">
                        <span className="text-[#6B0D28] font-bold truncate">{report.staffName}</span>
                        <span className="text-stone-300">•</span>
                        <span className="shrink-0">{report.timeSpentMinutes} mins</span>
                      </div>

                      {report.notes && (
                        <p className="text-[11px] sm:text-xs text-stone-700 italic bg-stone-50 p-2.5 sm:p-3 rounded-xl border border-stone-200/80 line-clamp-3 leading-relaxed">
                          "{report.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <div className="p-3.5 sm:p-4 pt-0">
                    <button
                      id={`btn-rate-report-${report.id}`}
                      onClick={() => onOpenAssessmentModal(report)}
                      className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-400 text-[#4C0519] font-black text-xs rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5 min-h-[38px] active:scale-[0.99] cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 fill-[#4C0519] shrink-0" />
                      <span>Assess Cleaning</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: ALL CHORE SCHEDULES */}
      {activeSubTab === 'all_chores' && (
        <div className="space-y-4">
          {/* Filters row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search chores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
              />
            </div>

            <div>
              <CustomSelect
                value={selectedRoom}
                onChange={setSelectedRoom}
                options={[
                  { value: 'all', label: 'All Rooms / Zones' },
                  ...roomsList.map(r => ({ value: r, label: r }))
                ]}
              />
            </div>

            <div>
              <CustomSelect
                value={selectedStaff}
                onChange={setSelectedStaff}
                options={[
                  { value: 'all', label: 'All Assignees' },
                  { value: 'unassigned', label: 'Unassigned' },
                  ...staffList.map(s => ({ value: s.id, label: `${s.name} (@${s.username})` }))
                ]}
              />
            </div>
          </div>

          {/* Chores Table / Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredChores.map((chore) => {
              const isApproved = chore.status === 'approved';
              const isSubmitted = chore.status === 'submitted';
              const isRevision = chore.status === 'needs_revision';

              return (
                <div
                  key={chore.id}
                  className="bg-white border border-stone-200 hover:border-amber-400 rounded-2xl p-4 shadow-sm flex flex-col justify-between transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-50 text-[#6B0D28] border border-amber-200">
                        {chore.room}
                      </span>
                      <div className="flex items-center space-x-1 text-xs">
                        <span className="font-extrabold text-amber-700">+{chore.pointsReward} pts</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-stone-900">{chore.title}</h4>
                      {chore.description && (
                        <p className="text-xs text-stone-600 mt-1 line-clamp-2">{chore.description}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-stone-200 text-xs space-y-1 text-stone-600">
                      <div className="flex items-center justify-between">
                        <span>Assigned to:</span>
                        <span className="font-bold text-stone-900">{chore.assignedToName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Due Date:</span>
                        <span>{chore.dueDate} ({chore.frequency})</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Status:</span>
                        <span className={`font-bold ${
                          isApproved ? 'text-emerald-700' : isSubmitted ? 'text-amber-700' : isRevision ? 'text-rose-700' : 'text-stone-700'
                        }`}>
                          {chore.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between">
                    <button
                      onClick={() => onOpenChoreForm(chore)}
                      className="p-1.5 text-stone-600 hover:text-[#6B0D28] hover:bg-stone-100 rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => onDeleteChore(chore.id)}
                      className="p-1.5 text-stone-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: AUDIT HISTORY & ASSESSED REPORTS */}
      {activeSubTab === 'completed_assessments' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-stone-100 sm:border-0">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
                  Sanitation Audit &amp; Inspection History
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[11px] whitespace-nowrap shrink-0">
                  {reports.length} Total Logs
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium mt-0.5">
                Complete archive of custodial submissions, photo proofs, cleanliness scores, and director feedback
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search audit records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
              />
            </div>

            <div>
              <CustomSelect
                value={selectedRoom}
                onChange={setSelectedRoom}
                options={[
                  { value: 'all', label: 'All Rooms / Zones' },
                  ...roomsList.map(r => ({ value: r, label: r }))
                ]}
              />
            </div>

            <div>
              <CustomSelect
                value={selectedStaff}
                onChange={setSelectedStaff}
                options={[
                  { value: 'all', label: 'All Staff Members' },
                  ...staffList.map(s => ({ value: s.id, label: `${s.name} (@${s.username})` }))
                ]}
              />
            </div>
          </div>

          {/* Audit Logs Grid */}
          {filteredAssessedReports.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 shadow-sm space-y-2">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-stone-900">No audit records found</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No inspection reports match the current filter criteria. Try resetting search filters or selecting all rooms.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredAssessedReports.map((report) => {
                const isApproved = report.status === 'approved';
                const isRevision = report.status === 'needs_revision';

                return (
                  <div
                    key={report.id}
                    className="bg-white border border-stone-200 hover:border-amber-400 rounded-2xl p-4 sm:p-5 shadow-sm transition-all flex flex-col sm:flex-row gap-4 justify-between"
                  >
                    {/* Photo Proof Box */}
                    <div
                      onClick={() => report.photoUrl && setSelectedAuditPhoto(report.photoUrl)}
                      className={`relative w-full sm:w-48 h-36 rounded-xl bg-stone-950 overflow-hidden border border-stone-300 shrink-0 group ${
                        report.photoUrl ? 'cursor-pointer hover:border-amber-400' : ''
                      }`}
                    >
                      {report.photoUrl ? (
                        <>
                          <img
                            src={report.photoUrl}
                            alt="Cleaning Proof"
                            className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold space-x-1">
                            <span>Zoom Photo</span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                          No Photo Provided
                        </div>
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-black bg-[#4C0519] text-amber-300 border border-amber-400/50 backdrop-blur-sm max-w-[80%] truncate">
                        {report.room}
                      </span>
                    </div>

                    {/* Report Content */}
                    <div className="flex-1 min-w-0 space-y-2 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-extrabold text-stone-900 leading-snug line-clamp-2">
                            {report.choreTitle}
                          </h3>
                          <div>
                            {isApproved ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span>Approved</span>
                              </span>
                            ) : isRevision ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-300 flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-rose-600 shrink-0" />
                                <span>Revision</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-300 flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                                <span>Pending</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 text-[11px] text-stone-600 font-medium">
                          <span className="text-[#6B0D28] font-bold truncate">{report.staffName}</span>
                          <span className="text-stone-300">•</span>
                          <span className="shrink-0">{report.timeSpentMinutes} mins spent</span>
                          <span className="text-stone-300">•</span>
                          <span className="shrink-0">{new Date(report.submittedAt).toLocaleDateString()}</span>
                        </div>

                        {report.notes && (
                          <p className="text-[11px] text-stone-700 italic bg-stone-50 p-2 rounded-lg border border-stone-200 line-clamp-2">
                            "{report.notes}"
                          </p>
                        )}

                        {/* Assessment details */}
                        {report.assessment ? (
                          <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 space-y-1 text-[11px]">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3 h-3 ${
                                      s <= report.assessment!.rating
                                        ? 'fill-amber-500 text-amber-500'
                                        : 'text-stone-300'
                                    }`}
                                  />
                                ))}
                                <span className="font-extrabold text-amber-800 ml-1">
                                  {report.assessment.rating}/5 ({report.assessment.cleanlinessScore}%)
                                </span>
                              </div>
                              <span className="text-[10px] text-stone-500 font-bold">
                                Reviewed by {report.assessment.reviewedBy}
                              </span>
                            </div>
                            <p className="text-stone-800 italic line-clamp-2">
                              "{report.assessment.feedback}"
                            </p>
                          </div>
                        ) : (
                          <div className="pt-1">
                            <button
                              onClick={() => onOpenAssessmentModal(report)}
                              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-[#4C0519] font-black text-[11px] rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                            >
                              <Star className="w-3 h-3 fill-[#4C0519]" />
                              <span>Assess Submission</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: CAMPUS LOCATIONS MANAGEMENT */}
      {activeSubTab === 'locations' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-stone-900">Campus Locations &amp; Zones</h2>
              <p className="text-xs text-stone-500">Manage rooms, buildings, and sanitation zones available for cleaning schedules.</p>
            </div>
            <button
              onClick={() => setIsLocModalOpen(true)}
              className="px-4 py-2 bg-[#6B0D28] hover:bg-[#5B061E] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add New Location</span>
            </button>
          </div>

          {locations.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 text-xs text-stone-500 shadow-sm">
              No campus locations defined yet. Click "Add New Location" to start.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {locations.map(loc => (
                <div
                  key={loc.id}
                  className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-3 relative group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between">
                      <span className="inline-flex items-center space-x-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-stone-100 text-[#6B0D28] border border-stone-200">
                        <Building2 className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>{loc.building}</span>
                      </span>
                      {onDeleteLocation && (
                        <button
                          onClick={() => onDeleteLocation(loc.id)}
                          title="Delete Location"
                          className="text-stone-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-stone-900">{loc.name}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{loc.description || 'No additional description provided.'}</p>
                  </div>

                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-400">
                    <span>ID: {loc.id}</span>
                    <span>Added {new Date(loc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Location Modal */}
      {isLocModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#6B0D28]/10 text-[#6B0D28] flex items-center justify-center font-bold">
                  <MapPin className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">Add Campus Location</h3>
                  <p className="text-xs text-stone-500">Create a new room or zone for custodial assignment</p>
                </div>
              </div>
              <button
                onClick={() => setIsLocModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLocationSubmit} className="space-y-4">
              {locError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl">
                  {locError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Location / Room Name *</label>
                <input
                  type="text"
                  required
                  value={locName}
                  onChange={e => setLocName(e.target.value)}
                  placeholder="e.g. Science Wing Lab 105"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Building / Sector *</label>
                <input
                  type="text"
                  required
                  value={locBuilding}
                  onChange={e => setLocBuilding(e.target.value)}
                  placeholder="e.g. Science Building"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Description / Notes</label>
                <textarea
                  value={locDesc}
                  onChange={e => setLocDesc(e.target.value)}
                  placeholder="e.g. Chemistry lab with fume hoods and emergency wash station"
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsLocModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={locSubmitting}
                  className="px-5 py-2.5 bg-[#6B0D28] hover:bg-[#5B061E] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
                >
                  {locSubmitting ? <span>Saving...</span> : <span>Save Location</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Audit Photo Lightbox Modal */}
      {selectedAuditPhoto && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative max-w-4xl max-h-[90vh] bg-stone-900 rounded-2xl overflow-hidden p-2 border border-stone-700 shadow-2xl">
            <button
              onClick={() => setSelectedAuditPhoto(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedAuditPhoto}
              alt="Full Proof"
              className="max-h-[85vh] w-auto mx-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
