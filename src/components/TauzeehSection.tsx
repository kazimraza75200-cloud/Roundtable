import { useMemo, useState } from 'react';
import {
  ArrowUpNarrowWide,
  ChevronDown,
  ChevronLeft,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { MasalaRecord } from '../lib/models';
import {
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
              فتووں کی کتابیں — متنی نسخہ
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
              توضیح المسائل جامع
            </h1>
            <p className="text-base text-[#B9C5BC]">
              {TAUZEEH_SOURCE_LABEL}
            </p>
            <p className="text-sm text-[#B9C5BC]/90 tabular-nums">
              {TAUZEEH_TOC_GROUPS.length} ابواب · {TAUZEEH_TOTAL_TOPICS} عناوین ·{' '}
              {allRulings.length} شائع شدہ اردو مسائل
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
      </div>
    </section>
  );
}
