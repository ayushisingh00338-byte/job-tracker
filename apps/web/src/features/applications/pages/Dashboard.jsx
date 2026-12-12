import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Plus, Sparkles } from 'lucide-react';
import api from '../../../shared/api/client.js';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { getStarterSampleApplications } from '../constants.js';
import Navbar from '../components/Navbar.jsx';
import StatsBar from '../components/StatsBar.jsx';
import DeadlineBanner from '../components/DeadlineBanner.jsx';
import KanbanBoard from '../components/KanbanBoard.jsx';
import ApplicationDrawer from '../components/ApplicationDrawer.jsx';
import NewApplicationModal from '../components/NewApplicationModal.jsx';
import AboutModal from '../../../shared/components/AboutModal.jsx';
import Footer from '../../../shared/components/Footer.jsx';

function computeLocalStats(apps) {
  const totalApplications = apps.length;
  let wishlistCount = 0;
  let activeInterviews = 0;
  let offersReceived = 0;
  let rejectedCount = 0;

  for (const app of apps) {
    if (app.status === 'Wishlist') wishlistCount += 1;
    else if (app.status === 'Interview') activeInterviews += 1;
    else if (app.status === 'Offer') offersReceived += 1;
    else if (app.status === 'Rejected') rejectedCount += 1;
  }

  const submitted = totalApplications - wishlistCount;
  const responded = activeInterviews + offersReceived + rejectedCount;
  const responseRate = submitted > 0 ? Math.round((responded / submitted) * 100) : 0;

  return { totalApplications, activeInterviews, offersReceived, responseRate };
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      priority: searchParams.get('priority') || '',
      workMode: searchParams.get('workMode') || '',
      dueSoon: searchParams.get('dueSoon') === 'true',
    }),
    [searchParams]
  );

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    activeInterviews: 0,
    offersReceived: 0,
    responseRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [seedingSamples, setSeedingSamples] = useState(false);

  const [selectedAppId, setSelectedAppId] = useState(null);
  const [newModalState, setNewModalState] = useState({ open: false, status: 'Applied' });
  const [aboutOpen, setAboutOpen] = useState(false);
  const [showRejected, setShowRejected] = useState(false);

  const fetchSeqRef = useRef(0);

  const hasActiveFilters = Boolean(
    filters.search || filters.priority || filters.workMode || filters.dueSoon
  );

  const fetchApplications = useCallback(async () => {
    const seq = ++fetchSeqRef.current;
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.priority) params.priority = filters.priority;
      if (filters.workMode) params.workMode = filters.workMode;
      if (filters.dueSoon) params.dueSoon = 'true';

      const { data } = await api.get('/applications', { params });
      if (seq !== fetchSeqRef.current) return;

      setApplications(data.applications || []);
      if (data.stats) {
        setStats(data.stats);
      } else {
        setStats(computeLocalStats(data.applications || []));
      }
    } catch (err) {
      if (seq !== fetchSeqRef.current) return;
      showToast(err.response?.data?.message || 'Failed to load job applications.', 'error');
    } finally {
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, filters.search ? 200 : 0);
    return () => clearTimeout(timer);
  }, [fetchApplications, filters.search]);

  function handleFilterChange(key, value) {
    const next = new URLSearchParams(searchParams);
    if (key === 'dueSoon') {
      if (value) next.set('dueSoon', 'true');
      else next.delete('dueSoon');
    } else if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  }

  function handleClearFilters() {
    setSearchParams({}, { replace: true });
  }

  /**
   * Optimistically move & reorder a Kanban card in React state, then sync via PATCH.
   * Cleanly rolls back to the prior state snapshot with a toast notification on failure.
   */
  async function handleMoveApplication({
    applicationId,
    sourceStatus,
    destStatus,
    destIndex,
  }) {
    const previousApps = applications;
    const previousStats = stats;

    const movingCard = applications.find((a) => a._id === applicationId);
    if (!movingCard) return;

    const remaining = applications.filter((a) => a._id !== applicationId);

    // Build sorted destination list and insert moved card at destIndex
    const destColumnCards = remaining
      .filter((a) => a.status === destStatus)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    const clampedIndex = Math.max(0, Math.min(destIndex, destColumnCards.length));
    const updatedMovedCard = { ...movingCard, status: destStatus };
    destColumnCards.splice(clampedIndex, 0, updatedMovedCard);

    const reindexedDest = destColumnCards.map((card, idx) => ({
      ...card,
      status: destStatus,
      position: idx,
    }));

    let nextApps = remaining.filter((a) => a.status !== destStatus);
    if (sourceStatus !== destStatus) {
      const sourceColumnCards = nextApps
        .filter((a) => a.status === sourceStatus)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((card, idx) => ({ ...card, position: idx }));
      nextApps = [
        ...nextApps.filter((a) => a.status !== sourceStatus),
        ...sourceColumnCards,
        ...reindexedDest,
      ];
    } else {
      nextApps = [...nextApps, ...reindexedDest];
    }

    // Apply optimistic state immediately
    setApplications(nextApps);
    if (!hasActiveFilters) {
      setStats(computeLocalStats(nextApps));
    }

    try {
      const { data } = await api.patch(`/applications/${applicationId}/status`, {
        status: destStatus,
        position: clampedIndex,
      });

      if (data.application) {
        setApplications((curr) =>
          curr.map((item) => (item._id === applicationId ? data.application : item))
        );
      }
      if (hasActiveFilters) {
        fetchApplications();
      }
    } catch (err) {
      // Roll back on API failure
      setApplications(previousApps);
      setStats(previousStats);
      showToast(
        err.response?.data?.message ||
          'Failed to sync card move with server. Changes were rolled back.',
        'error'
      );
    }
  }

  function handleCreated(newApp) {
    const nextApps = [...applications, newApp];
    setApplications(nextApps);
    if (!hasActiveFilters) {
      setStats(computeLocalStats(nextApps));
    } else {
      fetchApplications();
    }
  }

  function handleUpdated(updatedApp) {
    const nextApps = applications.map((a) => (a._id === updatedApp._id ? updatedApp : a));
    setApplications(nextApps);
    if (!hasActiveFilters) {
      setStats(computeLocalStats(nextApps));
    } else {
      fetchApplications();
    }
  }

  function handleDeleted(deletedId) {
    const nextApps = applications.filter((a) => a._id !== deletedId);
    setApplications(nextApps);
    if (!hasActiveFilters) {
      setStats(computeLocalStats(nextApps));
    } else {
      fetchApplications();
    }
  }

  async function handleLoadStarterSamples() {
    setSeedingSamples(true);
    try {
      const samples = getStarterSampleApplications();
      await Promise.all(samples.map((item) => api.post('/applications', item)));
      showToast('Populated 8 SWE & Cybersecurity sample applications!', 'success');
      await fetchApplications();
    } catch {
      showToast('Failed to load sample roles.', 'error');
    } finally {
      setSeedingSamples(false);
    }
  }

  const selectedApplication = useMemo(
    () => applications.find((a) => a._id === selectedAppId) || null,
    [applications, selectedAppId]
  );

  const rejectedCount = useMemo(
    () => applications.filter((a) => a.status === 'Rejected').length,
    [applications]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-slate-100">
      {/* Subtle top ambient glow */}
      <div className="fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-950/25 via-transparent to-transparent pointer-events-none" />

      <Navbar
        user={user}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        onOpenNewModal={() => setNewModalState({ open: true, status: 'Applied' })}
        onOpenAbout={() => setAboutOpen(true)}
        onLogout={logout}
        showRejected={showRejected}
        onToggleRejected={() => setShowRejected((prev) => !prev)}
        rejectedCount={rejectedCount}
      />

      <main className="relative z-10 flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        <DeadlineBanner
          applications={applications}
          onSelectApplication={(app) => setSelectedAppId(app._id)}
        />

        <StatsBar stats={stats} />

        {loading ? (
          <div className="glass-card rounded-2xl p-14 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
            <p className="text-sm">Loading your application pipeline...</p>
          </div>
        ) : applications.length === 0 && !hasActiveFilters ? (
          <div className="glass-card rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <h2 className="text-lg font-semibold text-slate-100">
              Your Kanban pipeline is empty
            </h2>
            <p className="text-sm text-slate-400 mt-1.5">
              Start tracking your Software Engineering, Full-Stack, or SOC Analyst applications,
              or populate realistic starter cards to explore the board right away.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setNewModalState({ open: true, status: 'Applied' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
              >
                <Plus className="w-4 h-4" />
                Add First Application
              </button>
              <button
                type="button"
                onClick={handleLoadStarterSamples}
                disabled={seedingSamples}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card hover:bg-white/[0.06] text-indigo-300 text-sm font-medium transition disabled:opacity-60"
              >
                {seedingSamples ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Load 8 SWE &amp; SOC Sample Roles
              </button>
            </div>
          </div>
        ) : (
          <KanbanBoard
            applications={applications}
            showRejected={showRejected}
            onMoveApplication={handleMoveApplication}
            onSelectApplication={(app) => setSelectedAppId(app._id)}
            onQuickAddInColumn={(status) => setNewModalState({ open: true, status })}
          />
        )}
      </main>

      <Footer onOpenAbout={() => setAboutOpen(true)} />

      <ApplicationDrawer
        application={selectedApplication}
        onClose={() => setSelectedAppId(null)}
        onUpdated={handleUpdated}
        onDeleted={handleDeleted}
      />

      <NewApplicationModal
        isOpen={newModalState.open}
        initialStatus={newModalState.status}
        onClose={() => setNewModalState((prev) => ({ ...prev, open: false }))}
        onCreated={handleCreated}
      />

      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
