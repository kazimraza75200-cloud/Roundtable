import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Menu,
  Mic2,
  ScrollText,
  X,
} from 'lucide-react';
import type { SyllabusFilter } from './SyllabusSection';

export type ActivePage =
  | 'home'
  | 'qirat'
  | 'manqabat'
  | 'syllabus'
  | 'tauzeeh'
  | 'results'
  | 'classes'
  | 'notices'
  | 'portal';

interface HeaderProps {
  activePage: ActivePage;
  activeSyllabusFilter: SyllabusFilter;
  onNavigate: (page: ActivePage) => void;
  onSelectSyllabus: (filter: SyllabusFilter) => void;
}

const SYLLABUS_MENU_ITEMS: {
  filter: SyllabusFilter;
  label: string;
  Icon: typeof BookOpen;
}[] = [
  { filter: 'Qirat', label: 'Qirat Syllabus', Icon: BookOpen },
  { filter: 'Manqabat', label: 'Manqabat Syllabus', Icon: Mic2 },
  { filter: 'All', label: 'All Syllabus', Icon: ScrollText },
];

export function Header({
  activePage,
  activeSyllabusFilter,
  onNavigate,
  onSelectSyllabus,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!syllabusOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setSyllabusOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSyllabusOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [syllabusOpen]);

  const handleSelectPage = (page: ActivePage) => {
    setMobileOpen(false);
    setSyllabusOpen(false);
    setMobileSyllabusOpen(false);
    onNavigate(page);
  };

  const handlePickSyllabus = (filter: SyllabusFilter) => {
    setMobileOpen(false);
    setSyllabusOpen(false);
    setMobileSyllabusOpen(false);
    onSelectSyllabus(filter);
  };

  const linkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
      active
        ? 'border-[#C6A664] text-[#F4F1EA]'
        : 'border-transparent hover:border-[#C6A664] hover:text-[#F4F1EA]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#0B2A1E]/95 backdrop-blur-sm border-b border-[#C6A664]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="font-display text-2xl font-semibold tracking-wide text-[#F4F1EA] whitespace-nowrap shrink-0 hover:text-[#DEC386] transition-colors cursor-pointer"
        >
          Fatimiyah Roundtable
        </button>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#B9C5BC]"
        >
          <button
            type="button"
            aria-current={activePage === 'home' ? 'page' : undefined}
            onClick={() => handleSelectPage('home')}
            className={linkClass(activePage === 'home')}
          >
            Home
          </button>

          <button
            type="button"
            aria-current={activePage === 'qirat' ? 'page' : undefined}
            onClick={() => handleSelectPage('qirat')}
            className={linkClass(activePage === 'qirat')}
          >
            Qirat
          </button>

          <button
            type="button"
            aria-current={activePage === 'manqabat' ? 'page' : undefined}
            onClick={() => handleSelectPage('manqabat')}
            className={linkClass(activePage === 'manqabat')}
          >
            Manqabat
          </button>

          {/* Syllabus Dropdown with Qirat Syllabus & Manqabat Syllabus icons */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={syllabusOpen}
              aria-current={activePage === 'syllabus' ? 'page' : undefined}
              onClick={() => setSyllabusOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                activePage === 'syllabus' || syllabusOpen
                  ? 'border-[#C6A664] text-[#F4F1EA]'
                  : 'border-transparent hover:border-[#C6A664] hover:text-[#F4F1EA]'
              }`}
            >
              <span>Syllabus</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#C6A664] transition-transform ${
                  syllabusOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {syllabusOpen && (
              <div
                role="menu"
                aria-label="Syllabus menu"
                className="absolute left-0 top-full mt-3 w-56 bg-[#082017] border border-[#C6A664]/30 shadow-xl z-50 divide-y divide-[#F4F1EA]/10"
              >
                {SYLLABUS_MENU_ITEMS.map(({ filter, label, Icon }) => {
                  const isActive =
                    activePage === 'syllabus' && activeSyllabusFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="menuitem"
                      onClick={() => handlePickSyllabus(filter)}
                      className={`w-full px-4 py-3 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0F3526] text-[#DEC386]'
                          : 'text-[#F4F1EA] hover:bg-[#0F3526] hover:text-[#DEC386]'
                      }`}
                    >
                      <Icon
                        className="w-4 h-4 text-[#C6A664] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-current={activePage === 'tauzeeh' ? 'page' : undefined}
            onClick={() => handleSelectPage('tauzeeh')}
            className={linkClass(activePage === 'tauzeeh')}
          >
            Tauzeeh Ul-Masail
          </button>

          <button
            type="button"
            aria-current={activePage === 'results' ? 'page' : undefined}
            onClick={() => handleSelectPage('results')}
            className={linkClass(activePage === 'results')}
          >
            Result
          </button>

          <button
            type="button"
            aria-current={activePage === 'classes' ? 'page' : undefined}
            onClick={() => handleSelectPage('classes')}
            className={linkClass(activePage === 'classes')}
          >
            Classes
          </button>
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F4F1EA] hover:text-[#DEC386] transition-colors cursor-pointer shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#082017] border-b border-[#C6A664]/20 px-5 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 transition-colors cursor-pointer ${
              activePage === 'home'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('qirat')}
            className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 transition-colors cursor-pointer ${
              activePage === 'qirat'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Qirat
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('manqabat')}
            className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 transition-colors cursor-pointer ${
              activePage === 'manqabat'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Manqabat
          </button>

          {/* Mobile Syllabus Submenu */}
          <div className="border-b border-[#F4F1EA]/10">
            <button
              type="button"
              aria-expanded={mobileSyllabusOpen}
              onClick={() => setMobileSyllabusOpen((prev) => !prev)}
              className={`w-full py-3 flex items-center justify-between text-base transition-colors cursor-pointer ${
                activePage === 'syllabus'
                  ? 'text-[#DEC386]'
                  : 'text-[#F4F1EA] hover:text-[#DEC386]'
              }`}
            >
              <span>Syllabus</span>
              <ChevronDown
                className={`w-4 h-4 text-[#C6A664] transition-transform ${
                  mobileSyllabusOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {mobileSyllabusOpen && (
              <div className="pb-2 pl-4 flex flex-col gap-1">
                {SYLLABUS_MENU_ITEMS.map(({ filter, label, Icon }) => {
                  const isActive =
                    activePage === 'syllabus' && activeSyllabusFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => handlePickSyllabus(filter)}
                      className={`py-2.5 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#DEC386]'
                          : 'text-[#D5DDD7] hover:text-[#DEC386]'
                      }`}
                    >
                      <Icon
                        className="w-4 h-4 text-[#C6A664] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSelectPage('tauzeeh')}
            className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 transition-colors cursor-pointer ${
              activePage === 'tauzeeh'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Tauzeeh Ul-Masail
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('results')}
            className={`py-3 text-left text-base border-b border-[#F4F1EA]/10 transition-colors cursor-pointer ${
              activePage === 'results'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Result
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('classes')}
            className={`py-3 text-left text-base transition-colors cursor-pointer ${
              activePage === 'classes'
                ? 'text-[#DEC386]'
                : 'text-[#F4F1EA] hover:text-[#DEC386]'
            }`}
          >
            Classes
          </button>
        </nav>
      )}
    </header>
  );
}
