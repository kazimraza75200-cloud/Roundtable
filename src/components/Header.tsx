import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ROUNDTABLE_FORM_URL } from '../lib/models';

export type ActivePage =
  | 'home'
  | 'syllabus'
  | 'tauzeeh'
  | 'results'
  | 'classes'
  | 'notices'
  | 'portal';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

type NavEntry =
  | { kind: 'page'; page: ActivePage; label: string }
  | { kind: 'external'; href: string; label: string };

const NAV_ITEMS: NavEntry[] = [
  { kind: 'page', page: 'home', label: 'Home' },
  { kind: 'external', href: ROUNDTABLE_FORM_URL, label: 'Qirat' },
  { kind: 'external', href: ROUNDTABLE_FORM_URL, label: 'Manqabat' },
  { kind: 'page', page: 'syllabus', label: 'Syllabus' },
  { kind: 'page', page: 'tauzeeh', label: 'Tauzeeh-ul-Masail' },
  { kind: 'page', page: 'results', label: 'Result' },
  { kind: 'page', page: 'classes', label: 'Classes' },
];

export function Header({ activePage, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelectPage = (page: ActivePage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B2A1E]/95 backdrop-blur-sm border-b border-[#C6A664]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="font-display text-2xl font-semibold tracking-wide text-[#F4F1EA] whitespace-nowrap shrink-0 hover:text-[#DEC386] transition-colors cursor-pointer"
        >
          Fatmiyah Roundtable
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#B9C5BC]"
        >
          {NAV_ITEMS.map((item) => {
            if (item.kind === 'external') {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C6A664] hover:text-[#F4F1EA] transition-colors"
                >
                  {item.label}
                </a>
              );
            }
            const active = activePage === item.page;
            return (
              <button
                key={item.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleSelectPage(item.page)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C6A664] text-[#F4F1EA]'
                    : 'border-transparent hover:border-[#C6A664] hover:text-[#F4F1EA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={ROUNDTABLE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 min-h-[40px] text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors whitespace-nowrap shrink-0"
          >
            Register
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F4F1EA] hover:text-[#DEC386] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#082017] border-b border-[#C6A664]/20 px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            if (item.kind === 'external') {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base text-[#F4F1EA] border-b border-[#F4F1EA]/10 last:border-b-0 hover:text-[#DEC386] transition-colors"
                >
                  {item.label}
                </a>
              );
            }
            const active = activePage === item.page;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelectPage(item.page)}
                className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 last:border-b-0 transition-colors cursor-pointer ${
                  active ? 'text-[#DEC386]' : 'text-[#F4F1EA] hover:text-[#DEC386]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href={ROUNDTABLE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-3 w-full py-3 min-h-[44px] inline-flex items-center justify-center text-sm font-medium bg-[#C6A664] text-[#061811] hover:bg-[#DEC386] transition-colors"
          >
            Register
          </a>
        </nav>
      )}
    </header>
  );
}
