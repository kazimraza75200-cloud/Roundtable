import { ROUNDTABLE_FORM_URL } from '../lib/models';
import type { ActivePage } from './Header';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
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
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Home
            </button>
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Qirat
            </a>
            <a
              href={ROUNDTABLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Manqabat
            </a>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Syllabus
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tauzeeh')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Tauzeeh-ul-Masail
            </button>
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Result
            </button>
            <button
              type="button"
              onClick={() => onNavigate('classes')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Classes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Notices
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Organizer Portal
            </button>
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
