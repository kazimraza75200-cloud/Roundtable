import { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import {
  REGISTRATION_STATUSES,
  ROUNDTABLE_FORM_URL,
  formatTimestamp,
  type Registration,
  type RegistrationStatus,
} from '../lib/models';

interface AdminPortalSectionProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  registrations: Registration[];
  loadingRegistrations: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onAddClass: () => void;
  onAddSyllabus: () => void;
  onAddMasala: () => void;
  onAddResult: () => void;
  onAddEntry: () => void;
  onAddAnnouncement: () => void;
  onEditProfile: () => void;
  onUpdateRegistrationStatus: (
    reg: Registration,
    status: RegistrationStatus
  ) => Promise<void>;
  onDeleteRegistration: (reg: Registration) => Promise<void>;
  onPromoteToLineup: (reg: Registration) => void;
}

export function AdminPortalSection({
  user,
  authReady,
  isAdmin,
  registrations,
  loadingRegistrations,
  onSignIn,
  onSignOut,
  onAddClass,
  onAddSyllabus,
  onAddMasala,
  onAddResult,
  onAddEntry,
  onAddAnnouncement,
  onEditProfile,
  onUpdateRegistrationStatus,
  onDeleteRegistration,
  onPromoteToLineup,
}: AdminPortalSectionProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RegistrationStatus>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const visibleRegistrations =
    statusFilter === 'All'
      ? registrations
      : registrations.filter((r) => r.status === statusFilter);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await onSignIn();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleStatusChange = async (reg: Registration, status: RegistrationStatus) => {
    setUpdatingId(reg.id);
    try {
      await onUpdateRegistrationStatus(reg, status);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (reg: Registration) => {
    setUpdatingId(reg.id);
    try {
      await onDeleteRegistration(reg);
      setConfirmDeleteId(null);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section id="organizer-portal" className="bg-[#0B2A1E] py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-2">
              Management &amp; Account
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
              Organizer Portal
            </h2>
            <p className="mt-2 text-sm text-[#B9C5BC] leading-relaxed">
              Authorized representatives of Fatimiyah Girls Scout (Open) Group (Regd.)
              can publish classes, Roundtable Qirat and Manqabat entries, notices, and
              review submitted registrations here.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {!authReady ? (
              <span className="text-xs text-[#B9C5BC]">Loading account...</span>
            ) : user ? (
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs text-[#B9C5BC]">{user.email}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium border border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#C6A664] hover:text-[#DEC386] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignIn}
                className="px-5 py-2.5 min-h-[40px] text-sm font-medium border border-[#C6A664] text-[#DEC386] hover:bg-[#C6A664] hover:text-[#061811] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in with Google'}
              </button>
            )}
          </div>
        </div>

        {authError && (
          <p className="mt-4 text-sm text-[#F4A59B]">{authError}</p>
        )}

        {user && isAdmin && (
          <div className="mt-8 space-y-10">
            {/* Quick publishing actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onAddClass}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Class
              </button>
              <button
                type="button"
                onClick={onAddSyllabus}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C6A664]/60 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Syllabus
              </button>
              <button
                type="button"
                onClick={onAddMasala}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C6A664]/60 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Masala
              </button>
              <button
                type="button"
                onClick={onAddResult}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C6A664]/60 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Result
              </button>
              <button
                type="button"
                onClick={onAddEntry}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C6A664]/60 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Roundtable Entry
              </button>
              <button
                type="button"
                onClick={onAddAnnouncement}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C6A664]/60 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Post Notice
              </button>
              <button
                type="button"
                onClick={onEditProfile}
                className="px-4 py-2.5 text-xs font-medium border border-[#F4F1EA]/20 text-[#D5DDD7] hover:border-[#C6A664] hover:text-[#F4F1EA] transition-colors cursor-pointer"
              >
                Edit Management Details
              </button>
            </div>

            {/* Private Registration Queue */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F4F1EA]/12">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                    Submitted Registrations
                  </h3>
                  <p className="text-xs text-[#B9C5BC] mt-1">
                    Visible only to verified administrators. Guardian contact details
                    are never shown on public pages.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['All', ...REGISTRATION_STATUSES] as ('All' | RegistrationStatus)[]).map(
                    (tab) => {
                      const active = statusFilter === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setStatusFilter(tab)}
                          className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C6A664] bg-[#C6A664] text-[#061811]'
                              : 'border-[#F4F1EA]/15 text-[#B9C5BC] hover:text-[#F4F1EA]'
                          }`}
                        >
                          {tab}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {loadingRegistrations ? (
                <p className="py-10 text-sm text-[#B9C5BC]">
                  Loading registrations...
                </p>
              ) : visibleRegistrations.length === 0 ? (
                <p className="py-10 text-sm text-[#B9C5BC]">
                  No registrations found for this view yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#C6A664]/20 text-xs text-[#B9C5BC]">
                        <th className="py-3 pr-4 font-medium">Participant</th>
                        <th className="py-3 px-4 font-medium">Discipline &amp; Piece</th>
                        <th className="py-3 px-4 font-medium">Guardian Contact</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 pl-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRegistrations.map((reg) => (
                        <tr
                          key={reg.id}
                          className="border-b border-[#F4F1EA]/10 align-top"
                        >
                          <td className="py-4 pr-4">
                            <p className="text-sm font-medium text-[#F4F1EA]">
                              {reg.participantName}
                            </p>
                            <p className="text-xs text-[#B9C5BC] mt-0.5">
                              {reg.ageGroup}
                              {reg.createdAt ? ` · ${formatTimestamp(reg.createdAt)}` : ''}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-sm text-[#DEC386]">{reg.discipline}</p>
                            <p className="text-sm text-[#F4F1EA] mt-0.5">
                              {reg.pieceTitle}
                            </p>
                            {reg.notes && (
                              <p className="text-xs text-[#B9C5BC] mt-1 max-w-xs">
                                {reg.notes}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4 text-xs text-[#D5DDD7] space-y-0.5">
                            <p className="font-medium text-[#F4F1EA]">
                              {reg.guardianName}
                            </p>
                            <p className="tabular-nums">{reg.contactPhone}</p>
                            <p className="break-all text-[#B9C5BC]">
                              {reg.contactEmail}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <select
                              aria-label={`Status for ${reg.participantName}`}
                              disabled={updatingId === reg.id}
                              value={reg.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  reg,
                                  e.target.value as RegistrationStatus
                                )
                              }
                              className="px-2.5 py-1.5 text-xs bg-[#082017] border border-[#C6A664]/35 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                            >
                              {REGISTRATION_STATUSES.map((s) => (
                                <option key={s} value={s} className="bg-[#0B2A1E]">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-4 pl-4 text-right whitespace-nowrap">
                            {confirmDeleteId === reg.id ? (
                              <span className="inline-flex items-center gap-3 text-xs">
                                <button
                                  type="button"
                                  disabled={updatingId === reg.id}
                                  onClick={() => handleDelete(reg)}
                                  className="text-[#F4A59B] hover:underline cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => onPromoteToLineup(reg)}
                                  className="text-xs text-[#DEC386] hover:text-[#F4F1EA] border-b border-[#C6A664]/50 pb-0.5 cursor-pointer"
                                >
                                  Publish
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(reg.id)}
                                  aria-label={`Delete registration for ${reg.participantName}`}
                                  className="p-1 text-[#B9C5BC] hover:text-[#F4A59B] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {user && !isAdmin && (
          <p className="mt-6 text-sm text-[#B9C5BC]">
            You are signed in as a participant account. To submit your Roundtable
            participation,{' '}
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA]"
            >
              open the official Roundtable Form
            </a>
            .
          </p>
        )}
      </div>
    </section>
  );
}
