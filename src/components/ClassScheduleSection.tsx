import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CLASS_DISCIPLINES,
  type ClassDiscipline,
  type ClassSession,
} from '../lib/models';

interface ClassScheduleSectionProps {
  classes: ClassSession[];
  loading: boolean;
  isAdmin: boolean;
  onAddClass: () => void;
  onEditClass: (item: ClassSession) => void;
  onDeleteClass: (item: ClassSession) => Promise<void>;
}

type DisciplineFilter = 'All' | ClassDiscipline;

export function ClassScheduleSection({
  classes,
  loading,
  isAdmin,
  onAddClass,
  onEditClass,
  onDeleteClass,
}: ClassScheduleSectionProps) {
  const [filter, setFilter] = useState<DisciplineFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return classes;
    return classes.filter((item) => item.discipline === filter);
  }, [classes, filter]);

  const handleConfirmDelete = async (item: ClassSession) => {
    setDeletingId(item.id);
    try {
      await onDeleteClass(item);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="classes"
      className="scroll-mt-16 bg-[#0B2A1E] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
              Academic Schedule
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
              Diniyat Classes Timetable
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
              Verified weekly schedules for Diniyat, Qirat, Manqabat, and Tajweed
              sessions published by the management.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Filter classes by discipline"
              className="inline-flex flex-wrap items-center border border-[#C6A664]/25 p-1 bg-[#082017]"
            >
              {(['All', ...CLASS_DISCIPLINES] as DisciplineFilter[]).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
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
                onClick={onAddClass}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Class
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#B9C5BC]">
            Loading Diniyat class schedule...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 border-b border-[#F4F1EA]/10 text-center">
            <p className="font-display text-2xl sm:text-3xl text-[#F4F1EA] mb-2">
              No class sessions scheduled yet
            </p>
            <p className="text-sm text-[#B9C5BC] max-w-md mx-auto leading-relaxed">
              {filter === 'All'
                ? 'Authorized organizers can add confirmed Diniyat, Qirat, Manqabat, and Tajweed timings here.'
                : `No ${filter} sessions are currently published.`}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddClass}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                Add First Class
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
                <div className="lg:col-span-3 space-y-1">
                  <p className="text-sm font-semibold text-[#DEC386]">
                    {item.dayOfWeek}
                  </p>
                  <p className="text-sm text-[#F4F1EA] tabular-nums">{item.timeSlot}</p>
                  <p className="text-xs text-[#B9C5BC]">{item.venue}</p>
                </div>

                <div className="lg:col-span-6 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#B9C5BC]">
                    <span>{item.discipline}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.ageGroup}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                    {item.title}
                  </h3>
                  {item.notes && (
                    <p className="text-sm text-[#B9C5BC] leading-relaxed max-w-prose">
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between gap-3">
                  <div className="lg:text-right">
                    <p className="text-xs text-[#B9C5BC]">Facilitator</p>
                    <p className="text-sm font-medium text-[#F4F1EA] mt-0.5">
                      {item.instructor}
                    </p>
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
                            onClick={() => onEditClass(item)}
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
