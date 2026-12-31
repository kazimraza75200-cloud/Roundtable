const MARQUEE_PHRASES = [
  'Fatimiyah Roundtable Diniyat & Activity Classes',
  'Qirat',
  'Manqabat',
  'Fatimiyah Girls in Scouting',
  'Fatimiyah Roundtable Diniyat & Activity Classes',
  'Qirat',
  'Manqabat',
  'Fatimiyah Girls in Scouting',
];

export function MarqueeBar() {
  return (
    <div
      role="region"
      aria-label="Program highlights"
      className="bg-[#061811] border-b border-[#C6A664]/25 overflow-hidden select-none"
    >
      <div className="marquee-track py-2.5 flex items-center whitespace-nowrap">
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1}
            className="flex items-center shrink-0"
          >
            {MARQUEE_PHRASES.map((phrase, idx) => (
              <span
                key={`${copyIndex}-${idx}`}
                className="inline-flex items-center shrink-0"
              >
                <span className="font-display text-sm sm:text-base tracking-[0.06em] text-[#DEC386] px-6">
                  {phrase}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[10px] text-[#C6A664]/65"
                >
                  ◆
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
