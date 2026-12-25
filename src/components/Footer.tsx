import { ROUNDTABLE_FORM_URL } from '../lib/models';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#061811] border-t border-[#C6A664]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-[#F4F1EA]/10">
          <div className="space-y-2 max-w-xl">
            <p className="font-display text-2xl font-semibold text-[#F4F1EA]">
              Fatmiyah Roundtable Diniyat Classes
            </p>
            <p className="text-sm text-[#B9C5BC]">
              Under the Management of Fatmiyah Girls Scout (Open) Group (Regd.)
            </p>
            <p className="text-xs text-[#B9C5BC]/80">
              Roundtable Qirat · Roundtable Manqabat · Diniyat Education
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#B9C5BC]">
            <a href="#overview" className="hover:text-[#F4F1EA] transition-colors">
              Home
            </a>
            <a href="#roundtable" className="hover:text-[#F4F1EA] transition-colors">
              Roundtable
            </a>
            <a href="#classes" className="hover:text-[#F4F1EA] transition-colors">
              Classes
            </a>
            <a href="#announcements" className="hover:text-[#F4F1EA] transition-colors">
              Notices
            </a>
            <a href="#organizer-portal" className="hover:text-[#F4F1EA] transition-colors">
              Organizer Portal
            </a>
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#DEC386] hover:text-[#F4F1EA] transition-colors"
            >
              Register
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#B9C5BC]/80">
          <p className="tabular-nums">
            © {year} Fatmiyah Girls Scout (Open) Group (Regd.)
          </p>
          <p>All records published directly by authorized management.</p>
        </div>
      </div>
    </footer>
  );
}
