import { useMemo } from 'react';
import { BookOpen, ExternalLink, Mic2, ScrollText } from 'lucide-react';
import {
  MANQABAT_FORM_URL,
  QIRAT_FORM_URL,
  type ClassSession,
  type ResultRecord,
  type RoundtableDiscipline,
  type RoundtableEntry,
  type SyllabusItem,
} from '../lib/models';

interface DisciplinePageSectionProps {
  discipline: RoundtableDiscipline;
  classes: ClassSession[];
  lineup: RoundtableEntry[];
  syllabusItems: SyllabusItem[];
  results: ResultRecord[];
  loading: boolean;
  onViewSyllabus: () => void;
}

export function DisciplinePageSection({
  discipline,
  classes,
  lineup,
  syllabusItems,
  results,
  loading,
  onViewSyllabus,
}: DisciplinePageSectionProps) {
  const isQirat = discipline === 'Qirat';
  const Icon = isQirat ? BookOpen : Mic2;
  const formUrl = isQirat ? QIRAT_FORM_URL : MANQABAT_FORM_URL;
  const registerLabel = isQirat ? 'Register for Qirat' : 'Register for Manqabat';
  const syllabusLabel = isQirat ? 'View Qirat Syllabus' : 'View Manqabat Syllabus';

  const disciplineClasses = useMemo(
    () => classes.filter((item) => item.discipline === discipline),
    [classes, discipline]
  );

  const disciplineLineup = useMemo(
    () =>
      lineup
        .filter((item) => item.discipline === discipline)
        .sort((a, b) => (a.orderNumber || 0) - (b.orderNumber || 0)),
    [lineup, discipline]
  );

  const disciplineSyllabus = useMemo(
    () =>
      syllabusItems
        .filter((item) => item.discipline === discipline)
        .sort((a, b) => (a.orderNumber || 0) - (b.orderNumber || 0)),
    [syllabusItems, discipline]
  );

  const disciplineResults = useMemo(
    () =>
      results
        .filter((item) => item.discipline === discipline)
        .sort((a, b) => (a.rankOrder || 0) - (b.rankOrder || 0)),
    [results, discipline]
  );

  return (
    <section
      id={isQirat ? 'qirat-page' : 'manqabat-page'}
      className="bg-[#0B2A1E] border-b border-[#C6A664]/20 py-14 lg:py-20 flex-1"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        {/* Page Heading */}
        <header className="pb-8 border-b border-[#C6A664]/25 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div
              aria-hidden="true"
              className="mt-1 shrink-0 w-12 h-12 border border-[#C6A664]/45 bg-[#082017] flex items-center justify-center text-[#C6A664]"
            >
              <Icon className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <p className="text-xs tracking-[0.06em] text-[#DEC386]">
                Fatimiyah Roundtable Diniyat Classes
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA] leading-[1.12]">
                {discipline}
              </h1>
              <p className="text-sm sm:text-base text-[#B9C5BC] leading-relaxed">
                {isQirat
                  ? 'Official Qirat registration, class timings, syllabus modules, lineup, and published results.'
                  : 'Official Manqabat registration, class timings, syllabus modules, lineup, and published results.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{registerLabel}</span>
            </a>

            <button
              type="button"
              onClick={onViewSyllabus}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium border border-[#C6A664]/50 text-[#F4F1EA] hover:border-[#DEC386] hover:text-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ScrollText className="w-4 h-4 text-[#C6A664] shrink-0" aria-hidden="true" />
              <span>{syllabusLabel}</span>
            </button>
          </div>
        </header>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 pb-10 border-b border-[#F4F1EA]/12">
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Scheduled Classes</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : disciplineClasses.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Syllabus Modules</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : disciplineSyllabus.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Lineup</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : disciplineLineup.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Published Results</p>
            <p className="font-display text-3xl font-semibold text-[#DEC386] tabular-nums">
              {loading ? '—' : disciplineResults.length}
            </p>
          </div>
        </div>

        {/* Classes */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
            {discipline} Classes
          </h2>
          {loading ? (
            <p className="text-sm text-[#B9C5BC]">Loading scheduled classes...</p>
          ) : disciplineClasses.length === 0 ? (
            <p className="text-sm text-[#B9C5BC] py-6 border-y border-[#F4F1EA]/10">
              No {discipline} classes are scheduled yet. Check back once published by management.
            </p>
          ) : (
            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {disciplineClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                >
                  <div className="md:col-span-5">
                    <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">
                      {cls.title}
                    </h3>
                    <p className="text-xs text-[#B9C5BC] mt-1">
                      {cls.instructor} · {cls.ageGroup}
                    </p>
                  </div>
                  <div className="md:col-span-4 text-sm text-[#DEC386]">
                    {cls.dayOfWeek} · {cls.timeSlot}
                  </div>
                  <div className="md:col-span-3 text-sm text-[#D5DDD7] md:text-right">
                    {cls.venue}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Syllabus */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
            {discipline} Syllabus
          </h2>
          {loading ? (
            <p className="text-sm text-[#B9C5BC]">Loading syllabus modules...</p>
          ) : disciplineSyllabus.length === 0 ? (
            <p className="text-sm text-[#B9C5BC] py-6 border-y border-[#F4F1EA]/10">
              No {discipline} syllabus modules are published yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {disciplineSyllabus.map((item) => (
                <div
                  key={item.id}
                  className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                >
                  <span className="lg:col-span-1 font-display text-xl font-semibold text-[#DEC386] tabular-nums">
                    {String(item.orderNumber).padStart(2, '0')}
                  </span>
                  <div className="lg:col-span-8 space-y-1">
                    <p className="text-xs text-[#B9C5BC]">{item.level}</p>
                    <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#D5DDD7] leading-relaxed whitespace-pre-line">
                      {item.summary}
                    </p>
                  </div>
                  <div className="lg:col-span-3 lg:text-right">
                    {item.resourceUrl && (
                      <a
                        href={item.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 pb-0.5 hover:text-[#F4F1EA]"
                      >
                        <span>View Syllabus</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Roundtable Lineup */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
            {discipline} Lineup
          </h2>
          {loading ? (
            <p className="text-sm text-[#B9C5BC]">Loading lineup...</p>
          ) : disciplineLineup.length === 0 ? (
            <p className="text-sm text-[#B9C5BC] py-6 border-y border-[#F4F1EA]/10">
              No confirmed {discipline} lineup entries published yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {disciplineLineup.map((entry) => (
                <div
                  key={entry.id}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                >
                  <span className="md:col-span-1 font-display text-lg text-[#DEC386] tabular-nums">
                    {String(entry.orderNumber).padStart(2, '0')}
                  </span>
                  <div className="md:col-span-4 font-medium text-[#F4F1EA]">
                    {entry.participantLabel}
                  </div>
                  <div className="md:col-span-4 text-sm text-[#D5DDD7]">
                    {entry.pieceTitle}
                  </div>
                  <div className="md:col-span-3 text-xs text-[#B9C5BC] md:text-right">
                    {entry.sessionLabel} · {entry.outcome}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Results */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
            {discipline} Results
          </h2>
          {loading ? (
            <p className="text-sm text-[#B9C5BC]">Loading results...</p>
          ) : disciplineResults.length === 0 ? (
            <p className="text-sm text-[#B9C5BC] py-6 border-y border-[#F4F1EA]/10">
              Official {discipline} results will appear here once announced by management.
            </p>
          ) : (
            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {disciplineResults.map((res) => (
                <div
                  key={res.id}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                >
                  <span className="md:col-span-2 text-sm font-semibold text-[#DEC386]">
                    {res.position}
                  </span>
                  <div className="md:col-span-4 font-medium text-[#F4F1EA]">
                    {res.participantLabel}
                  </div>
                  <div className="md:col-span-4 text-sm text-[#D5DDD7]">
                    {res.pieceTitle || '—'}
                  </div>
                  <div className="md:col-span-2 text-xs text-[#B9C5BC] md:text-right">
                    {res.sessionLabel}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
