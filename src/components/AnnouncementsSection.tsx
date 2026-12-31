import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORIES,
  formatTimestamp,
  type Announcement,
  type AnnouncementCategory,
  type OrganizationProfile,
} from '../lib/models';
import { ImageWithFallback } from './ImageWithFallback';

interface AnnouncementsSectionProps {
  announcements: Announcement[];
  profile: OrganizationProfile | null;
  loading: boolean;
  isAdmin: boolean;
  onAddAnnouncement: () => void;
  onEditAnnouncement: (item: Announcement) => void;
  onDeleteAnnouncement: (item: Announcement) => Promise<void>;
  onEditProfile: () => void;
}

type CategoryFilter = 'All' | AnnouncementCategory;

export function AnnouncementsSection({
  announcements,
  profile,
  loading,
  isAdmin,
  onAddAnnouncement,
  onEditAnnouncement,
  onDeleteAnnouncement,
  onEditProfile,
}: AnnouncementsSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return announcements;
    return announcements.filter((item) => item.category === filter);
  }, [announcements, filter]);

  const handleConfirmDelete = async (item: Announcement) => {
    setDeletingId(item.id);
    try {
      await onDeleteAnnouncement(item);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const hasOrgDetails = Boolean(
    profile &&
      (profile.venueAddress ||
        profile.officeHours ||
        profile.contactPhone ||
        profile.contactEmail)
  );

  return (
    <section
      id="announcements"
      className="scroll-mt-16 bg-[#082017] border-b border-[#C6A664]/20 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Main column: Official Announcements (70%) */}
          <div className="lg:col-span-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-[#C6A664]/25">
              <div>
                <p className="text-xs tracking-[0.06em] text-[#DEC386] mb-3">
                  Circulars &amp; Updates
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                  Official Announcements
                </h2>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={onAddAnnouncement}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Post Notice
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter announcements"
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              {(['All', ...ANNOUNCEMENT_CATEGORIES] as CategoryFilter[]).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#C6A664] bg-[#C6A664] text-[#061811]'
                        : 'border-[#F4F1EA]/15 text-[#B9C5BC] hover:border-[#C6A664]/60 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="py-12 text-sm text-[#B9C5BC]">
                Loading official announcements...
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-6 py-14 border-y border-[#F4F1EA]/10">
                <p className="font-display text-2xl text-[#F4F1EA] mb-2">
                  No announcements posted yet
                </p>
                <p className="text-sm text-[#B9C5BC] max-w-md leading-relaxed">
                  {filter === 'All'
                    ? 'Circulars, Roundtable dates, and class updates published by Fatimiyah Girls Scout (Open) Group (Regd.) will be listed here.'
                    : `No notices under ${filter} have been published yet.`}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onAddAnnouncement}
                    className="mt-5 px-5 py-2.5 text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors cursor-pointer"
                  >
                    Publish First Notice
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#F4F1EA]/12">
                {filtered.map((item) => {
                  const postedDate = formatTimestamp(item.createdAt);
                  return (
                    <article key={item.id} className="py-7 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#B9C5BC]">
                          <span className="text-[#DEC386]">{item.category}</span>
                          {item.eventDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{item.eventDate}</span>
                            </>
                          )}
                          {postedDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">Posted {postedDate}</span>
                            </>
                          )}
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
                                  onClick={() => onEditAnnouncement(item)}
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

                      <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#D5DDD7] leading-relaxed whitespace-pre-line max-w-prose">
                        {item.body}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right margin rail: Management Seal & Official Details (30%) */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="aspect-square w-36 sm:w-44 overflow-hidden border border-[#C6A664]/30 bg-[#061811]">
              <ImageWithFallback
                src="/src/assets/images/geometric_rosette_emblem_1798203307024.jpg"
                alt="Carved eight-pointed brass geometric rosette inlaid in bottle green marble"
                fallbackLabel="Management Seal"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="space-y-2 pb-6 border-b border-[#C6A664]/20">
              <p className="text-xs tracking-[0.06em] text-[#DEC386]">
                Governing Body
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#F4F1EA] leading-snug">
                Fatimiyah Girls Scout (Open) Group (Regd.)
              </h3>
            </div>

            {hasOrgDetails ? (
              <dl className="space-y-4 text-sm">
                {profile?.venueAddress && (
                  <div className="pb-4 border-b border-[#F4F1EA]/10">
                    <dt className="text-xs text-[#B9C5BC] mb-1">Venue</dt>
                    <dd className="text-[#F4F1EA] leading-relaxed">
                      {profile.venueAddress}
                    </dd>
                  </div>
                )}
                {profile?.officeHours && (
                  <div className="pb-4 border-b border-[#F4F1EA]/10">
                    <dt className="text-xs text-[#B9C5BC] mb-1">Hours</dt>
                    <dd className="text-[#F4F1EA] tabular-nums">{profile.officeHours}</dd>
                  </div>
                )}
                {profile?.contactPhone && (
                  <div className="pb-4 border-b border-[#F4F1EA]/10">
                    <dt className="text-xs text-[#B9C5BC] mb-1">Telephone</dt>
                    <dd className="text-[#F4F1EA] tabular-nums">
                      {profile.contactPhone}
                    </dd>
                  </div>
                )}
                {profile?.contactEmail && (
                  <div className="pb-4 border-b border-[#F4F1EA]/10">
                    <dt className="text-xs text-[#B9C5BC] mb-1">Email</dt>
                    <dd className="text-[#F4F1EA] break-all">{profile.contactEmail}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-sm text-[#B9C5BC] leading-relaxed">
                Venue address, office hours, and official contact details have not been
                published yet.
              </p>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={onEditProfile}
                className="py-1.5 text-sm font-medium text-[#DEC386] border-b border-[#C6A664]/60 hover:text-[#F4F1EA] transition-colors cursor-pointer"
              >
                Edit Management Details
              </button>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
