import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { X } from 'lucide-react';
import {
  CONSTRAINTS,
  EMAIL_REGEX,
  PHONE_REGEX,
  ROUNDTABLE_DISCIPLINES,
  formatTimestamp,
  type Registration,
  type RegistrationWindow,
  type RoundtableDiscipline,
} from '../lib/models';

export interface RegistrationFormValues {
  participantName: string;
  discipline: RoundtableDiscipline;
  ageGroup: string;
  pieceTitle: string;
  guardianName: string;
  contactPhone: string;
  contactEmail: string;
  notes: string;
}

interface RegistrationModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  presetDiscipline?: RoundtableDiscipline;
  registrationStatus: RegistrationWindow;
  myRegistrations: Registration[];
  onSignIn: () => Promise<void>;
  onSubmitRegistration: (values: RegistrationFormValues) => Promise<void>;
  onWithdrawRegistration: (reg: Registration) => Promise<void>;
}

const INITIAL_VALUES = (
  discipline: RoundtableDiscipline,
  email: string
): RegistrationFormValues => ({
  participantName: '',
  discipline,
  ageGroup: '',
  pieceTitle: '',
  guardianName: '',
  contactPhone: '',
  contactEmail: email,
  notes: '',
});

export function RegistrationModal({
  open,
  onClose,
  user,
  authReady,
  presetDiscipline,
  registrationStatus,
  myRegistrations,
  onSignIn,
  onSubmitRegistration,
  onWithdrawRegistration,
}: RegistrationModalProps) {
  const [values, setValues] = useState<RegistrationFormValues>(() =>
    INITIAL_VALUES(presetDiscipline ?? 'Qirat', user?.email ?? '')
  );
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues((prev) => ({
        ...prev,
        discipline: presetDiscipline ?? prev.discipline,
        contactEmail: prev.contactEmail || user?.email || '',
      }));
      setError('');
      setSuccess('');
    }
  }, [open, presetDiscipline, user?.email]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isClosed = registrationStatus === 'Closed';

  const handleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await onSignIn();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not complete Google sign-in.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isClosed) {
      setError('Registrations are currently closed by management.');
      return;
    }

    const participantName = values.participantName.trim();
    const ageGroup = values.ageGroup.trim();
    const pieceTitle = values.pieceTitle.trim();
    const guardianName = values.guardianName.trim();
    const contactPhone = values.contactPhone.trim();
    const contactEmail = values.contactEmail.trim();
    const notes = values.notes.trim();

    if (
      participantName.length < CONSTRAINTS.participantName.min ||
      participantName.length > CONSTRAINTS.participantName.max
    ) {
      setError('Participant name must be between 2 and 100 characters.');
      return;
    }
    if (
      ageGroup.length < CONSTRAINTS.ageGroup.min ||
      ageGroup.length > CONSTRAINTS.ageGroup.max
    ) {
      setError('Please enter the participant age group or scout section.');
      return;
    }
    if (
      pieceTitle.length < CONSTRAINTS.pieceTitle.min ||
      pieceTitle.length > CONSTRAINTS.pieceTitle.max
    ) {
      setError('Recitation piece title must be between 2 and 160 characters.');
      return;
    }
    if (
      guardianName.length < CONSTRAINTS.guardianName.min ||
      guardianName.length > CONSTRAINTS.guardianName.max
    ) {
      setError('Parent or guardian name must be between 2 and 100 characters.');
      return;
    }
    if (!PHONE_REGEX.test(contactPhone)) {
      setError('Please enter a valid contact phone number (7–24 digits).');
      return;
    }
    if (!EMAIL_REGEX.test(contactEmail) || contactEmail.length > 120) {
      setError('Please enter a valid contact email address.');
      return;
    }
    if (notes.length > CONSTRAINTS.notes.max) {
      setError('Notes must be 500 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitRegistration({
        participantName,
        discipline: values.discipline,
        ageGroup,
        pieceTitle,
        guardianName,
        contactPhone,
        contactEmail,
        notes,
      });
      setValues(INITIAL_VALUES(values.discipline, user?.email ?? ''));
      setSuccess(
        'Your registration has been recorded as Pending for review by management.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save registration. Please verify details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (reg: Registration) => {
    setWithdrawingId(reg.id);
    setError('');
    try {
      await onWithdrawRegistration(reg);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not withdraw registration.'
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061811]/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0B2A1E] border border-[#C6A664]/35 my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#0B2A1E] border-b border-[#C6A664]/20 px-6 sm:px-8 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-1">
              Roundtable Participation
            </p>
            <h2
              id="registration-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]"
            >
              Register for Qirat or Manqabat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration dialog"
            className="p-2 text-[#B9C5BC] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 sm:px-8 py-6 space-y-6">
          {!authReady ? (
            <p className="text-sm text-[#B9C5BC]">Checking account status...</p>
          ) : !user ? (
            <div className="py-6 space-y-4">
              <p className="text-sm sm:text-base text-[#D5DDD7] leading-relaxed">
                To keep participant and guardian contact details private, please sign in
                with Google before submitting a Roundtable Qirat or Manqabat
                registration. Only you and authorized management can view your entry.
              </p>
              {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleSignIn}
                  className="px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'Signing in...' : 'Sign in with Google'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {isClosed && (
                <div className="p-4 bg-[#082017] border border-[#C6A664]/30 text-sm text-[#DEC386]">
                  Registrations are currently closed by management. You can still view
                  any existing submissions below.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#3A1916]/60 border border-[#F4A59B]/40 text-sm text-[#FBD5D0]"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="p-3.5 bg-[#0F3526] border border-[#C6A664]/45 text-sm text-[#F4F1EA]"
                >
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="reg-participant"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      Participant Name *
                    </label>
                    <input
                      id="reg-participant"
                      type="text"
                      required
                      disabled={isClosed}
                      maxLength={CONSTRAINTS.participantName.max}
                      value={values.participantName}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, participantName: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-discipline"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      Roundtable Discipline *
                    </label>
                    <select
                      id="reg-discipline"
                      disabled={isClosed}
                      value={values.discipline}
                      onChange={(e) =>
                        setValues((v) => ({
                          ...v,
                          discipline: e.target.value as RoundtableDiscipline,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    >
                      {ROUNDTABLE_DISCIPLINES.map((d) => (
                        <option key={d} value={d} className="bg-[#0B2A1E]">
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-age"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      Age Group / Section *
                    </label>
                    <input
                      id="reg-age"
                      type="text"
                      required
                      disabled={isClosed}
                      maxLength={CONSTRAINTS.ageGroup.max}
                      value={values.ageGroup}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, ageGroup: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-piece"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      {values.discipline === 'Qirat'
                        ? 'Surah or Passage *'
                        : 'Manqabat Title *'}
                    </label>
                    <input
                      id="reg-piece"
                      type="text"
                      required
                      disabled={isClosed}
                      maxLength={CONSTRAINTS.pieceTitle.max}
                      value={values.pieceTitle}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, pieceTitle: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-guardian"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      Parent / Guardian Name *
                    </label>
                    <input
                      id="reg-guardian"
                      type="text"
                      required
                      disabled={isClosed}
                      maxLength={CONSTRAINTS.guardianName.max}
                      value={values.guardianName}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, guardianName: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="block text-xs text-[#B9C5BC] mb-1.5"
                    >
                      Contact Phone *
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      disabled={isClosed}
                      maxLength={24}
                      value={values.contactPhone}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, contactPhone: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs text-[#B9C5BC] mb-1.5"
                  >
                    Contact Email *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    disabled={isClosed}
                    maxLength={120}
                    value={values.contactEmail}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, contactEmail: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-notes"
                    className="block text-xs text-[#B9C5BC] mb-1.5"
                  >
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="reg-notes"
                    rows={3}
                    disabled={isClosed}
                    maxLength={CONSTRAINTS.notes.max}
                    value={values.notes}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, notes: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F4F1EA]/12">
                  <p className="text-xs text-[#B9C5BC]">
                    Signed in as {user.email}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || isClosed}
                      className="px-6 py-2.5 min-h-[42px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Registration'}
                    </button>
                  </div>
                </div>
              </form>

              {myRegistrations.length > 0 && (
                <div className="pt-6 border-t border-[#C6A664]/20 space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">
                    Your Submitted Registrations
                  </h3>
                  <div className="divide-y divide-[#F4F1EA]/10">
                    {myRegistrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="text-[#F4F1EA] font-medium">
                            {reg.participantName}
                          </p>
                          <p className="text-xs text-[#B9C5BC]">
                            {reg.discipline} · {reg.pieceTitle}
                            {reg.createdAt ? ` · ${formatTimestamp(reg.createdAt)}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-medium text-[#DEC386]">
                            {reg.status}
                          </span>
                          {reg.status === 'Pending' && (
                            <button
                              type="button"
                              disabled={withdrawingId === reg.id}
                              onClick={() => handleWithdraw(reg)}
                              className="text-xs text-[#F4A59B] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {withdrawingId === reg.id ? 'Withdrawing...' : 'Withdraw'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
