import { BookOpen } from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#061811] border-t border-[#C6A664]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="pb-8 border-b border-[#F4F1EA]/10">
          <div className="flex items-start gap-4 max-w-xl">
            <div
              aria-hidden="true"
              className="mt-1 shrink-0 w-10 h-10 border border-[#C6A664]/45 bg-[#0B2A1E] flex items-center justify-center text-[#C6A664]"
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-2">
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
