import { type FormEvent, useMemo, useState } from 'react';
import {
  ArrowUpNarrowWide,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { MasalaRecord } from '../lib/models';
import {
  TAUZEEH_PDF_CHAPTERS,
  TAUZEEH_PDF_TOTAL_PAGES,
  TAUZEEH_PDF_URL,
  TAUZEEH_SOURCE_LABEL,
  TAUZEEH_TOC_GROUPS,
  TAUZEEH_TOTAL_TOPICS,
  VERIFIED_MASAIL,
  type VerifiedMasala,
} from '../lib/tauzeehData';

interface TauzeehSectionProps {
  masail: MasalaRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddMasala: (presetChapter?: string, presetTitle?: string) => void;
  onEditMasala: (item: MasalaRecord) => void;
  onDeleteMasala: (item: MasalaRecord) => Promise<void>;
}

type DisplayRuling =
  | { kind: 'verified'; data: VerifiedMasala }
  | { kind: 'custom'; data: MasalaRecord };

export function TauzeehSection({
  masail,
  loading,
  isAdmin,
  onAddMasala,
  onEditMasala,
  onDeleteMasala,
}: TauzeehSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('ALL');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<'number' | 'alpha'>('number');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of TAUZEEH_TOC_GROUPS) {
      initial[group.id] = true;
    }
    return initial;
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'pdf' | 'text'>('pdf');
  const [pdfPage, setPdfPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');
  const [pdfSearch, setPdfSearch] = useState<string>('');
  const [expandedPdfChapters, setExpandedPdfChapters] = useState<
    Record<string, boolean>
  >({});

  const goToPdfPage = (page: number) => {
    const clamped = Math.min(
      TAUZEEH_PDF_TOTAL_PAGES,
      Math.max(1, Math.trunc(page)),
    );
    setPdfPage(clamped);
    setPageInput(String(clamped));
  };

  const handlePageJumpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalizedDigits = pageInput
      .trim()
      .replace(/[\u06F0-\u06F9]/g, (d) =>
        String(d.charCodeAt(0) - 0x06f0),
      )
      .replace(/[\u0660-\u0669]/g, (d) =>
        String(d.charCodeAt(0) - 0x0660),
      );
    const parsed = Number.parseInt(normalizedDigits, 10);
    if (Number.isFinite(parsed)) {
      goToPdfPage(parsed);
    } else {
      setPageInput(String(pdfPage));
    }
  };

  const normalizedPdfSearch = pdfSearch.trim().toLowerCase();

  const filteredPdfChapters = useMemo(() => {
    if (!normalizedPdfSearch) return TAUZEEH_PDF_CHAPTERS;
    return TAUZEEH_PDF_CHAPTERS.flatMap((chapter) => {
      const chapterMatches = chapter.title
        .toLowerCase()
        .includes(normalizedPdfSearch);
      if (chapterMatches) {
        return [chapter];
      }
      const matchingTopics = (chapter.topics ?? []).filter((topic) =>
        topic.title.toLowerCase().includes(normalizedPdfSearch),
      );
      if (matchingTopics.length > 0) {
        return [{ ...chapter, topics: matchingTopics }];
      }
      return [];
    });
  }, [normalizedPdfSearch]);

  const activePdfChapterId = useMemo(() => {
    if (pdfPage < 16) return null;
    let activeId: string | null = null;
    for (const chapter of TAUZEEH_PDF_CHAPTERS) {
      if (chapter.page <= pdfPage) {
        activeId = chapter.id;
      } else {
        break;
      }
    }
    return activeId;
  }, [pdfPage]);

  const togglePdfChapter = (id: string) => {
    setExpandedPdfChapters((prev) => ({
      ...prev,
      [id]:
        prev[id] === undefined ? !(activePdfChapterId === id) : !prev[id],
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Merge verified core Urdu rulings + organizer-published Firestore rulings in strict ascending order
  const allRulings = useMemo<DisplayRuling[]>(() => {
    const verified: DisplayRuling[] = VERIFIED_MASAIL.map((item) => ({
      kind: 'verified',
      data: item,
    }));
    const custom: DisplayRuling[] = masail.map((item) => ({
      kind: 'custom',
      data: item,
    }));
    return [...verified, ...custom].sort((a, b) => {
      if (sortMode === 'alpha') {
        return a.data.title.localeCompare(b.data.title, 'ur');
      }
      const numDiff = (a.data.masalaNumber || 0) - (b.data.masalaNumber || 0);
      if (numDiff !== 0) return numDiff;
      return a.data.title.localeCompare(b.data.title, 'ur');
    });
  }, [masail, sortMode]);

  // Filter and sort TOC groups & sub-topics in ascending order
  const filteredTocGroups = useMemo(() => {
    const base = [...TAUZEEH_TOC_GROUPS].sort((a, b) =>
      sortMode === 'alpha'
        ? a.chapter.localeCompare(b.chapter, 'ur')
        : a.order - b.order
    );
    return base
      .map((group) => {
        const orderedTopics =
          sortMode === 'alpha'
            ? [...group.topics].sort((a, b) => a.localeCompare(b, 'ur'))
            : group.topics;
        if (!normalizedQuery) {
          return { ...group, topics: orderedTopics };
        }
        const chapterMatches = group.chapter.toLowerCase().includes(normalizedQuery);
        const matchingTopics = chapterMatches
          ? orderedTopics
          : orderedTopics.filter((topic) =>
              topic.toLowerCase().includes(normalizedQuery)
            );
        if (!chapterMatches && matchingTopics.length === 0) return null;
        return {
          ...group,
          topics: matchingTopics,
        };
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [normalizedQuery, sortMode]);

  // Filter displayed Urdu rulings by selected chapter, topic, and search query
  const visibleRulings = useMemo(() => {
    return allRulings.filter((entry) => {
      const chapter = entry.data.chapter;
      const title = entry.data.title;
      const body = entry.data.body;
      const topicHeading =
        entry.kind === 'verified' ? entry.data.topicHeading : '';

      if (selectedChapter !== 'ALL' && chapter !== selectedChapter) {
        return false;
      }

      if (selectedTopic) {
        const needle = selectedTopic.replace(/[:۔]/g, '').trim().toLowerCase();
        const matchesTopic =
          topicHeading.toLowerCase().includes(needle) ||
          title.toLowerCase().includes(needle) ||
          body.toLowerCase().includes(needle);
        if (!matchesTopic) return false;
      }

      if (normalizedQuery) {
        const hay = `${chapter} ${topicHeading} ${title} ${body}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }

      return true;
    });
  }, [allRulings, selectedChapter, selectedTopic, normalizedQuery]);

  const activeGroup = useMemo(() => {
    if (selectedChapter === 'ALL') return null;
    const found = TAUZEEH_TOC_GROUPS.find((g) => g.chapter === selectedChapter);
    if (!found) return null;
    return {
      ...found,
      topics:
        sortMode === 'alpha'
          ? [...found.topics].sort((a, b) => a.localeCompare(b, 'ur'))
          : found.topics,
    };
  }, [selectedChapter, sortMode]);

  const countRulingsForChapter = (chapterName: string) =>
    allRulings.filter((r) => r.data.chapter === chapterName).length;

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectChapter = (chapter: string) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
  };

  const handleSelectTopic = (chapter: string, topic: string) => {
    setSelectedChapter(chapter);
    setSelectedTopic(topic);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedChapter('ALL');
    setSelectedTopic(null);
  };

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
      dir="rtl"
      lang="ur"
      className="font-urdu bg-[#0B2A1E] text-[#F4F1EA] py-14 lg:py-20 flex-1"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Page Header */}
        <header className="pb-8 border-b border-[#C6A664]/25 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-sm text-[#DEC386]">
              فتووں کی کتابیں — مکمل اردو نسخہ
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
              توضیح المسائل جامع
            </h1>
            <p className="text-base text-[#B9C5BC]">
              {TAUZEEH_SOURCE_LABEL}
            </p>
            <p className="text-sm text-[#B9C5BC]/90 tabular-nums">
              {TAUZEEH_PDF_TOTAL_PAGES} صفحات · {TAUZEEH_TOC_GROUPS.length}{' '}
              ابواب · {TAUZEEH_TOTAL_TOPICS} عناوین · {allRulings.length} شائع
              شدہ اردو مسائل
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  onAddMasala(
                    selectedChapter === 'ALL' ? undefined : selectedChapter,
                    selectedTopic ?? undefined
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>نیا مسئلہ شامل کریں</span>
              </button>
            )}
          </div>
        </header>

        {/* View Mode Tabs */}
        <div
          role="tablist"
          aria-label="توضیح المسائل منظر کا انتخاب"
          className="flex flex-wrap items-center gap-2 border-b border-[#C6A664]/25 pt-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pdf'}
            onClick={() => setActiveTab('pdf')}
            className={`inline-flex items-center gap-2.5 px-5 py-3 text-base border-b-2 transition-colors ${
              activeTab === 'pdf'
                ? 'border-[#C6A664] bg-[#082017] text-[#F4F1EA]'
                : 'border-transparent text-[#B9C5BC] hover:text-[#DEC386] hover:bg-[#082017]/50'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#DEC386] shrink-0" />
            <span>مکمل کتاب ({TAUZEEH_PDF_TOTAL_PAGES} صفحات)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'text'}
            onClick={() => setActiveTab('text')}
            className={`inline-flex items-center gap-2.5 px-5 py-3 text-base border-b-2 transition-colors ${
              activeTab === 'text'
                ? 'border-[#C6A664] bg-[#082017] text-[#F4F1EA]'
                : 'border-transparent text-[#B9C5BC] hover:text-[#DEC386] hover:bg-[#082017]/50'
            }`}
          >
            <FileText className="w-4 h-4 text-[#DEC386] shrink-0" />
            <span>اردو متن و مسائل</span>
          </button>
        </div>

        {/* Tab 1: Complete 542-page PDF Reader */}
        {activeTab === 'pdf' && (
          <div className="mt-6">
            {/* PDF Toolbar */}
            <div className="bg-[#082017] border border-[#C6A664]/20 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm sm:text-base text-[#DEC386] tabular-nums">
                  صفحہ {pdfPage} از {TAUZEEH_PDF_TOTAL_PAGES}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPdfPage(pdfPage - 1)}
                    disabled={pdfPage <= 1}
                    aria-label="پچھلا صفحہ"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm border border-[#C6A664]/30 text-[#F4F1EA] hover:border-[#C6A664] hover:text-[#DEC386] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span className="hidden sm:inline">پچھلا</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToPdfPage(pdfPage + 1)}
                    disabled={pdfPage >= TAUZEEH_PDF_TOTAL_PAGES}
                    aria-label="اگلا صفحہ"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm border border-[#C6A664]/30 text-[#F4F1EA] hover:border-[#C6A664] hover:text-[#DEC386] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <span className="hidden sm:inline">اگلا</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={handlePageJumpSubmit}
                  className="flex items-center gap-1.5"
                >
                  <label htmlFor="tauzeeh-page-jump" className="sr-only">
                    صفحہ نمبر درج کریں
                  </label>
                  <input
                    id="tauzeeh-page-jump"
                    type="text"
                    inputMode="numeric"
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    placeholder="صفحہ"
                    className="w-20 px-2.5 py-1.5 text-sm text-center bg-[#061811] border border-[#C6A664]/30 text-[#F4F1EA] focus:outline-none focus:border-[#C6A664] tabular-nums"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-sm bg-[#C6A664] text-[#061811] font-medium hover:bg-[#DEC386] transition-colors"
                  >
                    جائیں
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => goToPdfPage(1)}
                  className="px-3 py-1.5 text-sm border border-[#F4F1EA]/20 text-[#B9C5BC] hover:border-[#C6A664]/50 hover:text-[#DEC386] transition-colors"
                >
                  فہرستِ مضامین (صفحہ 1)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`${TAUZEEH_PDF_URL}#page=${pdfPage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-[#C6A664]/35 text-[#DEC386] hover:bg-[#0F3526] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>مکمل اسکرین میں کھولیں</span>
                </a>
                <a
                  href={TAUZEEH_PDF_URL}
                  download="urdu-tozih.pdf"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#C6A664] text-[#061811] font-medium hover:bg-[#DEC386] transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>PDF ڈاؤن لوڈ کریں</span>
                </a>
              </div>
            </div>

            {/* PDF Sidebar + Viewer Grid */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* RTL Chapter TOC Sidebar */}
              <aside className="lg:col-span-4 bg-[#082017] border border-[#C6A664]/20">
                <div className="p-4 border-b border-[#F4F1EA]/12 space-y-3">
                  <h2 className="text-lg font-medium text-[#DEC386]">
                    فہرستِ ابواب (صفحہ نمبر کے ساتھ)
                  </h2>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#B9C5BC] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={pdfSearch}
                      onChange={(e) => setPdfSearch(e.target.value)}
                      placeholder="ابواب یا عنوان تلاش کریں..."
                      className="w-full pr-9 pl-9 py-2 text-sm bg-[#061811] border border-[#C6A664]/25 text-[#F4F1EA] placeholder:text-[#B9C5BC]/60 focus:outline-none focus:border-[#C6A664]"
                    />
                    {pdfSearch && (
                      <button
                        type="button"
                        onClick={() => setPdfSearch('')}
                        aria-label="تلاش صاف کریں"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#B9C5BC] hover:text-[#F4F1EA]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-[70vh] overflow-y-auto divide-y divide-[#F4F1EA]/10">
                  {filteredPdfChapters.length === 0 ? (
                    <p className="p-5 text-sm text-[#B9C5BC] text-center">
                      اس تلاش کے مطابق کوئی باب نہیں ملا۔
                    </p>
                  ) : (
                    filteredPdfChapters.map((chapter) => {
                      const hasTopics = Boolean(
                        chapter.topics && chapter.topics.length > 0,
                      );
                      const isActiveChapter = activePdfChapterId === chapter.id;
                      const isExpanded =
                        Boolean(normalizedPdfSearch) ||
                        (expandedPdfChapters[chapter.id] ?? isActiveChapter);

                      return (
                        <div key={chapter.id}>
                          <div
                            className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                              isActiveChapter
                                ? 'bg-[#0F3526] border-r-2 border-[#C6A664]'
                                : 'hover:bg-[#0F3526]/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => goToPdfPage(chapter.page)}
                              className="flex-1 flex items-center justify-between gap-2 text-right min-w-0"
                            >
                              <span
                                className={`text-base truncate ${
                                  isActiveChapter
                                    ? 'text-[#DEC386] font-medium'
                                    : 'text-[#F4F1EA]'
                                }`}
                              >
                                {chapter.title}
                              </span>
                              <span className="shrink-0 text-xs px-2 py-0.5 border border-[#C6A664]/30 text-[#DEC386] bg-[#061811] tabular-nums">
                                {chapter.page}
                              </span>
                            </button>

                            {hasTopics && (
                              <button
                                type="button"
                                onClick={() => togglePdfChapter(chapter.id)}
                                aria-label={`${chapter.title} کے ذیلی عناوین ${
                                  isExpanded ? 'چھپائیں' : 'دکھائیں'
                                }`}
                                className="p-1 text-[#B9C5BC] hover:text-[#DEC386] shrink-0"
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          {hasTopics && isExpanded && chapter.topics && (
                            <ul className="bg-[#061811]/70 divide-y divide-[#F4F1EA]/6 border-t border-[#F4F1EA]/8">
                              {chapter.topics.map((topic) => (
                                <li key={`${chapter.id}-${topic.page}-${topic.title}`}>
                                  <button
                                    type="button"
                                    onClick={() => goToPdfPage(topic.page)}
                                    className={`w-full flex items-center justify-between gap-2 pr-7 pl-3 py-2 text-right text-sm transition-colors hover:bg-[#0F3526]/70 ${
                                      pdfPage === topic.page
                                        ? 'text-[#DEC386] bg-[#0F3526]/50'
                                        : 'text-[#B9C5BC]'
                                    }`}
                                  >
                                    <span className="truncate">
                                      {topic.title}
                                    </span>
                                    <span className="shrink-0 text-xs text-[#DEC386]/90 tabular-nums">
                                      {topic.page}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Embedded PDF Viewer */}
              <div className="lg:col-span-8 min-w-0 space-y-3">
                <iframe
                  key={pdfPage}
                  src={`${TAUZEEH_PDF_URL}#page=${pdfPage}&view=FitH`}
                  title="توضیح المسائل — مکمل اردو کتاب"
                  className="w-full h-[78vh] min-h-[640px] bg-[#061811] border border-[#C6A664]/25"
                />
                <p className="text-sm text-[#B9C5BC]">
                  اگر آپ کے براؤزر میں مکمل PDF ظاہر نہ ہو تو اوپر دیے گئے{' '}
                  <a
                    href={`${TAUZEEH_PDF_URL}#page=${pdfPage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#DEC386] underline underline-offset-4 hover:text-[#F4F1EA]"
                  >
                    مکمل اسکرین میں کھولیں
                  </a>{' '}
                  یا{' '}
                  <a
                    href={TAUZEEH_PDF_URL}
                    download="urdu-tozih.pdf"
                    className="text-[#DEC386] underline underline-offset-4 hover:text-[#F4F1EA]"
                  >
                    PDF ڈاؤن لوڈ کریں
                  </a>{' '}
                  لنک استعمال کریں۔
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Urdu Text TOC & Rulings */}
        {activeTab === 'text' && (
          <>
        {/* Search & Active Filter Bar */}
        <div className="py-6 border-b border-[#F4F1EA]/12 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-[#B9C5BC] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابواب، عناوین یا مسائل تلاش کریں..."
              aria-label="ابواب، عناوین یا مسائل تلاش کریں"
              className="w-full pr-10 pl-10 py-2.5 min-h-[44px] text-sm bg-[#082017] border border-[#C6A664]/30 text-[#F4F1EA] placeholder:text-[#B9C5BC]/70 focus:border-[#C6A664] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="تلاش صاف کریں"
                className="p-1 text-[#B9C5BC] hover:text-[#F4F1EA] absolute left-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-base">
            <button
              type="button"
              onClick={() => handleSelectChapter('ALL')}
              className={`px-3.5 py-1.5 border transition-colors cursor-pointer ${
                selectedChapter === 'ALL' && !selectedTopic
                  ? 'border-[#C6A664] bg-[#C6A664] text-[#061811]'
                  : 'border-[#F4F1EA]/15 text-[#B9C5BC] hover:text-[#F4F1EA]'
              }`}
            >
              تمام ابواب
            </button>

            <div className="inline-flex items-center border border-[#F4F1EA]/15">
              <button
                type="button"
                onClick={() => setSortMode('number')}
                aria-pressed={sortMode === 'number'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                  sortMode === 'number'
                    ? 'bg-[#0F3526] text-[#DEC386]'
                    : 'text-[#B9C5BC] hover:text-[#F4F1EA]'
                }`}
              >
                <ArrowUpNarrowWide className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>صعودی ترتیب (1←17)</span>
              </button>
              <button
                type="button"
                onClick={() => setSortMode('alpha')}
                aria-pressed={sortMode === 'alpha'}
                className={`px-3 py-1.5 text-sm border-r border-[#F4F1EA]/15 transition-colors cursor-pointer ${
                  sortMode === 'alpha'
                    ? 'bg-[#0F3526] text-[#DEC386]'
                    : 'text-[#B9C5BC] hover:text-[#F4F1EA]'
                }`}
              >
                حروفِ تہجی (ا←ے)
              </button>
            </div>

            {(selectedChapter !== 'ALL' || selectedTopic || searchQuery) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-sm text-[#DEC386] border-b border-[#C6A664]/50 pb-0.5 hover:text-[#F4F1EA] cursor-pointer"
              >
                فلٹر صاف کریں
              </button>
            )}
          </div>
        </div>

        {/* Main Two-Column Reading Layout (RTL: Sidebar on Right, Text Pane on Left) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Complete Table of Contents Sidebar */}
          <aside
            aria-label="مکمل فہرستِ ابواب"
            className="lg:col-span-5 xl:col-span-4 bg-[#082017] border border-[#C6A664]/20"
          >
            <div className="px-5 py-4 border-b border-[#C6A664]/20 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#F4F1EA]">
                مکمل فہرستِ ابواب
              </h2>
              <span className="text-xs text-[#DEC386] tabular-nums">
                {filteredTocGroups.length} ابواب
              </span>
            </div>

            {filteredTocGroups.length === 0 ? (
              <p className="px-5 py-8 text-sm text-[#B9C5BC]">
                اس تلاش سے مطابق کوئی عنوان نہیں ملا۔
              </p>
            ) : (
              <div className="divide-y divide-[#F4F1EA]/10 max-h-[75vh] overflow-y-auto">
                {filteredTocGroups.map((group) => {
                  const isExpanded = Boolean(expandedGroups[group.id] || normalizedQuery);
                  const isChapterSelected = selectedChapter === group.chapter;
                  const rulingCount = countRulingsForChapter(group.chapter);

                  return (
                    <div key={group.id}>
                      <div
                        className={`flex items-stretch justify-between transition-colors ${
                          isChapterSelected ? 'bg-[#0F3526]' : 'hover:bg-[#0B2A1E]/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectChapter(group.chapter)}
                          className="flex-1 text-right px-5 py-3 text-base font-medium text-[#F4F1EA] hover:text-[#DEC386] transition-colors cursor-pointer"
                        >
                          <span className="text-[#DEC386] ml-2 tabular-nums">
                            {group.order}۔
                          </span>
                          <span>{group.chapter}</span>
                          {rulingCount > 0 && (
                            <span className="mr-2 text-sm text-[#B9C5BC] tabular-nums">
                              ({rulingCount})
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          aria-expanded={isExpanded}
                          aria-label={`${group.chapter} کے ذیلی عناوین کھولیں یا بند کریں`}
                          className="px-3.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronLeft className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <ul className="bg-[#061811]/60 border-t border-[#F4F1EA]/8 divide-y divide-[#F4F1EA]/5">
                          {group.topics.map((topic, idx) => {
                            const isTopicActive =
                              selectedChapter === group.chapter &&
                              selectedTopic === topic;
                            return (
                              <li key={`${group.id}-${idx}-${topic}`}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectTopic(group.chapter, topic)}
                                  className={`w-full text-right pr-8 pl-4 py-2 text-sm transition-colors cursor-pointer ${
                                    isTopicActive
                                      ? 'text-[#DEC386] bg-[#0F3526]/80'
                                      : 'text-[#B9C5BC] hover:text-[#F4F1EA]'
                                  }`}
                                >
                                  <span className="text-[#DEC386]/80 ml-1.5 tabular-nums">
                                    {idx + 1}۔
                                  </span>
                                  {topic}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Main Reading Pane: Chapter Heading List + Urdu Text Rulings */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-10 min-w-0">
            {/* Active Chapter Overview & Topic Headings */}
            {activeGroup && (
              <div className="bg-[#082017] border border-[#C6A664]/20 p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F1EA]/10 pb-3">
                  <div>
                    <p className="text-xs text-[#DEC386] tabular-nums">
                      باب {activeGroup.order}
                    </p>
                    <h2 className="text-2xl font-semibold text-[#F4F1EA]">
                      {activeGroup.chapter}
                    </h2>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        onAddMasala(
                          activeGroup.chapter,
                          selectedTopic ?? undefined
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#C6A664]/60 text-[#DEC386] hover:bg-[#C6A664] hover:text-[#061811] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>اس باب میں مسئلہ شامل کریں</span>
                    </button>
                  )}
                </div>

                <div>
                  <p className="text-sm text-[#B9C5BC] mb-3">
                    اس باب کے تمام عناوین ({activeGroup.topics.length}):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeGroup.topics.map((topic, idx) => {
                      const active = selectedTopic === topic;
                      return (
                        <button
                          key={`${activeGroup.id}-chip-${idx}`}
                          type="button"
                          onClick={() =>
                            setSelectedTopic(active ? null : topic)
                          }
                          className={`px-3.5 py-1.5 text-sm border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C6A664] bg-[#C6A664] text-[#061811]'
                              : 'border-[#F4F1EA]/15 text-[#D5DDD7] hover:border-[#C6A664]/60 hover:text-[#F4F1EA]'
                          }`}
                        >
                          <span className="ml-1 opacity-80 tabular-nums">
                            {idx + 1}۔
                          </span>
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Selected Topic Notice When Specific Topic Clicked */}
            {selectedTopic && (
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#C6A664]/20">
                <p className="text-sm text-[#DEC386]">
                  منتخب عنوان: <span className="text-[#F4F1EA]">{selectedTopic}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  className="text-xs text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
                >
                  پورا باب دکھائیں
                </button>
              </div>
            )}

            {/* Rulings List */}
            {loading && masail.length === 0 ? (
              <p className="py-10 text-sm text-[#B9C5BC]">
                شائع شدہ مسائل لوڈ ہو رہے ہیں...
              </p>
            ) : visibleRulings.length === 0 ? (
              <div className="bg-[#082017] border border-[#F4F1EA]/12 p-8 space-y-4">
                <h3 className="text-xl font-semibold text-[#F4F1EA]">
                  {selectedTopic
                    ? `«${selectedTopic}» کے تحت تفصیلی اردو متن ابھی شامل نہیں کیا گیا`
                    : 'اس انتخاب کے تحت ابھی کوئی تفصیلی اردو مسئلہ شائع نہیں ہوا'}
                </h3>
                <p className="text-sm text-[#B9C5BC]">
                  تمام ابواب اور ذیلی عناوین مکمل فہرستِ ابواب میں درج ہیں۔ منتظمین
                  توثیق شدہ مکمل اردو متن براہِ راست شامل کر سکتے ہیں۔
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {selectedTopic && (
                    <button
                      type="button"
                      onClick={() => setSelectedTopic(null)}
                      className="px-4 py-2 text-xs border border-[#C6A664]/60 text-[#DEC386] hover:border-[#DEC386] cursor-pointer"
                    >
                      اس باب کے دستیاب مسائل دیکھیں
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        onAddMasala(
                          selectedChapter === 'ALL' ? undefined : selectedChapter,
                          selectedTopic ?? undefined
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>نیا مسئلہ شامل کریں</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {visibleRulings.map((entry) => {
                  if (entry.kind === 'verified') {
                    const item = entry.data;
                    return (
                      <article
                        key={item.id}
                        className="bg-[#082017] border border-[#C6A664]/20 p-6 sm:p-8 space-y-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F4F1EA]/10 pb-3">
                          <div className="space-y-1">
                            <p className="text-sm text-[#DEC386]">
                              {item.chapter} — {item.topicHeading}
                            </p>
                            <h3 className="text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
                              {item.title}
                            </h3>
                          </div>
                          <span className="text-sm text-[#B9C5BC] tabular-nums shrink-0">
                            بنیادی متن #{item.masalaNumber}
                          </span>
                        </div>

                        <div className="text-lg sm:text-xl text-[#F4F1EA]/95 whitespace-pre-line">
                          {item.body}
                        </div>

                        <p className="pt-3 border-t border-[#F4F1EA]/10 text-sm text-[#B9C5BC]">
                          {item.marjaNote}
                        </p>
                      </article>
                    );
                  }

                  const item = entry.data;
                  return (
                    <article
                      key={item.id}
                      className="bg-[#082017] border border-[#C6A664]/20 p-6 sm:p-8 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F1EA]/10 pb-3">
                        <div className="space-y-1">
                          <p className="text-sm text-[#DEC386]">{item.chapter}</p>
                          <h3 className="text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
                            مسئلہ {item.masalaNumber}: {item.title}
                          </h3>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-3 shrink-0">
                            {confirmDeleteId === item.id ? (
                              <span className="inline-flex items-center gap-3 text-sm">
                                <button
                                  type="button"
                                  disabled={deletingId === item.id}
                                  onClick={() => handleConfirmDelete(item)}
                                  className="text-[#F4A59B] hover:underline cursor-pointer"
                                >
                                  تصدیق کریں
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
                                >
                                  منسوخ کریں
                                </button>
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onEditMasala(item)}
                                  aria-label={`مسئلہ ${item.masalaNumber} میں ترمیم کریں`}
                                  className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`مسئلہ ${item.masalaNumber} حذف کریں`}
                                  className="p-1.5 text-[#B9C5BC] hover:text-[#F4A59B] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="text-lg sm:text-xl text-[#F4F1EA]/95 whitespace-pre-line">
                        {item.body}
                      </div>

                      {item.marjaNote && (
                        <p className="pt-3 border-t border-[#F4F1EA]/10 text-sm text-[#B9C5BC]">
                          {item.marjaNote}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
}
