import React, { useState } from 'react';
import { ProgressReport, User } from '../types';
import { CustomSelect } from './CustomSelect';
import { History, Star, CheckCircle2, AlertTriangle, Clock, Search, Tag, X, Image as ImageIcon } from 'lucide-react';

interface HistoryViewProps {
  reports: ProgressReport[];
  currentUser: User;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ reports, currentUser }) => {
  const [roomFilter, setRoomFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const roomsList = Array.from(new Set(reports.map(r => r.room)));

  const filteredReports = reports.filter(r => {
    if (roomFilter !== 'all' && r.room.toLowerCase() !== roomFilter.toLowerCase()) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = r.choreTitle.toLowerCase().includes(q);
      const matchStaff = r.staffName.toLowerCase().includes(q);
      const matchFeedback = r.assessment?.feedback.toLowerCase().includes(q);
      if (!matchTitle && !matchStaff && !matchFeedback) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-[#6B0D28]" />
            <h1 className="text-xl font-extrabold text-stone-900">Campus Custodial &amp; Sanitation Audit Log</h1>
          </div>
          <p className="text-xs text-stone-600 mt-1 font-normal">
            Complete audit trail of all photo verification submissions, time logs, EPA compliance scores, and director inspection feedback.
          </p>
        </div>

        <span className="text-xs font-bold px-3.5 py-1.5 bg-amber-100 text-[#6B0D28] border border-amber-300 rounded-full self-start sm:self-auto shadow-sm">
          {filteredReports.length} Historical Records
        </span>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-2xl border border-stone-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by chore, staff, notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
          />
        </div>

        <div>
          <CustomSelect
            value={roomFilter}
            onChange={setRoomFilter}
            options={[
              { value: 'all', label: 'All Rooms / Zones' },
              ...roomsList.map(r => ({ value: r, label: r }))
            ]}
          />
        </div>

        <div>
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'approved', label: 'Approved & Awarded' },
              { value: 'needs_revision', label: 'Needs Revision' },
              { value: 'pending_review', label: 'Pending Review' }
            ]}
          />
        </div>
      </div>

      {/* Cards List */}
      {filteredReports.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 shadow-sm">
          <p className="text-xs text-stone-500">No historical records match your filter criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => {
            const isApproved = report.status === 'approved';
            const isRevision = report.status === 'needs_revision';

            return (
              <div
                key={report.id}
                className="bg-white border border-stone-200 hover:border-amber-400 rounded-2xl p-4 sm:p-5 shadow-sm transition-all flex flex-col md:flex-row gap-4"
              >
                {/* Photo Thumbnail */}
                <div
                  onClick={() => report.photoUrl && setSelectedPhoto(report.photoUrl)}
                  className={`relative w-full md:w-56 h-40 rounded-xl bg-stone-900 overflow-hidden border border-stone-300 group shrink-0 ${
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
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold space-x-1">
                        <ImageIcon className="w-4 h-4" />
                        <span>View Full Photo</span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs font-medium">
                      No Photo Provided
                    </div>
                  )}
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-[#4C0519] text-amber-300 border border-amber-400/50 backdrop-blur-sm">
                    {report.room}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-stone-900">{report.choreTitle}</h3>
                      <p className="text-xs text-stone-600">
                        Staff: <span className="text-[#6B0D28] font-bold">{report.staffName}</span> • Time:{' '}
                        <span className="text-stone-800 font-medium">{report.timeSpentMinutes} mins</span>
                      </p>
                    </div>

                    <div>
                      {isApproved ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Approved</span>
                        </span>
                      ) : isRevision ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-300 flex items-center space-x-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Revision Requested</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                          <span>Pending Review</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {report.notes && (
                    <p className="text-xs text-stone-700 bg-stone-50 p-2.5 rounded-lg border border-stone-200 italic">
                      "{report.notes}"
                    </p>
                  )}

                  {/* Admin Assessment Details */}
                  {report.assessment && (
                    <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= report.assessment!.rating
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-stone-300'
                              }`}
                            />
                          ))}
                          <span className="text-xs font-black text-amber-700 ml-1">
                            {report.assessment.rating}/5
                          </span>
                        </div>

                        <span className="text-[11px] text-[#6B0D28] font-bold">
                          Reviewed by {report.assessment.reviewedBy}
                        </span>
                      </div>

                      <p className="text-xs text-stone-800 italic">
                        "{report.assessment.feedback}"
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200/80 text-[10px] text-stone-600">
                        <span>Cleanliness Score: {report.assessment.cleanlinessScore}%</span>
                        {report.assessment.rubricTags && (
                          <div className="flex gap-1">
                            {report.assessment.rubricTags.map((t, idx) => (
                              <span key={idx} className="bg-white px-1.5 py-0.5 rounded border border-stone-300 text-stone-700">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        <span>{new Date(report.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] bg-stone-900 rounded-2xl overflow-hidden p-2 border border-stone-700">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedPhoto}
              alt="Full Preview"
              className="max-h-[85vh] w-auto mx-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
