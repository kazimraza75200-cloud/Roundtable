import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { MasalaRecord } from '../lib/models';

interface TauzeehSectionProps {
  items: MasalaRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddMasala: () => void;
  onEditMasala: (item: MasalaRecord) => void;
  onDeleteMasala: (item: MasalaRecord) => Promise<void>;
}

export function TauzeehSection({
  items,
  loading,
  isAdmin,
  onAddMasala,
  onEditMasala,
  onDeleteMasala,
}: TauzeehSectionProps) {
  const [selectedChapter, setSelectedChapter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const chapters = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of items) {
      const ch = item.chapter.trim();
      if (ch && !seen.has(ch)) {
        seen.add(ch);
        list.push(ch);
      }
    }
    return list;
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...items]
      .filter((item) => {
        if (selectedChapter !== 'All' && item.chapter.trim() !== selectedChapter) {
          return false;
        }
        if (!q) return true;
        return (
          String(item.masalaNumber).includes(q) ||
          item.chapter.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q) ||
          item.marjaNote.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.masalaNumber - b.masalaNumber);
  }, [items, selectedChapter, searchQuery]);

  const handleConfirmDelete = async (item: MasalaRecord) => {
    setDeletingId(item.id);
    try {
      await onDeleteMasala(item);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="tauzeeh-ul-masail"
      className="scroll-mt-16 bg-[#0B2A1E] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Editorial Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
              Diniyat Text Reference
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
              Tauzeeh-ul-Masail
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
              Read published rulings directly in text form, organized by chapter and
              masala number. Supports Urdu, Arabic, Roman Urdu, and English text.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onAddMasala}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Masala
            </button>
          )}
        </div>

        {/* Search & Dynamic Chapter Tabs (shown when entries exist) */}
        {items.length > 0 && (
          <div className="py-6 border-b border-[#F4F1EA]/12 space-y-5">
            <div className="relative max-w-md">
              <Search
                className="w-4 h-4 text-[#B9C5BC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by masala number, chapter, or text..."
                aria-label="Search Tauzeeh-ul-Masail"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#082017] border border-[#C6A664]/30 text-[#F4F1EA] placeholder:text-[#B9C5BC]/70 focus:border-[#C6A664] focus:outline-none"
              />
            </div>

            {chapters.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter masail by chapter"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#F4F1EA]/10"
              >
                {['All', ...chapters].map((chapter) => {
                  const active = selectedChapter === chapter;
                  return (
                    <button
                      key={chapter}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedChapter(chapter)}
                      className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#C6A664] text-[#DEC386]'
                          : 'border-transparent text-[#B9C5BC] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {chapter}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#B9C5BC]">
            Loading Tauzeeh-ul-Masail...
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 px-6 border-b border-[#F4F1EA]/10 text-center">
            <p className="font-display text-2xl sm:text-3xl text-[#F4F1EA] mb-3">
              No masail published yet
            </p>
            <p className="text-sm text-[#B9C5BC] max-w-lg mx-auto leading-relaxed">
              This page displays Tauzeeh-ul-Masail directly in readable text form rather
              than as a PDF. Authorized organizers can add verified rulings by chapter
              and masala number in Urdu, Arabic, Roman Urdu, or English.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddMasala}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add First Masala
              </button>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="font-display text-2xl text-[#F4F1EA]">
              No matching masail found
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedChapter('All');
              }}
              className="text-sm text-[#DEC386] border-b border-[#C6A664]/60 pb-0.5 hover:text-[#F4F1EA] cursor-pointer"
            >
              Clear search and filter
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F4F1EA]/12">
            {filtered.map((item) => (
              <article key={item.id} className="py-8 sm:py-10 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-display text-2xl font-semibold text-[#DEC386] tabular-nums">
                      Masala {item.masalaNumber}
                    </span>
                    <span className="text-xs tracking-[0.04em] text-[#B9C5BC]">
                      {item.chapter}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-3">
                      {confirmDeleteId === item.id ? (
                        <span className="inline-flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleConfirmDelete(item)}
                            className="text-[#F4A59B] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === item.id ? 'Removing...' : 'Confirm'}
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
                        <>
                          <button
                            type="button"
                            onClick={() => onEditMasala(item)}
                            aria-label={`Edit Masala ${item.masalaNumber}`}
                            className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete Masala ${item.masalaNumber}`}
                            className="p-1.5 text-[#B9C5BC] hover:text-[#F4A59B] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <h2
                  dir="auto"
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA] leading-snug"
                >
                  {item.title}
                </h2>

                <div
                  dir="auto"
                  className="text-base sm:text-[1.0625rem] text-[#E4E9E5] leading-[1.9] whitespace-pre-line max-w-3xl"
                >
                  {item.body}
                </div>

                {item.marjaNote && (
                  <p dir="auto" className="text-xs text-[#B9C5BC] pt-2">
                    {item.marjaNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
