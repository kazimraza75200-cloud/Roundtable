import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORIES,
  CLASS_DISCIPLINES,
  CONSTRAINTS,
  EMAIL_REGEX,
  HTTPS_URL_REGEX,
  PHONE_REGEX,
  ROUNDTABLE_DISCIPLINES,
  ROUNDTABLE_OUTCOMES,
  type Announcement,
  type AnnouncementCategory,
  type ClassDiscipline,
  type ClassSession,
  type MasalaRecord,
  type OrganizationProfile,
  type RegistrationWindow,
  type ResultRecord,
  type RoundtableDiscipline,
  type RoundtableEntry,
  type RoundtableOutcome,
  type SyllabusItem,
} from '../lib/models';
import { TAUZEEH_CHAPTER_NAMES, TAUZEEH_SOURCE_LABEL } from '../lib/tauzeehData';

interface ModalShellProps {
  open: boolean;
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalShell({ open, title, eyebrow, onClose, children }: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061811]/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#0B2A1E] border border-[#C6A664]/35 my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#0B2A1E] border-b border-[#C6A664]/20 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-0.5">{eyebrow}</p>
            <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Class Session Editor Modal
// ---------------------------------------------------------------------------
export interface ClassFormValues {
  title: string;
  discipline: ClassDiscipline;
  instructor: string;
  dayOfWeek: string;
  timeSlot: string;
  venue: string;
  ageGroup: string;
  notes: string;
}

interface ClassEditorModalProps {
  open: boolean;
  editing: ClassSession | null;
  onClose: () => void;
  onSave: (values: ClassFormValues, existingId?: string) => Promise<void>;
}

export function ClassEditorModal({
  open,
  editing,
  onClose,
  onSave,
}: ClassEditorModalProps) {
  const [values, setValues] = useState<ClassFormValues>({
    title: '',
    discipline: 'Diniyat',
    instructor: '',
    dayOfWeek: '',
    timeSlot: '',
    venue: '',
    ageGroup: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        title: editing?.title ?? '',
        discipline: editing?.discipline ?? 'Diniyat',
        instructor: editing?.instructor ?? '',
        dayOfWeek: editing?.dayOfWeek ?? '',
        timeSlot: editing?.timeSlot ?? '',
        venue: editing?.venue ?? '',
        ageGroup: editing?.ageGroup ?? '',
        notes: editing?.notes ?? '',
      });
      setError('');
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed: ClassFormValues = {
      title: values.title.trim(),
      discipline: values.discipline,
      instructor: values.instructor.trim(),
      dayOfWeek: values.dayOfWeek.trim(),
      timeSlot: values.timeSlot.trim(),
      venue: values.venue.trim(),
      ageGroup: values.ageGroup.trim(),
      notes: values.notes.trim(),
    };

    if (trimmed.title.length < CONSTRAINTS.classTitle.min) {
      setError('Please enter a class title (at least 2 characters).');
      return;
    }
    if (trimmed.instructor.length < CONSTRAINTS.instructor.min) {
      setError('Please enter the facilitator name.');
      return;
    }
    if (trimmed.dayOfWeek.length < CONSTRAINTS.dayOfWeek.min) {
      setError('Please specify the day(s) of the week.');
      return;
    }
    if (trimmed.timeSlot.length < CONSTRAINTS.timeSlot.min) {
      setError('Please specify the class time.');
      return;
    }
    if (trimmed.venue.length < CONSTRAINTS.venue.min) {
      setError('Please specify the classroom or venue.');
      return;
    }
    if (trimmed.ageGroup.length < CONSTRAINTS.ageGroup.min) {
      setError('Please specify the age group or section.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save class.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Diniyat Timetable"
      title={editing ? 'Edit Class Session' : 'Add Class Session'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">Class Title *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.classTitle.max}
              value={values.title}
              onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Discipline *</label>
            <select
              value={values.discipline}
              onChange={(e) =>
                setValues((v) => ({ ...v, discipline: e.target.value as ClassDiscipline }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {CLASS_DISCIPLINES.map((d) => (
                <option key={d} value={d} className="bg-[#0B2A1E]">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Age Group *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.ageGroup.max}
              value={values.ageGroup}
              onChange={(e) => setValues((v) => ({ ...v, ageGroup: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Day(s) *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.dayOfWeek.max}
              value={values.dayOfWeek}
              onChange={(e) => setValues((v) => ({ ...v, dayOfWeek: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Time Slot *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.timeSlot.max}
              value={values.timeSlot}
              onChange={(e) => setValues((v) => ({ ...v, timeSlot: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Facilitator *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.instructor.max}
              value={values.instructor}
              onChange={(e) => setValues((v) => ({ ...v, instructor: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Venue *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.venue.max}
              value={values.venue}
              onChange={(e) => setValues((v) => ({ ...v, venue: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">Notes (Optional)</label>
          <textarea
            rows={3}
            maxLength={CONSTRAINTS.notes.max}
            value={values.notes}
            onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Class'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 2. Roundtable Lineup Entry Editor Modal
// ---------------------------------------------------------------------------
export interface LineupFormValues {
  participantLabel: string;
  discipline: RoundtableDiscipline;
  pieceTitle: string;
  sessionLabel: string;
  orderNumber: number;
  outcome: RoundtableOutcome;
  notes: string;
}

interface LineupEditorModalProps {
  open: boolean;
  editing: RoundtableEntry | null;
  preset?: Partial<LineupFormValues> | null;
  nextOrderNumber: number;
  onClose: () => void;
  onSave: (values: LineupFormValues, existingId?: string) => Promise<void>;
}

export function LineupEditorModal({
  open,
  editing,
  preset,
  nextOrderNumber,
  onClose,
  onSave,
}: LineupEditorModalProps) {
  const [values, setValues] = useState<LineupFormValues>({
    participantLabel: '',
    discipline: 'Qirat',
    pieceTitle: '',
    sessionLabel: '',
    orderNumber: nextOrderNumber,
    outcome: 'Scheduled',
    notes: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        participantLabel: editing?.participantLabel ?? preset?.participantLabel ?? '',
        discipline: editing?.discipline ?? preset?.discipline ?? 'Qirat',
        pieceTitle: editing?.pieceTitle ?? preset?.pieceTitle ?? '',
        sessionLabel: editing?.sessionLabel ?? preset?.sessionLabel ?? '',
        orderNumber: editing?.orderNumber ?? preset?.orderNumber ?? nextOrderNumber,
        outcome: editing?.outcome ?? preset?.outcome ?? 'Scheduled',
        notes: editing?.notes ?? preset?.notes ?? '',
      });
      setError('');
    }
  }, [open, editing, preset, nextOrderNumber]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const orderNum = Number(values.orderNumber);
    if (!Number.isFinite(orderNum) || orderNum < 1 || orderNum > 999) {
      setError('Order number must be between 1 and 999.');
      return;
    }
    const trimmed: LineupFormValues = {
      participantLabel: values.participantLabel.trim(),
      discipline: values.discipline,
      pieceTitle: values.pieceTitle.trim(),
      sessionLabel: values.sessionLabel.trim(),
      orderNumber: Math.round(orderNum),
      outcome: values.outcome,
      notes: values.notes.trim(),
    };

    if (trimmed.participantLabel.length < CONSTRAINTS.participantLabel.min) {
      setError('Please enter an approved public display name.');
      return;
    }
    if (trimmed.pieceTitle.length < CONSTRAINTS.pieceTitle.min) {
      setError('Please enter the Surah/passage or Manqabat title.');
      return;
    }
    if (trimmed.sessionLabel.length < CONSTRAINTS.sessionLabel.min) {
      setError('Please enter the session title or date.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save lineup entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Public Roundtable Lineup"
      title={editing ? 'Edit Roundtable Entry' : 'Publish Roundtable Entry'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-[#B9C5BC]">
          This entry is publicly visible. Do not include phone numbers, emails, or
          private family details.
        </p>
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Approved Display Name *
            </label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.participantLabel.max}
              value={values.participantLabel}
              onChange={(e) =>
                setValues((v) => ({ ...v, participantLabel: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Discipline *</label>
            <select
              value={values.discipline}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  discipline: e.target.value as RoundtableDiscipline,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {ROUNDTABLE_DISCIPLINES.map((d) => (
                <option key={d} value={d} className="bg-[#0B2A1E]">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Order Number *</label>
            <input
              type="number"
              required
              min={1}
              max={999}
              value={values.orderNumber}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  orderNumber: Number(e.target.value) || 1,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Recitation Piece Title *
            </label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.pieceTitle.max}
              value={values.pieceTitle}
              onChange={(e) => setValues((v) => ({ ...v, pieceTitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Session Label *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.sessionLabel.max}
              value={values.sessionLabel}
              onChange={(e) =>
                setValues((v) => ({ ...v, sessionLabel: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Standing *</label>
            <select
              value={values.outcome}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  outcome: e.target.value as RoundtableOutcome,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {ROUNDTABLE_OUTCOMES.map((o) => (
                <option key={o} value={o} className="bg-[#0B2A1E]">
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Public Remarks (Optional)
          </label>
          <textarea
            rows={2}
            maxLength={CONSTRAINTS.roundtableNotes.max}
            value={values.notes}
            onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Save Entry'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 3. Announcement Editor Modal
// ---------------------------------------------------------------------------
export interface AnnouncementFormValues {
  title: string;
  category: AnnouncementCategory;
  body: string;
  eventDate: string;
}

interface AnnouncementEditorModalProps {
  open: boolean;
  editing: Announcement | null;
  onClose: () => void;
  onSave: (values: AnnouncementFormValues, existingId?: string) => Promise<void>;
}

export function AnnouncementEditorModal({
  open,
  editing,
  onClose,
  onSave,
}: AnnouncementEditorModalProps) {
  const [values, setValues] = useState<AnnouncementFormValues>({
    title: '',
    category: 'Notice',
    body: '',
    eventDate: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        title: editing?.title ?? '',
        category: editing?.category ?? 'Notice',
        body: editing?.body ?? '',
        eventDate: editing?.eventDate ?? '',
      });
      setError('');
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed: AnnouncementFormValues = {
      title: values.title.trim(),
      category: values.category,
      body: values.body.trim(),
      eventDate: values.eventDate.trim(),
    };
    if (trimmed.title.length < CONSTRAINTS.announcementTitle.min) {
      setError('Please enter a notice title.');
      return;
    }
    if (trimmed.body.length < CONSTRAINTS.announcementBody.min) {
      setError('Notice text must be at least 5 characters.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save notice.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Official Circular"
      title={editing ? 'Edit Announcement' : 'Post Announcement'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">Headline *</label>
          <input
            type="text"
            required
            maxLength={CONSTRAINTS.announcementTitle.max}
            value={values.title}
            onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Category *</label>
            <select
              value={values.category}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  category: e.target.value as AnnouncementCategory,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {ANNOUNCEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#0B2A1E]">
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Event / Effective Date (Optional)
            </label>
            <input
              type="text"
              maxLength={CONSTRAINTS.eventDate.max}
              value={values.eventDate}
              onChange={(e) => setValues((v) => ({ ...v, eventDate: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">Notice Body *</label>
          <textarea
            rows={5}
            required
            maxLength={CONSTRAINTS.announcementBody.max}
            value={values.body}
            onChange={(e) => setValues((v) => ({ ...v, body: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Save Notice'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 4. Organization Profile Editor Modal
// ---------------------------------------------------------------------------
export interface ProfileFormValues {
  venueAddress: string;
  contactPhone: string;
  contactEmail: string;
  officeHours: string;
  registrationStatus: RegistrationWindow;
  missionStatement: string;
}

interface ProfileEditorModalProps {
  open: boolean;
  profile: OrganizationProfile | null;
  onClose: () => void;
  onSave: (values: ProfileFormValues) => Promise<void>;
}

export function ProfileEditorModal({
  open,
  profile,
  onClose,
  onSave,
}: ProfileEditorModalProps) {
  const [values, setValues] = useState<ProfileFormValues>({
    venueAddress: '',
    contactPhone: '',
    contactEmail: '',
    officeHours: '',
    registrationStatus: 'Open',
    missionStatement: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        venueAddress: profile?.venueAddress ?? '',
        contactPhone: profile?.contactPhone ?? '',
        contactEmail: profile?.contactEmail ?? '',
        officeHours: profile?.officeHours ?? '',
        registrationStatus: profile?.registrationStatus ?? 'Open',
        missionStatement: profile?.missionStatement ?? '',
      });
      setError('');
    }
  }, [open, profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed: ProfileFormValues = {
      venueAddress: values.venueAddress.trim(),
      contactPhone: values.contactPhone.trim(),
      contactEmail: values.contactEmail.trim(),
      officeHours: values.officeHours.trim(),
      registrationStatus: values.registrationStatus,
      missionStatement: values.missionStatement.trim(),
    };
    if (trimmed.contactPhone && !PHONE_REGEX.test(trimmed.contactPhone)) {
      setError('Leave telephone blank or enter a valid number (7–24 characters).');
      return;
    }
    if (
      trimmed.contactEmail &&
      (!EMAIL_REGEX.test(trimmed.contactEmail) || trimmed.contactEmail.length > 120)
    ) {
      setError('Leave email blank or enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Fatimiyah Girls Scout (Open) Group (Regd.)"
      title="Edit Management Details"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Registration Window
          </label>
          <select
            value={values.registrationStatus}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                registrationStatus: e.target.value as RegistrationWindow,
              }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          >
            <option value="Open" className="bg-[#0B2A1E]">
              Open
            </option>
            <option value="Closed" className="bg-[#0B2A1E]">
              Closed
            </option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Venue Address (Optional)
          </label>
          <input
            type="text"
            maxLength={CONSTRAINTS.venueAddress.max}
            value={values.venueAddress}
            onChange={(e) => setValues((v) => ({ ...v, venueAddress: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Official Telephone (Optional)
            </label>
            <input
              type="tel"
              maxLength={24}
              value={values.contactPhone}
              onChange={(e) =>
                setValues((v) => ({ ...v, contactPhone: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Official Email (Optional)
            </label>
            <input
              type="email"
              maxLength={120}
              value={values.contactEmail}
              onChange={(e) =>
                setValues((v) => ({ ...v, contactEmail: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Office / Class Hours (Optional)
          </label>
          <input
            type="text"
            maxLength={CONSTRAINTS.officeHours.max}
            value={values.officeHours}
            onChange={(e) => setValues((v) => ({ ...v, officeHours: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Management Note (Optional)
          </label>
          <textarea
            rows={4}
            maxLength={CONSTRAINTS.missionStatement.max}
            value={values.missionStatement}
            onChange={(e) =>
              setValues((v) => ({ ...v, missionStatement: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Details'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 5. Syllabus Item Editor Modal
// ---------------------------------------------------------------------------
export interface SyllabusFormValues {
  title: string;
  discipline: ClassDiscipline;
  level: string;
  summary: string;
  resourceUrl: string;
  orderNumber: number;
}

interface SyllabusEditorModalProps {
  open: boolean;
  editing: SyllabusItem | null;
  nextOrderNumber: number;
  onClose: () => void;
  onSave: (values: SyllabusFormValues, existingId?: string) => Promise<void>;
}

export function SyllabusEditorModal({
  open,
  editing,
  nextOrderNumber,
  onClose,
  onSave,
}: SyllabusEditorModalProps) {
  const [values, setValues] = useState<SyllabusFormValues>({
    title: '',
    discipline: 'Diniyat',
    level: '',
    summary: '',
    resourceUrl: '',
    orderNumber: nextOrderNumber,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        title: editing?.title ?? '',
        discipline: editing?.discipline ?? 'Diniyat',
        level: editing?.level ?? '',
        summary: editing?.summary ?? '',
        resourceUrl: editing?.resourceUrl ?? '',
        orderNumber: editing?.orderNumber ?? nextOrderNumber,
      });
      setError('');
    }
  }, [open, editing, nextOrderNumber]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const orderNum = Number(values.orderNumber);
    if (!Number.isFinite(orderNum) || orderNum < 1 || orderNum > 999) {
      setError('Order number must be between 1 and 999.');
      return;
    }

    const trimmed: SyllabusFormValues = {
      title: values.title.trim(),
      discipline: values.discipline,
      level: values.level.trim(),
      summary: values.summary.trim(),
      resourceUrl: values.resourceUrl.trim(),
      orderNumber: Math.round(orderNum),
    };

    if (trimmed.title.length < CONSTRAINTS.syllabusTitle.min) {
      setError('Please enter a syllabus title (at least 2 characters).');
      return;
    }
    if (trimmed.level.length < CONSTRAINTS.syllabusLevel.min) {
      setError('Please specify the group, grade, or level.');
      return;
    }
    if (trimmed.summary.length < CONSTRAINTS.syllabusSummary.min) {
      setError('Syllabus summary must be at least 5 characters.');
      return;
    }
    if (
      trimmed.resourceUrl &&
      (!HTTPS_URL_REGEX.test(trimmed.resourceUrl) ||
        trimmed.resourceUrl.length > CONSTRAINTS.syllabusResourceUrl.max)
    ) {
      setError('Leave resource link blank or enter a valid https:// URL.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save syllabus item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Curriculum & Study Guide"
      title={editing ? 'Edit Syllabus Item' : 'Add Syllabus Item'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">Module Title *</label>
          <input
            type="text"
            required
            maxLength={CONSTRAINTS.syllabusTitle.max}
            value={values.title}
            onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Discipline *</label>
            <select
              value={values.discipline}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  discipline: e.target.value as ClassDiscipline,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {CLASS_DISCIPLINES.map((d) => (
                <option key={d} value={d} className="bg-[#0B2A1E]">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Level / Group *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.syllabusLevel.max}
              value={values.level}
              onChange={(e) => setValues((v) => ({ ...v, level: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Order *</label>
            <input
              type="number"
              required
              min={1}
              max={999}
              value={values.orderNumber}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  orderNumber: Number(e.target.value) || 1,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Topics &amp; Guidelines *
          </label>
          <textarea
            rows={5}
            required
            maxLength={CONSTRAINTS.syllabusSummary.max}
            value={values.summary}
            onChange={(e) => setValues((v) => ({ ...v, summary: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Document Link — https:// (Optional)
          </label>
          <input
            type="url"
            maxLength={CONSTRAINTS.syllabusResourceUrl.max}
            value={values.resourceUrl}
            onChange={(e) => setValues((v) => ({ ...v, resourceUrl: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Syllabus'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 6. Result Record Editor Modal
// ---------------------------------------------------------------------------
export interface ResultFormValues {
  participantLabel: string;
  discipline: RoundtableDiscipline;
  position: string;
  rankOrder: number;
  sessionLabel: string;
  pieceTitle: string;
  remarks: string;
}

interface ResultEditorModalProps {
  open: boolean;
  editing: ResultRecord | null;
  nextRankOrder: number;
  onClose: () => void;
  onSave: (values: ResultFormValues, existingId?: string) => Promise<void>;
}

export function ResultEditorModal({
  open,
  editing,
  nextRankOrder,
  onClose,
  onSave,
}: ResultEditorModalProps) {
  const [values, setValues] = useState<ResultFormValues>({
    participantLabel: '',
    discipline: 'Qirat',
    position: '',
    rankOrder: nextRankOrder,
    sessionLabel: '',
    pieceTitle: '',
    remarks: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        participantLabel: editing?.participantLabel ?? '',
        discipline: editing?.discipline ?? 'Qirat',
        position: editing?.position ?? '',
        rankOrder: editing?.rankOrder ?? nextRankOrder,
        sessionLabel: editing?.sessionLabel ?? '',
        pieceTitle: editing?.pieceTitle ?? '',
        remarks: editing?.remarks ?? '',
      });
      setError('');
    }
  }, [open, editing, nextRankOrder]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const orderNum = Number(values.rankOrder);
    if (!Number.isFinite(orderNum) || orderNum < 1 || orderNum > 999) {
      setError('Display order must be between 1 and 999.');
      return;
    }

    const trimmed: ResultFormValues = {
      participantLabel: values.participantLabel.trim(),
      discipline: values.discipline,
      position: values.position.trim(),
      rankOrder: Math.round(orderNum),
      sessionLabel: values.sessionLabel.trim(),
      pieceTitle: values.pieceTitle.trim(),
      remarks: values.remarks.trim(),
    };

    if (trimmed.participantLabel.length < CONSTRAINTS.participantLabel.min) {
      setError('Please enter the approved display name.');
      return;
    }
    if (trimmed.position.length < CONSTRAINTS.resultPosition.min) {
      setError('Please enter a position or award label.');
      return;
    }
    if (trimmed.sessionLabel.length < CONSTRAINTS.sessionLabel.min) {
      setError('Please enter the session or round label.');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save result.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Official Roundtable Results"
      title={editing ? 'Edit Result' : 'Publish Result'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-[#B9C5BC]">
          Results are publicly visible. Do not include phone numbers, emails, or
          private family details.
        </p>
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Approved Display Name *
            </label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.participantLabel.max}
              value={values.participantLabel}
              onChange={(e) =>
                setValues((v) => ({ ...v, participantLabel: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Discipline *</label>
            <select
              value={values.discipline}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  discipline: e.target.value as RoundtableDiscipline,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            >
              {ROUNDTABLE_DISCIPLINES.map((d) => (
                <option key={d} value={d} className="bg-[#0B2A1E]">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Position / Award *
            </label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.resultPosition.max}
              value={values.position}
              onChange={(e) => setValues((v) => ({ ...v, position: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">Session Label *</label>
            <input
              type="text"
              required
              maxLength={CONSTRAINTS.sessionLabel.max}
              value={values.sessionLabel}
              onChange={(e) =>
                setValues((v) => ({ ...v, sessionLabel: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Display Order *
            </label>
            <input
              type="number"
              required
              min={1}
              max={999}
              value={values.rankOrder}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  rankOrder: Number(e.target.value) || 1,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Recitation Piece Title (Optional)
            </label>
            <input
              type="text"
              maxLength={CONSTRAINTS.pieceTitle.max}
              value={values.pieceTitle}
              onChange={(e) => setValues((v) => ({ ...v, pieceTitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Remarks (Optional)
          </label>
          <textarea
            rows={2}
            maxLength={CONSTRAINTS.resultRemarks.max}
            value={values.remarks}
            onChange={(e) => setValues((v) => ({ ...v, remarks: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Save Result'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------------------------------------------------------------------------
// 7. Tauzeeh-ul-Masail Editor Modal
// ---------------------------------------------------------------------------
export interface MasalaFormValues {
  masalaNumber: number;
  chapter: string;
  title: string;
  body: string;
  marjaNote: string;
}

interface MasalaEditorModalProps {
  open: boolean;
  editing: MasalaRecord | null;
  presetChapter?: string;
  presetTitle?: string;
  nextMasalaNumber: number;
  onClose: () => void;
  onSave: (values: MasalaFormValues, existingId?: string) => Promise<void>;
}

export function MasalaEditorModal({
  open,
  editing,
  presetChapter,
  presetTitle,
  nextMasalaNumber,
  onClose,
  onSave,
}: MasalaEditorModalProps) {
  const [values, setValues] = useState<MasalaFormValues>({
    masalaNumber: nextMasalaNumber,
    chapter: TAUZEEH_CHAPTER_NAMES[0] ?? '',
    title: '',
    body: '',
    marjaNote: TAUZEEH_SOURCE_LABEL,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({
        masalaNumber: editing?.masalaNumber ?? nextMasalaNumber,
        chapter:
          editing?.chapter ??
          presetChapter ??
          TAUZEEH_CHAPTER_NAMES[0] ??
          '',
        title: editing?.title ?? presetTitle ?? '',
        body: editing?.body ?? '',
        marjaNote: editing?.marjaNote ?? TAUZEEH_SOURCE_LABEL,
      });
      setError('');
    }
  }, [open, editing, presetChapter, presetTitle, nextMasalaNumber]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const num = Number(values.masalaNumber);
    if (!Number.isFinite(num) || num < 1 || num > 9999) {
      setError('Masala number must be between 1 and 9999.');
      return;
    }

    const trimmed: MasalaFormValues = {
      masalaNumber: Math.round(num),
      chapter: values.chapter.trim(),
      title: values.title.trim(),
      body: values.body.trim(),
      marjaNote: values.marjaNote.trim(),
    };

    if (trimmed.chapter.length < CONSTRAINTS.masalaChapter.min) {
      setError('Please select or enter a chapter heading (at least 2 characters).');
      return;
    }
    if (trimmed.title.length < CONSTRAINTS.masalaTitle.min) {
      setError('Please enter a short heading or question (at least 2 characters).');
      return;
    }
    if (trimmed.body.length < CONSTRAINTS.masalaBody.min) {
      setError('Please enter the ruling text (at least 5 characters).');
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed, editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save masala.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      eyebrow="Tauzeeh-ul-Masail — Urdu Text"
      title={editing ? 'Edit Masala' : 'Add New Masala'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-[#F4A59B]">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Masala Number *
            </label>
            <input
              type="number"
              required
              min={1}
              max={9999}
              value={values.masalaNumber}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  masalaNumber: Number(e.target.value) || 1,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] tabular-nums focus:border-[#C6A664] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#B9C5BC] mb-1">
              Chapter / باب *
            </label>
            <input
              type="text"
              dir="auto"
              list="tauzeeh-chapter-options"
              required
              maxLength={CONSTRAINTS.masalaChapter.max}
              value={values.chapter}
              onChange={(e) =>
                setValues((v) => ({ ...v, chapter: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none font-urdu"
            />
            <datalist id="tauzeeh-chapter-options">
              {TAUZEEH_CHAPTER_NAMES.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Heading / عنوان *
          </label>
          <input
            type="text"
            dir="auto"
            required
            maxLength={CONSTRAINTS.masalaTitle.max}
            value={values.title}
            onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none font-urdu"
          />
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Full Urdu Text / مکمل مسئلہ *
          </label>
          <textarea
            rows={7}
            dir="auto"
            required
            maxLength={CONSTRAINTS.masalaBody.max}
            value={values.body}
            onChange={(e) => setValues((v) => ({ ...v, body: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none font-urdu"
          />
        </div>
        <div>
          <label className="block text-xs text-[#B9C5BC] mb-1">
            Source Note / حوالہ (Optional)
          </label>
          <input
            type="text"
            dir="auto"
            maxLength={CONSTRAINTS.masalaNote.max}
            value={values.marjaNote}
            onChange={(e) =>
              setValues((v) => ({ ...v, marjaNote: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-[#082017] border border-[#F4F1EA]/20 text-[#F4F1EA] focus:border-[#C6A664] focus:outline-none font-urdu"
          />
        </div>
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F4F1EA]/12">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Masala'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}



