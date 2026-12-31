import { ExternalLink } from 'lucide-react';
import {
  MANQABAT_FORM_URL,
  QIRAT_FORM_URL,
  ROUNDTABLE_FORM_URL,
  WHATSAPP_GROUP_URL,
  type OrganizationProfile,
} from '../lib/models';

interface HeroSectionProps {
  profile: OrganizationProfile | null;
  classCount: number;
  lineupCount: number;
  announcementCount: number;
  loading: boolean;
  onViewClasses: () => void;
}

export function HeroSection({
  profile,
  classCount,
  lineupCount,
  announcementCount,
  loading,
  onViewClasses,
}: HeroSectionProps) {
  const regStatus = profile?.registrationStatus ?? 'Open';

  return (
    <section
      id="overview"
      className="bg-[#0B2A1E] border-b border-[#C6A664]/20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <p className="text-xs sm:text-sm tracking-[0.06em] text-[#DEC386] leading-relaxed">
                Under the Management of Fatimiyah Girls Scout (Open) Group (Regd.)
              </p>

              <h1 className="font-display text-[clamp(2.65rem,5vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.01em] text-[#F4F1EA]">
                Fatimiyah Roundtable
                <br />
                Diniyat &amp; Activity Classes
              </h1>

              <p className="text-base sm:text-lg text-[#D5DDD7] leading-relaxed max-w-xl">
                A dedicated platform for foundational Diniyat learning and structured
                Qirat and Manqabat gatherings, curated directly by the
                management of Fatimiyah Girls Scout (Open) Group (Regd.).
              </p>

              {profile?.missionStatement && (
                <p className="text-sm sm:text-base text-[#B9C5BC] leading-relaxed max-w-xl pt-2 border-t border-[#F4F1EA]/12">
                  {profile.missionStatement}
                </p>
              )}
            </div>
          </div>

          {/* Right side: Official 2027 Registration Poster */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <figure className="w-full max-w-md lg:max-w-[460px] flex flex-col">
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open WhatsApp group for Fatimiyah Girl Scouts 2027 Registration"
                className="block border border-[#C6A664]/35 hover:border-[#DEC386] bg-[#061811] overflow-hidden transition-colors cursor-pointer"
              >
                <img
                  src="/assets/aistudio/IMG-20261231-WA0017_b02763e3.jpg"
                  alt="Fatimiyah Girl Scouts (Open) Group (Regd.) 2027 Registration poster for Qirat & Manqabat Competition and Round Table Diniyat & Activity Classes"
                  className="w-full h-auto object-contain block"
                />
              </a>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B9C5BC]">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#DEC386] hover:text-[#F4F1EA] border-b border-[#C6A664]/50 pb-0.5 transition-colors"
                >
                  <span>Join WhatsApp Group</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
                <span className="text-[#C6A664]/90">
                  Fatimiyah Girls Scout (Open) Group (Regd.)
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Registration action row: Roundtable, Qirat & Manqabat side-by-side */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Register for Roundtable</span>
            </a>
            <a
              href={QIRAT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Register for Qirat</span>
            </a>
            <a
              href={MANQABAT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Register for Manqabat</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onViewClasses}
            className="self-start sm:self-auto py-2 text-sm font-medium text-[#F4F1EA] border-b border-[#C6A664]/60 hover:border-[#DEC386] hover:text-[#DEC386] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Class Schedule
          </button>
        </div>

        {/* Operational summary strip — strictly real database counts */}
        <div className="mt-10 pt-8 border-t border-[#C6A664]/20 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Scheduled Classes</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : classCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Roundtable Lineup</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : lineupCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Official Notices</p>
            <p className="font-display text-3xl font-semibold text-[#F4F1EA] tabular-nums">
              {loading ? '—' : announcementCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#B9C5BC] mb-1.5">Registration Window</p>
            <p className="font-display text-3xl font-semibold text-[#DEC386]">
              {loading ? '—' : regStatus}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
