import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ResultRecord, RoundtableDiscipline } from '../lib/models';

interface ResultsSectionProps {
  results: ResultRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddResult: () => void;
  onEditResult: (item: ResultRecord) => void;
  onDeleteResult: (item: ResultRecord) => Promise<void>;
}

type ResultFilter = 'All' | RoundtableDiscipline;

export function ResultsSection({
  results,
  loading,
  isAdmin,
  onAddResult,
  onEditResult,
  onDeleteResult,
}: ResultsSectionProps) {
  const [filter, setFilter] = useState<ResultFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const base =
      filter === 'All' ? results : results.filter((item) => item.discipline === filter);
    return [...base].sort((a, b) => a.rankOrder - b.rankOrder);
  }, [results, filter]);

  const handleConfirmDelete = async (item: ResultRecord) => {
    setDeletingId(item.id);
    try {
      await onDeleteResult(item);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="results"
      className="scroll-mt-16 bg-[#082017] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
              Official Standings
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
              Roundtable Results
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
              Verified results for Roundtable Qirat and Manqabat published by
              Fatmiyah Girls Scout (Open) Group (Regd.).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Filter results by discipline"
              className="inline-flex items-center border border-[#C6A664]/25 p-1 bg-[#0B2A1E]"
            >
              {(['All', 'Qirat', 'Manqabat'] as ResultFilter[]).map((tab) => {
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
                onClick={onAddResult}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Result
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#B9C5BC]">
            Loading published results...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 border-b border-[#F4F1EA]/10 text-center">
            <p className="font-display text-2xl sm:text-3xl text-[#F4F1EA] mb-2">
              No results published yet
            </p>
            <p className="text-sm text-[#B9C5BC] max-w-md mx-auto leading-relaxed">
              {filter === 'All'
                ? 'Official Roundtable Qirat and Manqabat results will appear here once announced by management.'
                : `No ${filter} results have been published yet.`}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddResult}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                Publish First Result
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C6A664]/20 text-xs text-[#B9C5BC]">
                  <th className="py-3.5 pr-4 font-medium w-28">Position</th>
                  <th className="py-3.5 px-4 font-medium">Participant</th>
                  <th className="py-3.5 px-4 font-medium">Discipline</th>
                  <th className="py-3.5 px-4 font-medium">Recitation Piece</th>
                  <th className="py-3.5 px-4 font-medium">Session</th>
                  {isAdmin && (
                    <th className="py-3.5 pl-4 font-medium text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#F4F1EA]/10 hover:bg-[#0F3526]/60 transition-colors"
                  >
                    <td className="py-4 pr-4 align-top">
                      <span className="text-sm font-semibold text-[#DEC386]">
                        {item.position}
                      </span>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="text-sm font-medium text-[#F4F1EA]">
                        {item.participantLabel}
                      </p>
                      {item.remarks && (
                        <p className="text-xs text-[#B9C5BC] mt-1 max-w-xs">
                          {item.remarks}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#D5DDD7] align-top whitespace-nowrap">
                      {item.discipline}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#F4F1EA] align-top">
                      {item.pieceTitle || '—'}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#B9C5BC] align-top whitespace-nowrap">
                      {item.sessionLabel}
                    </td>
                    {isAdmin && (
                      <td className="py-4 pl-4 align-top text-right whitespace-nowrap">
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
                          <span className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onEditResult(item)}
                              aria-label={`Edit result for ${item.participantLabel}`}
                              className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete result for ${item.participantLabel}`}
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
    </section>
  );
}
