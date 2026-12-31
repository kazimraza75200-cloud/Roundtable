import { useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CLASS_DISCIPLINES,
  type ClassDiscipline,
  type SyllabusItem,
} from '../lib/models';

export type SyllabusFilter = 'All' | ClassDiscipline;

interface SyllabusSectionProps {
  items: SyllabusItem[];
  filter: SyllabusFilter;
  onFilterChange: (next: SyllabusFilter) => void;
  loading: boolean;
  isAdmin: boolean;
  onAddSyllabus: () => void;
  onEditSyllabus: (item: SyllabusItem) => void;
  onDeleteSyllabus: (item: SyllabusItem) => Promise<void>;
}

export function SyllabusSection({
  items,
  filter,
  onFilterChange,
  loading,
  isAdmin,
  onAddSyllabus,
  onEditSyllabus,
  onDeleteSyllabus,
}: SyllabusSectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const base =
      filter === 'All' ? items : items.filter((item) => item.discipline === filter);
    return [...base].sort((a, b) => a.orderNumber - b.orderNumber);
  }, [items, filter]);

  const handleConfirmDelete = async (item: SyllabusItem) => {
    setDeletingId(item.id);
    try {
      await onDeleteSyllabus(item);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="syllabus"
      className="scroll-mt-16 bg-[#0B2A1E] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
              Curriculum &amp; Study Guide
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
              Syllabus
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
              Official syllabus modules for Qirat, Manqabat, Diniyat, and Tajweed
              published directly by the management.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Filter syllabus by discipline"
              className="inline-flex flex-wrap items-center border border-[#C6A664]/25 p-1 bg-[#082017]"
            >
              {(['All', ...CLASS_DISCIPLINES] as SyllabusFilter[]).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onFilterChange(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                onClick={onAddSyllabus}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Syllabus
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#B9C5BC]">
            Loading official syllabus...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 border-b border-[#F4F1EA]/10 text-center">
            <p className="font-display text-2xl sm:text-3xl text-[#F4F1EA] mb-2">
              No syllabus published yet
            </p>
            <p className="text-sm text-[#B9C5BC] max-w-md mx-auto leading-relaxed">
              {filter === 'All'
                ? 'Authorized organizers can add Qirat, Manqabat, Diniyat, and Tajweed syllabus modules here.'
                : `No ${filter} syllabus items are currently published.`}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddSyllabus}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                Add First Syllabus Item
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#F4F1EA]/12">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
              >
                <div className="lg:col-span-2 flex lg:flex-col items-baseline gap-3">
                  <span className="font-display text-2xl font-semibold text-[#DEC386] tabular-nums">
                    {String(item.orderNumber).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-[#B9C5BC]">{item.discipline}</span>
                </div>

                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs text-[#B9C5BC]">{item.level}</p>
                  <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#D5DDD7] leading-relaxed whitespace-pre-line max-w-prose">
                    {item.summary}
                  </p>
                </div>

                <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between gap-4">
                  {item.resourceUrl ? (
                    <a
                      href={item.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] hover:border-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>View Syllabus</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-xs text-[#B9C5BC]">
                      No attachment linked
                    </span>
                  )}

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
                            onClick={() => onEditSyllabus(item)}
                            aria-label={`Edit ${item.title}`}
                            className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="p-1.5 text-[#B9C5BC] hover:text-[#F4A59B] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
