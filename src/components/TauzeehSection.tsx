import { useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { MasalaRecord } from '../lib/models';
import {
  COMPLETE_CHAPTER_INDEX,
  SISTANI_URDU_URL,
  VERIFIED_MASAIL,
} from '../lib/tauzeehData';

interface TauzeehSectionProps {
  items: MasalaRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddMasala: () => void;
  onEditMasala: (item: MasalaRecord) => void;
  onDeleteMasala: (item: MasalaRecord) => Promise<void>;
}

type DisplayMasala = {
  id: string;
  masalaNumber: number;
  chapter: string;
  title: string;
  body: string;
  marjaNote: string;
  source: 'reference' | 'custom';
  original?: MasalaRecord;
};

export function TauzeehSection({
  items,
  loading,
  isAdmin,
  onAddMasala,
  onEditMasala,
  onDeleteMasala,
}: TauzeehSectionProps) {
  const [selectedChapter, setSelectedChapter] = useState<string>('تمام');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const combined = useMemo<DisplayMasala[]>(() => {
    const customEntries: DisplayMasala[] = items.map((item) => ({
      id: item.id,
      masalaNumber: item.masalaNumber,
      chapter: item.chapter,
      title: item.title,
      body: item.body,
      marjaNote: item.marjaNote,
      source: 'custom',
      original: item,
    }));

    const referenceEntries: DisplayMasala[] = VERIFIED_MASAIL.map((ref) => ({
      id: ref.id,
      masalaNumber: ref.masalaNumber,
      chapter: ref.chapter,
      title: ref.title,
      body: ref.body,
      marjaNote: ref.marjaNote,
      source: 'reference',
    }));

    return [...referenceEntries, ...customEntries].sort(
      (a, b) => a.masalaNumber - b.masalaNumber
    );
  }, [items]);

  const chapters = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of combined) {
      const ch = item.chapter.trim();
      if (ch && !seen.has(ch)) {
        seen.add(ch);
        list.push(ch);
      }
    }
    return list;
  }, [combined]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combined.filter((item) => {
      if (selectedChapter !== 'تمام' && item.chapter.trim() !== selectedChapter) {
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
    });
  }, [combined, selectedChapter, searchQuery]);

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
      className="scroll-mt-16 bg-[#0B2A1E] border-b border-[#C6A664]/20 py-14 lg:py-20 font-urdu"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Urdu Editorial Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C6A664]/25">
          <div className="max-w-2xl">
            <p className="text-sm text-[#DEC386] mb-2">
              دینیات مطالعہ — اردو متن (پی ڈی ایف کے بغیر)
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4F1EA]">
              توضیح المسائل
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#D5DDD7]">
              آیت اللہ العظمیٰ سید علی حسینی سیستانی (دام ظلہ) کے فتاویٰ کے مطابق
              بنیادی شرعی مسائل اردو متن کی صورت میں۔ آپ باب منتخب کر سکتے ہیں یا
              مسئلہ نمبر اور الفاظ سے تلاش کر سکتے ہیں۔
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
            <a
              href={SISTANI_URDU_URL}
              target="_blank"
              rel="noopener noreferrer"
              dir="rtl"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs font-medium border border-[#C6A664]/60 text-[#DEC386] hover:bg-[#C6A664] hover:text-[#061811] transition-colors whitespace-nowrap"
            >
              <span>توضیح المسائل جامع (مکمل اردو متن)</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            {isAdmin && (
              <button
                type="button"
                onClick={onAddMasala}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>نیا مسئلہ شامل کریں</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Chapter Tabs */}
        <div className="py-6 border-b border-[#F4F1EA]/12 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#B9C5BC] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                dir="rtl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="مسئلہ نمبر، باب یا لفظ تلاش کریں..."
                aria-label="توضیح المسائل میں تلاش کریں"
                className="w-full pr-10 pl-4 py-2 text-sm bg-[#082017] border border-[#C6A664]/30 text-[#F4F1EA] placeholder:text-[#B9C5BC]/70 focus:border-[#C6A664] focus:outline-none"
              />
            </div>

            <p className="text-xs text-[#B9C5BC] tabular-nums">
              {loading
                ? 'اضافی مسائل لوڈ ہو رہے ہیں...'
                : `کل ${combined.length} میں سے ${filtered.length} مسائل دکھائے جا رہے ہیں`}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="ابواب کے لحاظ سے منتخب کریں"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#F4F1EA]/10"
          >
            {['تمام', ...chapters].map((chapter) => {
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
        </div>

        {/* Rulings List */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-2xl text-[#F4F1EA]">کوئی مطابق مسئلہ نہیں ملا</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedChapter('تمام');
              }}
              className="text-sm text-[#DEC386] border-b border-[#C6A664]/60 pb-0.5 hover:text-[#F4F1EA] cursor-pointer"
            >
              تلاش اور فلٹر صاف کریں
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F4F1EA]/12">
            {filtered.map((item) => (
              <article key={item.id} className="py-8 sm:py-10 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-xl sm:text-2xl font-semibold text-[#DEC386] tabular-nums">
                      مسئلہ {item.masalaNumber}
                    </span>
                    <span className="text-xs text-[#B9C5BC]">{item.chapter}</span>
                  </div>

                  {isAdmin && item.source === 'custom' && item.original && (
                    <div className="flex items-center gap-3">
                      {confirmDeleteId === item.id ? (
                        <span className="inline-flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleConfirmDelete(item.original!)}
                            className="text-[#F4A59B] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === item.id ? 'حذف ہو رہا ہے...' : 'تصدیق'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#B9C5BC] hover:text-[#F4F1EA] cursor-pointer"
                          >
                            منسوخ
                          </button>
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditMasala(item.original!)}
                            aria-label={`ترمیم مسئلہ ${item.masalaNumber}`}
                            className="p-1.5 text-[#B9C5BC] hover:text-[#DEC386] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`حذف مسئلہ ${item.masalaNumber}`}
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
                  className="text-xl sm:text-2xl font-semibold text-[#F4F1EA]"
                >
                  {item.title}
                </h2>

                <div
                  dir="auto"
                  className="text-base sm:text-[1.0625rem] text-[#E4E9E5] whitespace-pre-line max-w-3xl"
                >
                  {item.body}
                </div>

                {item.marjaNote && (
                  <p dir="auto" className="text-xs text-[#B9C5BC]/85 pt-1">
                    {item.marjaNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Complete Urdu Table of Contents & Online Text Link */}
        <div className="mt-8 pt-10 border-t border-[#C6A664]/25 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl font-semibold text-[#F4F1EA]">
                مکمل توضیح المسائل جامع — فہرستِ ابواب
              </h2>
              <p className="text-sm text-[#B9C5BC]">
                اوپر بنیادی دینیات مسائل اردو متن میں شامل ہیں۔ مکمل کتاب کے تمام ابواب
                اور تفصیلی مسائل براہِ راست اردو ویب متن میں پڑھنے کے لیے سرکاری صفحہ{' '}
                <a
                  href={SISTANI_URDU_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] inline-block"
                >
                  sistani.org/urdu/book/26352/
                </a>{' '}
                کھولیں (یہ پی ڈی ایف نہیں، براہِ راست اردو متن ہے)۔
              </p>
            </div>

            <a
              href={SISTANI_URDU_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>مکمل اردو متن کھولیں</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-2.5 pt-2 text-sm text-[#D5DDD7]">
            {COMPLETE_CHAPTER_INDEX.map((title) => (
              <li key={title} className="border-b border-[#F4F1EA]/10">
                <a
                  href={SISTANI_URDU_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 flex items-center justify-between gap-2 hover:text-[#DEC386] transition-colors"
                >
                  <span>{title}</span>
                  <ExternalLink
                    className="w-3 h-3 shrink-0 opacity-60"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
