import React, { useState } from 'react';
import { Chore, User } from '../types';
import { Camera, Check, Clock, FileText, ClipboardCheck, Award, X, AlertCircle } from 'lucide-react';
import { CameraCaptureModal } from './CameraCaptureModal';

interface ProgressReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  chore: Chore | null;
  currentUser: User;
  onReportSubmitted: (report: any) => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  isOpen,
  onClose,
  chore,
  currentUser,
  onReportSubmitted
}) => {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [timeSpent, setTimeSpent] = useState<number>(chore?.estimatedMinutes || 20);
  const [completedChecklist, setCompletedChecklist] = useState<string[]>(
    chore?.checklist.filter(c => c.done).map(c => c.id) || []
  );
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !chore) return null;

  const toggleChecklist = (id: string) => {
    setCompletedChecklist(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrl) {
      setError('Please take or upload a photo of the completed cleaning area as proof.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          choreId: chore.id,
          staffId: currentUser.id,
          photoUrl,
          notes,
          completedChecklistIds: completedChecklist,
          timeSpentMinutes: timeSpent
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit report');
      }

      onReportSubmitted(data.report);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error submitting report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white border border-stone-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#4C0519] bg-[#6B0D28] text-white flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-[#4C0519] flex items-center justify-center font-bold">
                <ClipboardCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">Submit Cleaning Progress Report</h3>
                <p className="text-xs text-amber-200">
                  {chore.title} • <span className="text-white font-bold">{chore.room}</span>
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

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center space-x-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Photo Proof Capture Section */}
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                1. Cleaning Photo Proof <span className="text-rose-600">*</span>
              </label>

              {photoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-stone-300 bg-stone-950 group">
                  <img
                    src={photoUrl}
                    alt="Cleaning proof"
                    className="w-full h-52 object-contain p-1"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-[#4C0519] rounded-lg text-xs font-bold flex items-center space-x-1 shadow cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Retake Photo</span>
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-white/95 text-emerald-800 text-[11px] px-2.5 py-1 rounded-md font-bold flex items-center space-x-1 border border-emerald-300 shadow">
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Photo Attached (Full View)</span>
                  </div>
                </div>
              ) : (
                <button
                  id="btn-open-camera-modal"
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="w-full py-4 border-2 border-dashed border-amber-400 hover:border-amber-500 rounded-xl bg-amber-50/50 hover:bg-amber-50 transition-all flex flex-col items-center justify-center text-center p-3 group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-amber-100 text-[#6B0D28] group-hover:bg-[#6B0D28] group-hover:text-amber-300 transition-colors flex items-center justify-center mb-1.5 shadow-sm border border-amber-300">
                    <Camera className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-stone-900 group-hover:text-[#6B0D28]">
                    Take Photo with Camera
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Click to capture live photo proof or upload
                  </p>
                </button>
              )}
            </div>

            {/* Checklist items */}
            {chore.checklist && chore.checklist.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                  2. Cleaning Tasks Completed
                </label>
                <div className="space-y-1.5 bg-stone-50 p-3 rounded-xl border border-stone-200">
                  {chore.checklist.map((item) => {
                    const isChecked = completedChecklist.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-center space-x-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          isChecked ? 'bg-amber-100/60 text-stone-900 font-medium' : 'hover:bg-stone-100 text-stone-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleChecklist(item.id)}
                          className="w-4 h-4 text-[#6B0D28] rounded border-stone-300 focus:ring-[#6B0D28]"
                        />
                        <span className={`text-xs ${isChecked ? 'line-through text-stone-500' : ''}`}>
                          {item.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Time spent */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-stone-500" />
                  <span>Time Spent (mins)</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={timeSpent}
                  onChange={(e) => setTimeSpent(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>Chore Reward</span>
                </label>
                <div className="h-10 px-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center text-xs font-extrabold text-[#6B0D28]">
                  +{chore.pointsReward} Points on Approval
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5 text-stone-500" />
                <span>Notes / Sanitation Products Used</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Used disinfectant spray on desks, emptied trash bins, mopped floor..."
                className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28] resize-none"
              />
            </div>

            {/* Footer actions */}
            <div className="pt-3 border-t border-stone-200 flex items-center space-x-2.5">
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-3.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition-colors min-h-[36px]"
              >
                Cancel
              </button>

              <button
                id="btn-submit-report"
                type="submit"
                disabled={submitting}
                className="flex-1 py-2 px-3.5 bg-amber-500 hover:bg-amber-400 text-[#4C0519] text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50 min-h-[36px]"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-[#4C0519]/30 border-t-[#4C0519] rounded-full animate-spin" />
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Submit for Admin Review</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Embedded Camera Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onPhotoCaptured={(base64) => setPhotoUrl(base64)}
        choreTitle={chore.title}
        room={chore.room}
      />
    </>
  );
};
