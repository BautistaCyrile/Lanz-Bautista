import React, { useState } from 'react';
import { ProgressReport, Chore } from '../types';
import { Users, CheckCircle2, Star, Flame, Shield, Search, X } from 'lucide-react';

interface StaffMonitorViewProps {
  staffList: any[];
  reports: ProgressReport[];
  chores: Chore[];
}

export const StaffMonitorView: React.FC<StaffMonitorViewProps> = ({
  staffList,
  reports,
  chores
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStaff = staffList.filter(staff =>
    staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedStaff = staffList.find(s => s.id === selectedStaffId) || null;
  const staffReports = selectedStaff ? reports.filter(r => r.staffId === selectedStaff.id) : [];
  const staffChores = selectedStaff ? chores.filter(c => c.assignedTo === selectedStaff.id) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-[#6B0D28]" />
            <h1 className="text-xl font-extrabold text-stone-900">School Custodial &amp; Janitorial Crew</h1>
          </div>
          <p className="text-xs text-stone-600 mt-1 font-normal">
            Monitor all registered school custodial staff, assigned campus sectors, quality ratings, and sanitation performance in real time.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-white px-3.5 py-2 rounded-xl border border-stone-200 text-xs text-stone-700 shadow-sm font-medium">
          <Shield className="w-4 h-4 text-[#6B0D28]" />
          <span>{filteredStaff.length} of {staffList.length} Custodians</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search custodians by name or username..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 shadow-sm transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 rounded-full"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStaff.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white border border-stone-200 rounded-2xl">
            <Users className="w-8 h-8 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-stone-700">No custodians found matching "{searchQuery}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-2 text-xs text-[#6B0D28] font-bold hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          filteredStaff.map((staff) => {
            const userReports = reports.filter(r => r.staffId === staff.id);
            const approvedCount = userReports.filter(r => r.status === 'approved').length;
            const isSelected = selectedStaffId === staff.id;

            return (
              <div
                key={staff.id}
                onClick={() => setSelectedStaffId(isSelected ? null : staff.id)}
                className={`bg-white border rounded-2xl p-5 shadow-sm cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-400 ring-2 ring-amber-400/30 bg-amber-50/20'
                    : 'border-stone-200 hover:border-amber-300 hover:shadow-md'
                }`}
              >
                {/* Profile Header */}
                <div className="flex items-center space-x-3.5 mb-4">
                  <div className={`w-12 h-12 shrink-0 rounded-2xl ${staff.avatarColor || 'bg-[#6B0D28]'} text-white flex items-center justify-center text-lg font-bold shadow-md`}>
                    {staff.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-stone-900 truncate leading-tight">{staff.name}</h3>
                        <p className="text-xs text-stone-500 font-mono mt-0.5">@{staff.username}</p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-black text-amber-900 bg-amber-100 px-2 py-1 rounded-md border border-amber-300">
                        {staff.points} pts
                      </span>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics Row */}
                <div className="grid grid-cols-3 gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                  <div>
                    <div className="flex items-center justify-center text-emerald-700 text-xs mb-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                      <span className="font-bold text-stone-900">{approvedCount}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-medium">Completed</p>
                  </div>

                  <div className="border-x border-stone-200">
                    <div className="flex items-center justify-center text-amber-700 text-xs mb-0.5">
                      <Star className="w-3.5 h-3.5 mr-1 fill-amber-500 text-amber-500" />
                      <span className="font-bold text-stone-900">{staff.avgRating || 5.0}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-medium">Avg Rating</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-center text-amber-700 text-xs mb-0.5">
                      <Flame className="w-3.5 h-3.5 mr-1 text-amber-600" />
                      <span className="font-bold text-stone-900">{staff.streak} d</span>
                    </div>
                    <p className="text-[10px] text-stone-500 font-medium">Streak</p>
                  </div>
                </div>

                {/* Status footer */}
                <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500 font-medium">
                  <span>Member since {new Date(staff.createdAt).toLocaleDateString()}</span>
                  <span className="text-[#6B0D28] font-bold hover:underline">
                    {isSelected ? 'Hide Details' : 'View Submissions →'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Selected Staff Detailed Inspection Drawer */}
      {selectedStaff && (
        <div className="bg-white border-2 border-amber-400 rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-xl ${selectedStaff.avatarColor || 'bg-[#6B0D28]'} text-white flex items-center justify-center font-bold`}>
                {selectedStaff.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Detailed Activity Log for {selectedStaff.name}
                </h3>
                <p className="text-xs text-stone-600">
                  Total Submissions: {staffReports.length} • Assigned Active Chores: {staffChores.length}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedStaffId(null)}
              className="text-xs text-stone-500 hover:text-stone-800 font-bold px-2 py-1 bg-stone-100 rounded-lg"
            >
              Close Detailed View ✕
            </button>
          </div>

          {/* Submissions by this staff member */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider">
              Recent Cleaning Proof Submissions &amp; Ratings
            </h4>

            {staffReports.length === 0 ? (
              <p className="text-xs text-stone-500 italic p-4 bg-stone-50 rounded-xl border border-stone-200">
                No cleaning reports submitted yet by this staff member.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {staffReports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-2"
                  >
                    <img
                      src={report.photoUrl}
                      alt="Proof"
                      className="w-full h-32 object-contain p-1 rounded-lg bg-stone-950 border border-stone-300"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-900 truncate">{report.choreTitle}</span>
                      <span className="text-[10px] text-[#6B0D28] font-bold bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200">{report.room}</span>
                    </div>

                    {report.assessment ? (
                      <div className="bg-white p-2.5 rounded-lg border border-stone-200 text-[11px] text-stone-700">
                        <div className="flex items-center justify-between text-amber-700 font-bold mb-1">
                          <span>Rating: {report.assessment.rating} ★</span>
                          <span>Score: {report.assessment.cleanlinessScore}%</span>
                        </div>
                        <p className="italic line-clamp-2">"{report.assessment.feedback}"</p>
                      </div>
                    ) : (
                      <p className="text-[10px] text-amber-700 font-bold">Awaiting Review</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
