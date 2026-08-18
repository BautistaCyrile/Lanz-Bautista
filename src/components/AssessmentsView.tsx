import React, { useState } from 'react';
import { ProgressReport, User, Chore } from '../types';
import { ClipboardCheck, Star, CheckCircle2, AlertTriangle, Clock, Camera, MessageSquare, Shield, Tag, ZoomIn, X, Image as ImageIcon } from 'lucide-react';

interface AssessmentsViewProps {
  currentUser: User;
  reports: ProgressReport[];
  chores: Chore[];
  onOpenReportModal: (chore: Chore) => void;
}

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  currentUser,
  reports,
  chores,
  onOpenReportModal
}) => {
  const [filter, setFilter] = useState<'all' | 'approved' | 'needs_revision' | 'pending_review'>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const myReports = reports.filter(r => r.staffId === currentUser.id);

  const filteredReports = myReports.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const getChoreObj = (choreId: string) => {
    return chores.find(c => c.id === choreId) || null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center space-x-2">
            <ClipboardCheck className="w-5 h-5 text-[#6B0D28]" />
            <h1 className="text-xl font-extrabold text-stone-900">Progress Assessments &amp; Admin Feedback</h1>
          </div>
          <p className="text-xs text-stone-600 mt-1 font-normal">
            Review quality ratings, detailed admin commentary, and cleanliness scores for all your submitted cleaning chores.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl border border-stone-200/80 text-xs shadow-inner no-scrollbar overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[36px] ${
              filter === 'all' ? 'bg-[#6B0D28] text-amber-300 shadow-md' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span className="truncate">All ({myReports.length})</span>
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[36px] ${
              filter === 'approved' ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span className="truncate">Approved ({myReports.filter(r => r.status === 'approved').length})</span>
          </button>
          <button
            onClick={() => setFilter('needs_revision')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[36px] ${
              filter === 'needs_revision' ? 'bg-amber-500 text-[#4C0519] shadow-md' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span className="truncate">Needs Redo ({myReports.filter(r => r.status === 'needs_revision').length})</span>
          </button>
          <button
            onClick={() => setFilter('pending_review')}
            className={`px-3 py-2 rounded-xl font-extrabold transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap cursor-pointer min-h-[36px] ${
              filter === 'pending_review' ? 'bg-[#6B0D28] text-amber-300 shadow-md' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span className="truncate">In Review ({myReports.filter(r => r.status === 'pending_review').length})</span>
          </button>
        </div>
      </div>

      {/* Reports Grid */}
      {filteredReports.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-3 border border-amber-200">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-900">No reports found in this category</h3>
          <p className="text-xs text-stone-500 mt-1">
            Complete assigned chores and submit photo proof to receive admin ratings and feedback.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredReports.map((report) => {
            const isApproved = report.status === 'approved';
            const isRevision = report.status === 'needs_revision';
            const choreObj = getChoreObj(report.choreId);

            return (
              <div
                key={report.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md flex flex-col justify-between transition-all"
              >
                <div>
                  {/* Top Bar: Room + Status */}
                  <div className="p-4 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B0D28] bg-amber-100 px-2 py-0.5 rounded border border-amber-300 whitespace-nowrap inline-block">
                        {report.room}
                      </span>
                      <h3 className="text-sm font-bold text-stone-900 mt-1">{report.choreTitle}</h3>
                    </div>

                    <div className="shrink-0">
                      {isApproved ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1 whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Approved</span>
                        </span>
                      ) : isRevision ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-300 flex items-center space-x-1 animate-pulse whitespace-nowrap">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span>Revision Needed</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 flex items-center space-x-1 whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>In Review</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body: Photo & Feedback Card */}
                  <div className="p-5 space-y-4">
                    {/* Photo Proof */}
                    <div
                      onClick={() => report.photoUrl && setSelectedPhoto(report.photoUrl)}
                      className={`relative rounded-xl overflow-hidden border border-stone-300 bg-stone-950 aspect-video flex items-center justify-center group ${
                        report.photoUrl ? 'cursor-pointer hover:border-amber-400' : ''
                      }`}
                    >
                      {report.photoUrl ? (
                        <>
                          <img
                            src={report.photoUrl}
                            alt="Cleaning Proof"
                            className="w-full h-full object-contain p-1"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold space-x-1.5">
                            <ZoomIn className="w-4 h-4 text-amber-300" />
                            <span>Click to view full photo</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-xs text-stone-400">No Photo</span>
                      )}
                      <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm text-[10px] text-white px-2.5 py-1 rounded border border-stone-700">
                        Submitted: {new Date(report.submittedAt).toLocaleDateString()} at{' '}
                        {new Date(report.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    {/* Staff submission notes */}
                    {report.notes && (
                      <div className="text-xs text-stone-700 bg-stone-50 p-3 rounded-xl border border-stone-200">
                        <span className="text-stone-500 font-bold uppercase text-[10px] block mb-1">
                          Your Submission Notes:
                        </span>
                        "{report.notes}"
                      </div>
                    )}

                    {/* Admin Assessment Section */}
                    {report.assessment ? (
                      <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 space-y-3">
                        {/* Reviewer Header & Stars */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1.5">
                            <Shield className="w-4 h-4 text-[#6B0D28]" />
                            <span className="text-xs font-bold text-stone-900">{report.assessment.reviewedBy}</span>
                          </div>

                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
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
                        </div>

                        {/* Cleanliness Score & Points */}
                        <div className="flex items-center space-x-3 text-xs">
                          <span className="px-2 py-0.5 rounded bg-white text-[#6B0D28] border border-amber-300 font-bold">
                            Cleanliness: {report.assessment.cleanlinessScore}%
                          </span>
                          {report.assessment.bonusPoints > 0 && (
                            <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 border border-amber-400 font-bold">
                              +{report.assessment.bonusPoints} Bonus Pts
                            </span>
                          )}
                        </div>

                        {/* Rubric highlights */}
                        {report.assessment.rubricTags && report.assessment.rubricTags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {report.assessment.rubricTags.map((tag, i) => (
                              <span
                                key={i}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-white text-stone-800 border border-stone-300 flex items-center space-x-1 font-medium"
                              >
                                <Tag className="w-2.5 h-2.5 text-amber-600" />
                                <span>{tag}</span>
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Feedback text */}
                        <div className="bg-white p-3 rounded-lg border border-amber-200 text-xs text-stone-800 leading-relaxed">
                          <p className="font-bold text-stone-500 text-[10px] uppercase mb-1">
                            Admin Feedback &amp; Suggestions:
                          </p>
                          "{report.assessment.feedback}"
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-center">
                        <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1.5 animate-spin" />
                        <p className="text-xs font-bold text-stone-800">Awaiting Admin Assessment</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          The facilities director will review your photo proof shortly and assign your quality score.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer action if needs revision */}
                {isRevision && choreObj && (
                  <div className="p-4 bg-rose-50 border-t border-rose-200 flex items-center justify-between">
                    <p className="text-xs text-rose-800 font-bold">Ready to redo this chore?</p>
                    <button
                      onClick={() => onOpenReportModal(choreObj)}
                      className="px-4 py-2 bg-[#6B0D28] hover:bg-[#800020] text-amber-300 text-xs font-bold rounded-xl shadow-md transition-colors flex items-center space-x-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Retake &amp; Resubmit Photo</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-stone-950 rounded-2xl overflow-hidden p-2 border border-stone-800 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2 flex items-center justify-between text-white border-b border-stone-800 mb-2">
              <span className="text-xs font-bold flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-amber-300" />
                <span>Submitted Cleaning Photo Proof</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="p-1 text-amber-200 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={selectedPhoto}
              alt="Full Preview"
              className="max-h-[80vh] w-auto mx-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
