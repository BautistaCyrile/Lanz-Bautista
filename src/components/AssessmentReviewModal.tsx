import React, { useState } from 'react';
import { ProgressReport, User } from '../types';
import { Star, Award, CheckCircle2, AlertTriangle, X, Shield, Clock, Tag, Maximize2, ZoomIn, Image as ImageIcon } from 'lucide-react';

interface AssessmentReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ProgressReport | null;
  currentUser: User;
  onAssessmentCompleted: (updatedReport: ProgressReport) => void;
}

const RUBRIC_PRESETS = [
  'Hospital-Grade EPA Sanitized',
  '100% Dispensers Restocked',
  'Touchpoints Disinfected',
  'Zero Slip Hazard / Sign Posted',
  'Streak-Free Glass & Mirrors',
  'Trash & Recycling Segregated',
  'Lab Safety & Eye-Wash Verified',
  'Whiteboards Cleared',
  'Needs Redo: Corners Missed',
  'Needs Redo: Restock Empty',
  'Needs Redo: Streaks on Fixtures'
];

export const AssessmentReviewModal: React.FC<AssessmentReviewModalProps> = ({
  isOpen,
  onClose,
  report,
  currentUser,
  onAssessmentCompleted
}) => {
  const [rating, setRating] = useState<number>(report?.assessment?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [cleanlinessScore, setCleanlinessScore] = useState<number>(
    report?.assessment?.cleanlinessScore || 95
  );
  const [feedback, setFeedback] = useState<string>(
    report?.assessment?.feedback || 'Outstanding sanitation standard! Zone passed facilities inspection and is ready for student use.'
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    report?.assessment?.rubricTags || ['Hospital-Grade EPA Sanitized', 'Touchpoints Disinfected']
  );
  const [bonusPoints, setBonusPoints] = useState<number>(
    report?.assessment?.bonusPoints || 15
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFit, setImageFit] = useState<'contain' | 'cover'>('contain');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (!isOpen || !report) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleStarClick = (num: number) => {
    setRating(num);
    setCleanlinessScore(Math.min(100, Math.max(20, num * 20)));
    if (num >= 4 && !feedback) {
      setFeedback('Excellent work! Zone meets school health and sanitation standards.');
    } else if (num <= 2 && !feedback) {
      setFeedback('Sanitation gaps detected. Please review custodial checklist and re-clean area.');
    }
  };

  const submitAssessment = async (status: 'approved' | 'needs_revision') => {
    if (!feedback.trim()) {
      setError('Please provide feedback for the staff member.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/reports/${report.id}/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          cleanlinessScore,
          feedback,
          rubricTags: selectedTags,
          bonusPoints: status === 'approved' ? bonusPoints : 0,
          status,
          reviewerName: currentUser.name
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit assessment');
      }

      onAssessmentCompleted(data.report);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error assessing report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-stone-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#4C0519] bg-[#6B0D28] text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-[#4C0519] flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Campus Sanitation Inspection &amp; Rating</h3>
              <p className="text-xs text-amber-200">
                Custodian: <span className="text-white font-bold">{report.staffName}</span> • Zone:{' '}
                <span className="text-amber-300 font-bold">{report.choreTitle}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-amber-200 hover:text-white hover:bg-black/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800">
              {error}
            </div>
          )}

          {/* Top Split: Photo Proof + Staff Submission Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Photo Proof */}
            <div className="space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Submitted Cleaning Photo Proof
                </span>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setImageFit(prev => prev === 'contain' ? 'cover' : 'contain')}
                    className="px-2 py-0.5 text-[10px] font-bold rounded bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-colors flex items-center space-x-1 cursor-pointer"
                    title="Toggle between Fit Whole Picture and Fill Box"
                  >
                    <Maximize2 className="w-3 h-3 text-stone-600" />
                    <span>{imageFit === 'contain' ? 'Fit Whole Picture' : 'Fill Box'}</span>
                  </button>
                  {report.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#4C0519] hover:bg-[#6B0D28] text-amber-300 border border-amber-400/40 transition-colors flex items-center space-x-1 cursor-pointer"
                      title="Open full screen lightbox"
                    >
                      <ZoomIn className="w-3 h-3" />
                      <span>Fullscreen</span>
                    </button>
                  )}
                </div>
              </div>

              <div
                onClick={() => report.photoUrl && setIsLightboxOpen(true)}
                className={`relative rounded-xl overflow-hidden border border-stone-300 bg-stone-950 aspect-video flex items-center justify-center group ${
                  report.photoUrl ? 'cursor-pointer hover:border-amber-400' : ''
                }`}
              >
                {report.photoUrl ? (
                  <>
                    <img
                      src={report.photoUrl}
                      alt="Proof"
                      className={`w-full h-full transition-all duration-200 ${
                        imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'
                      }`}
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold space-x-1.5 pointer-events-none">
                      <ZoomIn className="w-4 h-4 text-amber-300" />
                      <span>Click to view full uncropped photo</span>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-stone-400">No photo available</p>
                )}
                <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#4C0519] text-amber-300 border border-amber-400/40 backdrop-blur-sm">
                  {report.room}
                </span>
              </div>
            </div>

            {/* Submission metadata */}
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-2">
                  Custodian Notes &amp; Time
                </span>
                <p className="text-xs text-stone-700 italic bg-white p-3 rounded-lg border border-stone-200 mb-3">
                  "{report.notes || 'Cleaning completed per instructions.'}"
                </p>
                <div className="flex items-center space-x-3 text-xs text-stone-600">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>{report.timeSpentMinutes} mins spent</span>
                  </div>
                  <span>•</span>
                  <span>{new Date(report.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-stone-200 flex items-center justify-between text-xs">
                <span className="text-stone-500">Tasks checked:</span>
                <span className="font-bold text-emerald-700">
                  {report.completedChecklistIds?.length || 0} completed
                </span>
              </div>
            </div>
          </div>

          {/* Assessment Controls */}
          <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 space-y-5">
            {/* Rating Stars & Cleanliness Score */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                  Cleaning Quality Rating (1 - 5 Stars)
                </label>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
                  <div className="flex items-center space-x-0.5 sm:space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isFilled = (hoverRating !== null ? hoverRating : rating) >= star;
                      return (
                        <button
                          key={star}
                          id={`star-btn-${star}`}
                          type="button"
                          onClick={() => handleStarClick(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1 text-stone-300 hover:scale-110 transition-transform focus:outline-none"
                        >
                          <Star
                            className={`w-7 h-7 sm:w-8 sm:h-8 ${
                              isFilled
                                ? 'fill-amber-500 text-amber-500 filter drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                                : 'text-stone-300'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-sm font-black text-amber-700 whitespace-nowrap bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    {rating} / 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                    Cleanliness Score
                  </label>
                  <span className="text-xs font-bold text-[#6B0D28] bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                    {cleanlinessScore}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={cleanlinessScore}
                  onChange={(e) => setCleanlinessScore(parseInt(e.target.value))}
                  className="w-full accent-[#6B0D28] cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Rubric Tags */}
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2 flex items-start space-x-1.5">
                <Tag className="w-3.5 h-3.5 text-stone-500 mt-0.5 shrink-0" />
                <span>Evaluation Rubric &amp; Feedback Highlights</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {RUBRIC_PRESETS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition-all ${
                        isSelected
                          ? 'bg-amber-100 text-[#6B0D28] border-amber-400 shadow-sm'
                          : 'bg-white text-stone-600 border-stone-300 hover:text-stone-900'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback Textarea */}
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
                Director Feedback &amp; Protocol Notes
              </label>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Give constructive notes, praise great spots, or point out areas needing improvement..."
                className="w-full bg-white border border-stone-300 rounded-xl p-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28] resize-none"
              />
            </div>            {/* Bonus Points */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm">
              <div className="flex items-start sm:items-center space-x-2">
                <Award className="w-5 h-5 sm:w-4 sm:h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <p className="text-xs font-bold text-stone-900">Spotless Clean Bonus Points</p>
                  <p className="text-[10px] text-stone-500">Award extra gamified reward points for superior sanitation</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 self-start sm:self-auto ml-7 sm:ml-0">
                <button
                  type="button"
                  onClick={() => setBonusPoints(Math.max(0, bonusPoints - 5))}
                  className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold"
                >
                  -
                </button>
                <span className="text-xs font-black text-[#6B0D28] w-12 text-center">
                  +{bonusPoints} pts
                </span>
                <button
                  type="button"
                  onClick={() => setBonusPoints(bonusPoints + 5)}
                  className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            id="btn-request-revision"
            type="button"
            disabled={submitting}
            onClick={() => submitAssessment('needs_revision')}
            className="w-full sm:w-auto justify-center py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-bold rounded-xl transition-colors flex items-center space-x-1.5 disabled:opacity-50 min-h-[40px]"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Request Redo</span>
          </button>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full justify-center py-2 px-3 bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-xl transition-colors min-h-[40px]"
            >
              Cancel
            </button>
            <button
              id="btn-approve-assessment"
              type="submit"
              disabled={submitting}
              onClick={() => submitAssessment('approved')}
              className="w-full justify-center py-2 px-3.5 bg-amber-500 hover:bg-amber-400 text-[#4C0519] text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50 min-h-[40px]"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-[#4C0519]/30 border-t-[#4C0519] rounded-full animate-spin mx-auto" />
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4C0519]" />
                  <span>Approve &amp; Award</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Uncropped Image Lightbox Modal */}
      {isLightboxOpen && report.photoUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh] bg-stone-950 rounded-2xl overflow-hidden border border-stone-800 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="px-5 py-3 bg-[#3D0313] border-b border-amber-400/30 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2.5">
                <ImageIcon className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-bold text-white">
                  Full Photo Proof: <span className="text-amber-300">{report.room}</span> ({report.choreTitle})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1 text-amber-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Image Container */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/80">
              <img
                src={report.photoUrl}
                alt="Full Proof Uncropped"
                className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl border border-stone-800"
              />
            </div>

            {/* Lightbox Footer */}
            <div className="px-5 py-2.5 bg-stone-900 border-t border-stone-800 text-stone-300 text-xs flex items-center justify-between">
              <span className="text-[11px] text-stone-400">
                Submitted by <strong className="text-white">{report.staffName}</strong> on {new Date(report.submittedAt).toLocaleDateString()}
              </span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-[#4C0519] font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
