import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ROUNDTABLE_FORM_URL,
  type RoundtableDiscipline,
  type RoundtableEntry,
} from '../lib/models';
import { ImageWithFallback } from './ImageWithFallback';

interface RoundtableShowcaseProps {
  entries: RoundtableEntry[];
  loading: boolean;
  isAdmin: boolean;
  onAddEntry: () => void;
  onEditEntry: (entry: RoundtableEntry) => void;
  onDeleteEntry: (entry: RoundtableEntry) => Promise<void>;
}

type LineupFilter = 'All' | RoundtableDiscipline;

export function RoundtableShowcase({
  entries,
  loading,
  isAdmin,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
}: RoundtableShowcaseProps) {
  const [filter, setFilter] = useState<LineupFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(ROUNDTABLE_FORM_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback: ignore if clipboard permission blocked
    }
  };

  const filtered = useMemo(() => {
    const base =
      filter === 'All' ? entries : entries.filter((item) => item.discipline === filter);
    return [...base].sort((a, b) => a.orderNumber - b.orderNumber);
  }, [entries, filter]);

  const handleConfirmDelete = async (entry: RoundtableEntry) => {
    setDeletingId(entry.id);
    try {
      await onDeleteEntry(entry);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="roundtable"
      className="bg-[#082017] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section header */}
        <div className="max-w-2xl mb-12 lg:mb-16">
          <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
            Roundtable Disciplines
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
            Roundtable Qirat &amp; Manqabat
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
            Two distinct streams of recitation conducted in a respectful roundtable
            setting, nurturing clarity, cadence, and devotion.
          </p>
        </div>

        {/* Balanced 2-column discipline showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-stretch">
          <article className="flex flex-col border-b border-[#C6A664]/20 pb-8 lg:pb-10">
            <div className="aspect-[4/3] w-full overflow-hidden border border-[#C6A664]/20 bg-[#0B2A1E] mb-6">
              <ImageWithFallback
                src="/src/assets/images/qirat_sanctuary_1798203304085.jpg"
                alt="Open illuminated Quran manuscript on a carved dark walnut wooden rehal stand over deep bottle green velvet"
                fallbackLabel="Roundtable Qirat"
                className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
              />
            </div>
            <div className="flex-1 flex flex-col justify-between gap-5">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] mb-3">
                  01. Roundtable Qirat
                </h3>
                <p className="text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
                  Focused recitation of the Holy Quran emphasizing proper makharij,
                  measured tartil, and attentive listening within guided study circles.
                </p>
              </div>
              <div>
                <a
                  href={ROUNDTABLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] hover:border-[#F4F1EA] transition-colors"
                >
                  <span>Register for Qirat</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          <article className="flex flex-col border-b border-[#C6A664]/20 pb-8 lg:pb-10">
            <div className="aspect-[4/3] w-full overflow-hidden border border-[#C6A664]/20 bg-[#0B2A1E] mb-6">
              <ImageWithFallback
                src="/src/assets/images/manqabat_gathering_1798203307260.jpg"
                alt="Brass inkwell, bamboo reed pen, and open cream poetry notebook with green ribbon resting on a bottle green roundtable desk"
                fallbackLabel="Roundtable Manqabat"
                className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
              />
            </div>
            <div className="flex-1 flex flex-col justify-between gap-5">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] mb-3">
                  02. Roundtable Manqabat
                </h3>
                <p className="text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
                  Poetic recitation honoring the Ahl al-Bayt (A.S.), cultivating clear
                  diction, composed delivery, and thoughtful literary appreciation.
                </p>
              </div>
              <div>
                <a
                  href={ROUNDTABLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] hover:border-[#F4F1EA] transition-colors"
                >
                  <span>Register for Manqabat</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        </div>

        {/* Official Roundtable Form Strip */}
        <div className="mt-12 p-6 sm:p-8 bg-[#0B2A1E] border border-[#C6A664]/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.06em] text-[#DEC386]">
              Official Roundtable Form
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
              Submit Your Roundtable Participation
            </h3>
            <p className="text-sm text-[#B9C5BC] break-all">
              {ROUNDTABLE_FORM_URL}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Roundtable Form</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium border border-[#C6A664]/45 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#DEC386]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Public Roundtable Lineup (Non-PII Firestore collection) */}
        <div className="mt-16 lg:mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#C6A664]/25">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
                Published Roundtable Lineup
              </h3>
              <p className="mt-1.5 text-sm text-[#B9C5BC]">
                Approved public entries for upcoming and past Qirat and Manqabat sessions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div
                role="tablist"
                aria-label="Filter Roundtable lineup"
                className="inline-flex items-center border border-[#C6A664]/25 p-1 bg-[#0B2A1E]"
              >
                {(['All', 'Qirat', 'Manqabat'] as LineupFilter[]).map((tab) => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(tab)}
                      className={`px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C6A664] text-[#061811]'
                          : 'text-[#B9C5BC] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={onAddEntry}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Entry
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#B9C5BC]">
              Loading published Roundtable lineup...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-14 px-6 border-b border-[#F4F1EA]/10 text-center">
              <p className="font-display text-2xl text-[#F4F1EA] mb-2">
                No Roundtable entries published yet
              </p>
              <p className="text-sm text-[#B9C5BC] max-w-md mx-auto leading-relaxed">
                {filter === 'All'
                  ? 'Once management confirms participants for Roundtable Qirat or Manqabat, approved lineup entries will appear here.'
                  : `No published ${filter} entries are listed right now.`}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={onAddEntry}
                    className="px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
                  >
                    Publish First Entry
                  </button>
                ) : (
                  <a
                    href={ROUNDTABLE_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] transition-colors"
                  >
                    <span>Open Roundtable Form</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#C6A664]/20 text-xs text-[#B9C5BC]">
                    <th className="py-3.5 pr-4 font-medium w-16">No.</th>
                    <th className="py-3.5 px-4 font-medium">Participant</th>
                    <th className="py-3.5 px-4 font-medium">Discipline</th>
                    <th className="py-3.5 px-4 font-medium">Recitation Piece</th>
                    <th className="py-3.5 px-4 font-medium">Session</th>
                    <th className="py-3.5 px-4 font-medium">Standing</th>
                    {isAdmin && (
                      <th className="py-3.5 pl-4 font-medium text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-[#F4F1EA]/10 hover:bg-[#0F3526]/60 transition-colors"
                    >
                      <td className="py-4 pr-4 text-sm text-[#DEC386] tabular-nums align-top">
                        {String(entry.orderNumber).padStart(2, '0')}
                      </td>
                      <td className="py-4 px-4 align-top">
                        <p className="text-sm font-medium text-[#F4F1EA]">
                          {entry.participantLabel}
                        </p>
                        {entry.notes && (
                          <p className="text-xs text-[#B9C5BC] mt-1 max-w-xs">
                            {entry.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#D5DDD7] align-top whitespace-nowrap">
                        {entry.discipline}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#F4F1EA] align-top">
                        {entry.pieceTitle}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#B9C5BC] align-top whitespace-nowrap">
                        {entry.sessionLabel}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#DEC386] align-top whitespace-nowrap">
                        {entry.outcome}
                      </td>
                      {isAdmin && (
                        <td className="py-4 pl-4 align-top text-right whitespace-nowrap">
                          {confirmDeleteId === entry.id ? (
                            <span className="inline-flex items-center gap-3 text-xs">
                              <button
                                type="button"
                                disabled={deletingId === entry.id}
                                onClick={() => handleConfirmDelete(entry)}
                                className="text-[#F4A59B] hover:underline cursor-pointer disabled:opacity-50"
                              >
                                {deletingId === entry.id ? 'Removing...' : 'Confirm'}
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
                            <span className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => onEditEntry(entry)}
                                aria-label={`Edit ${entry.participantLabel}`}
                                className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(entry.id)}
                                aria-label={`Delete ${entry.participantLabel}`}
                                className="p-1.5 text-[#B9C5BC] hover:text-[#F4A59B] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
