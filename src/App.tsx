import React, { useState, useEffect, useCallback } from 'react';
import { User, Chore, ProgressReport, LeaderboardEntry, CampusLocation, SupplyItem, SupplyRequest } from './types';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { StaffDashboard } from './components/StaffDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AssessmentsView } from './components/AssessmentsView';
import { StaffMonitorView } from './components/StaffMonitorView';
import { LeaderboardView } from './components/LeaderboardView';
import { HistoryView } from './components/HistoryView';
import { SuppliesView } from './components/SuppliesView';
import DatabaseAdmin from './components/DatabaseAdmin';
import { ProgressReportModal } from './components/ProgressReportModal';
import { AssessmentReviewModal } from './components/AssessmentReviewModal';
import { ChoreFormModal } from './components/ChoreFormModal';
import { CheckCircle2, Trash2, X } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('my_chores');

  const [chores, setChores] = useState<Chore[]>([]);
  const [reports, setReports] = useState<ProgressReport[]>([]);
  const [staffList, setStaffList] = useState<User[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const [supplyRequests, setSupplyRequests] = useState<SupplyRequest[]>([]);

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState<boolean>(false);
  const [isChoreFormOpen, setIsChoreFormOpen] = useState<boolean>(false);

  const [activeChoreForReport, setActiveChoreForReport] = useState<Chore | null>(null);
  const [activeReportForAssessment, setActiveReportForAssessment] = useState<ProgressReport | null>(null);
  const [choreToEdit, setChoreToEdit] = useState<Chore | null>(null);

  // Delete confirmation modal state
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{
    type: 'location' | 'chore';
    id: string;
    name: string;
  } | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch all core data
  const fetchData = useCallback(async () => {
    const parseSafe = async (res: Response) => {
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      return await res.json().catch(() => null);
    };

    try {
      const [choresRes, reportsRes, staffRes, leaderboardRes, locationsRes, suppliesRes, supplyRequestsRes] = await Promise.all([
        fetch('/api/chores'),
        fetch('/api/reports'),
        fetch('/api/staff'),
        fetch('/api/leaderboard'),
        fetch('/api/locations'),
        fetch('/api/supplies'),
        fetch('/api/supply-requests')
      ]);

      const [choresData, reportsData, staffData, leaderboardData, locationsData, suppliesData, supplyRequestsData] = await Promise.all([
        parseSafe(choresRes),
        parseSafe(reportsRes),
        parseSafe(staffRes),
        parseSafe(leaderboardRes),
        parseSafe(locationsRes),
        parseSafe(suppliesRes),
        parseSafe(supplyRequestsRes)
      ]);

      if (choresData) setChores(choresData.chores || []);
      if (reportsData) setReports(reportsData.reports || []);
      if (staffData) setStaffList(staffData.staff || []);
      if (leaderboardData) setLeaderboard(leaderboardData.leaderboard || []);
      if (locationsData) setLocations(locationsData.locations || []);
      if (suppliesData) setSupplies(suppliesData.supplies || []);
      if (supplyRequestsData) setSupplyRequests(supplyRequestsData.requests || []);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  }, []);

  const handleAddLocation = async (newLoc: { name: string; building: string; description: string }) => {
    try {
      const res = await fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLoc)
      });
      const data = await res.json();
      if (res.ok) {
        showToast('New campus location added successfully!');
        fetchData();
      } else {
        showToast(data.error || 'Failed to add location');
      }
    } catch (err) {
      console.error(err);
      showToast('Error adding location');
    }
  };

  const handleDeleteLocation = async (id: string) => {
    const loc = locations.find(l => l.id === id);
    setDeleteConfirmTarget({
      type: 'location',
      id,
      name: loc ? loc.name : 'this campus location'
    });
  };

  const handleDeleteChore = async (id: string) => {
    const chore = chores.find(c => c.id === id);
    setDeleteConfirmTarget({
      type: 'chore',
      id,
      name: chore ? chore.title : 'this chore schedule'
    });
  };

  const confirmExecuteDelete = async () => {
    if (!deleteConfirmTarget) return;
    const { type, id, name } = deleteConfirmTarget;
    setDeleteConfirmTarget(null);

    try {
      if (type === 'location') {
        const res = await fetch(`/api/locations/${id}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          showToast(`Campus location "${name}" removed.`);
          fetchData();
        } else {
          showToast(data.error || 'Failed to delete location');
        }
      } else if (type === 'chore') {
        const res = await fetch(`/api/chores/${id}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          showToast(`Chore "${name}" removed from schedule.`);
          fetchData();
        } else {
          showToast(data.error || 'Failed to delete chore');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('An error occurred while attempting to delete.');
    }
  };

  // Initial load
  useEffect(() => {
    fetchData();

    // Check stored user session
    const stored = localStorage.getItem('cleanmate_user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u && u.id) {
          setCurrentUser(u);
          setActiveTab(u.role === 'admin' ? 'admin' : 'my_chores');
        }
      } catch (e) {
        // invalid stored session, show landing page
      }
    }
  }, [fetchData]);

  // Keep current user updated with refreshed points/streak from staffList
  useEffect(() => {
    if (currentUser && currentUser.role === 'staff' && staffList.length > 0) {
      const found = staffList.find(s => s.id === currentUser.id);
      if (found && (found.points !== currentUser.points || found.streak !== currentUser.streak || found.tasksCompleted !== currentUser.tasksCompleted)) {
        setCurrentUser(prev => prev ? { ...prev, points: found.points, streak: found.streak, tasksCompleted: found.tasksCompleted } : null);
      }
    }
  }, [staffList, currentUser]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('cleanmate_user', JSON.stringify(user));
    if (user.role === 'admin') {
      setActiveTab('admin');
      showToast(`Signed in as Facilities Director (Admin)`);
    } else {
      setActiveTab('my_chores');
      showToast(`Welcome on duty, ${user.name}!`);
    }
    fetchData();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('cleanmate_user');
    setIsAuthModalOpen(false);
    showToast('Signed out successfully.');
  };

  // Open photo progress report modal for a chore
  const handleOpenReportModal = (chore: Chore) => {
    setActiveChoreForReport(chore);
    setIsReportModalOpen(true);
  };

  const handleReportSubmitted = () => {
    showToast('Progress report with photo submitted! Facilities director will inspect shortly.');
    fetchData();
  };

  // Open admin assessment review modal
  const handleOpenAssessmentModal = (report: ProgressReport) => {
    setActiveReportForAssessment(report);
    setIsAssessmentModalOpen(true);
  };

  const handleAssessmentCompleted = () => {
    showToast('Quality assessment saved & points awarded to custodial staff!');
    fetchData();
  };

  // Open chore schedule form modal
  const handleOpenChoreForm = (chore?: Chore | null) => {
    setChoreToEdit(chore || null);
    setIsChoreFormOpen(true);
  };

  const handleChoreSaved = () => {
    showToast(choreToEdit ? 'Campus routine updated successfully!' : 'New custodial routine scheduled!');
    fetchData();
  };

  const pendingAssessmentsCount = reports.filter(r => r.status === 'pending_review').length;
  const pendingSupplyRequestsCount = supplyRequests.filter(r => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      {/* Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        pendingAssessmentsCount={pendingAssessmentsCount}
        pendingSupplyRequestsCount={pendingSupplyRequestsCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {!currentUser ? (
          <LandingPage onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            {/* Dynamic Views Rendering */}
            {activeTab === 'my_chores' && currentUser.role === 'staff' && (
              <StaffDashboard
                currentUser={currentUser}
                chores={chores}
                reports={reports}
                onOpenReportModal={handleOpenReportModal}
                onViewAssessmentsTab={() => setActiveTab('assessments')}
                onNavigateToSupplies={() => setActiveTab('supplies')}
              />
            )}

            {activeTab === 'assessments' && currentUser.role === 'staff' && (
              <AssessmentsView
                currentUser={currentUser}
                reports={reports}
                chores={chores}
                onOpenReportModal={handleOpenReportModal}
              />
            )}

            {activeTab === 'supplies' && currentUser && (
              <SuppliesView
                currentUser={currentUser}
                supplies={supplies}
                supplyRequests={supplyRequests}
                onRefreshData={fetchData}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'admin' && currentUser.role === 'admin' && (
              <AdminDashboard
                currentUser={currentUser}
                chores={chores}
                reports={reports}
                staffList={staffList}
                locations={locations}
                onOpenChoreForm={handleOpenChoreForm}
                onOpenAssessmentModal={handleOpenAssessmentModal}
                onDeleteChore={handleDeleteChore}
                onNavigateToStaff={() => setActiveTab('staff_monitor')}
                onNavigateToSupplies={() => setActiveTab('supplies')}
                onAddLocation={handleAddLocation}
                onDeleteLocation={handleDeleteLocation}
              />
            )}

            {activeTab === 'staff_monitor' && (
              <StaffMonitorView
                staffList={staffList}
                reports={reports}
                chores={chores}
              />
            )}

            {activeTab === 'database_admin' && currentUser.role === 'admin' && (<DatabaseAdmin />)}
            {activeTab === 'leaderboard' && (
              <LeaderboardView leaderboard={leaderboard} />
            )}

            {activeTab === 'history' && (
              <HistoryView reports={reports} currentUser={currentUser} />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-stone-200 bg-white py-6 text-center text-xs text-stone-500">
        <p className="font-medium text-stone-600">EduClean • School Custodial &amp; Facilities Sanitation Management System</p>
      </footer>

      {/* Global Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#7A0C2E] text-white border border-amber-400 px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-3 text-xs font-semibold animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {currentUser && (
        <ProgressReportModal
          isOpen={isReportModalOpen}
          onClose={() => {
            setIsReportModalOpen(false);
            setActiveChoreForReport(null);
          }}
          chore={activeChoreForReport}
          currentUser={currentUser}
          onReportSubmitted={handleReportSubmitted}
        />
      )}

      {currentUser && (
        <AssessmentReviewModal
          isOpen={isAssessmentModalOpen}
          onClose={() => {
            setIsAssessmentModalOpen(false);
            setActiveReportForAssessment(null);
          }}
          report={activeReportForAssessment}
          currentUser={currentUser}
          onAssessmentCompleted={handleAssessmentCompleted}
        />
      )}

      {currentUser && currentUser.role === 'admin' && (
        <ChoreFormModal
          isOpen={isChoreFormOpen}
          onClose={() => {
            setIsChoreFormOpen(false);
            setChoreToEdit(null);
          }}
          choreToEdit={choreToEdit}
          staffList={staffList}
          currentAdmin={currentUser}
          onChoreSaved={handleChoreSaved}
          locations={locations}
        />
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-3 text-rose-600">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">
                    {deleteConfirmTarget.type === 'location' ? 'Delete Campus Location' : 'Delete Scheduled Routine'}
                  </h3>
                  <p className="text-xs text-stone-500">Confirm permanent deletion</p>
                </div>
              </div>
              <button
                onClick={() => setDeleteConfirmTarget(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed bg-stone-50 p-3.5 rounded-xl border border-stone-200">
              Are you sure you want to delete <strong className="text-stone-900">"{deleteConfirmTarget.name}"</strong>? This item will be permanently removed.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmExecuteDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-colors flex items-center space-x-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
