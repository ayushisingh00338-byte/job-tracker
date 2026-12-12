import React, { useState, useRef, useEffect } from 'react';
import {
  Archive,
  BriefcaseBusiness,
  ChevronDown,
  Clock,
  Info,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { PRIORITIES, WORK_MODES } from '../utils/constants.js';

export default function Navbar({
  user,
  filters,
  onFilterChange,
  onClearFilters,
  onOpenNewModal,
  onOpenAbout,
  onLogout,
  showRejected,
  onToggleRejected,
  rejectedCount,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const hasActiveFilters = Boolean(
    filters.search || filters.priority || filters.workMode || filters.dueSoon
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0F19]/85 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        {/* Top Row: Brand + Search + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <BriefcaseBusiness className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-slate-100 text-base">
                  TrackOps
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  SWE &amp; SecOps
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Job Application &amp; Interview Pipeline
              </p>
            </div>
          </div>

          {/* Search & Primary Actions */}
          <div className="flex items-center gap-2.5 flex-1 justify-end min-w-[260px]">
            <div className="relative flex-1 max-w-md hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => onFilterChange('search', e.target.value)}
                placeholder="Search company, role, or stack (e.g. SOC, React)..."
                className="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-[#111827]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 transition"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => onFilterChange('search', '')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-lg shadow-indigo-950/50 transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Application</span>
            </button>

            <button
              type="button"
              onClick={onOpenAbout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-card hover:bg-white/[0.06] text-slate-300 text-sm transition"
              title="About Developer"
            >
              <Info className="w-4 h-4 text-indigo-400" />
              <span className="hidden lg:inline">About</span>
            </button>

            {/* User Profile Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl glass-card hover:bg-white/[0.06] transition"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500/30 to-cyan-500/30 border border-white/10 flex items-center justify-center text-xs font-semibold text-indigo-200">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-sm text-slate-200 max-w-[120px] truncate">
                  {user?.name || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl glass-panel shadow-glass p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-white/[0.08]">
                    <p className="text-sm font-medium text-slate-100 truncate">{user?.name}</p>
                    <p className="text-xs font-mono text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <div className="pt-1.5 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAbout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition text-left"
                    >
                      <UserIcon className="w-4 h-4 text-indigo-400" />
                      <span>Developer &amp; App Info</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 transition text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Second Row: Mobile search + Filter bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] md:hidden">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              placeholder="Search company, role, tags..."
              className="w-full pl-9 pr-8 py-1.5 text-sm rounded-xl bg-[#111827]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          <select
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            aria-label="Filter by priority"
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-[#111827]/90 border border-white/[0.08] text-slate-200 focus:outline-none focus:border-indigo-500/60"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>

          <select
            value={filters.workMode}
            onChange={(e) => onFilterChange('workMode', e.target.value)}
            aria-label="Filter by work mode"
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm bg-[#111827]/90 border border-white/[0.08] text-slate-200 focus:outline-none focus:border-indigo-500/60"
          >
            <option value="">All Work Modes</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onFilterChange('dueSoon', !filters.dueSoon)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm border transition ${
              filters.dueSoon
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-[#111827]/70 border-white/[0.08] text-slate-300 hover:bg-white/[0.06]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Due Soon (7d)</span>
          </button>

          <button
            type="button"
            onClick={onToggleRejected}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm border transition ml-auto ${
              showRejected
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-[#111827]/70 border-white/[0.08] text-slate-300 hover:bg-white/[0.06]'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>
              {showRejected ? 'Hide Rejected' : 'Rejected Archive'} ({rejectedCount})
            </span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
