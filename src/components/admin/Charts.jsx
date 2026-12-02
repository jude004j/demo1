/**
 * Enterprise-grade SVG & proportional bar charts driven strictly by live MongoDB aggregations.
 */

export function MonthlyTrendsChart({ data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const totalCount = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="px-4 py-3 border-b border-[#DFE3E8] flex items-center justify-between">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#14171A]">
            Monthly Enquiry Volume
          </h3>
          <p className="text-[12px] text-[#7A828C]">
            6-month rolling intake from public forms
          </p>
        </div>
        <span className="text-[12px] font-semibold tabular-nums text-[#14171A] bg-[#F4F5F7] border border-[#DFE3E8] px-2 py-0.5 rounded-[3px]">
          {totalCount} recorded
        </span>
      </div>

      <div className="p-4">
        <div className="relative h-44 flex items-end gap-3 sm:gap-4 pt-5 border-b border-[#DFE3E8]">
          {/* Subtle reference gridlines */}
          <div className="absolute inset-x-0 top-5 border-t border-dashed border-[#ECEFF3] pointer-events-none" />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#ECEFF3] pointer-events-none" />

          {data.map((item) => {
            const heightPct = totalCount === 0 ? 0 : Math.round((item.count / maxVal) * 100);
            return (
              <div
                key={item.label}
                className="relative z-10 flex-1 flex flex-col items-center h-full justify-end"
              >
                <span className="text-[11px] font-medium tabular-nums text-[#3C424A] mb-1">
                  {item.count}
                </span>
                <div className="w-full max-w-[36px] bg-[#F4F5F7] h-full flex items-end rounded-t-[2px] overflow-hidden">
                  <div
                    className="w-full bg-[#2D537E]"
                    style={{
                      height: `${heightPct}%`,
                      minHeight: item.count > 0 ? '4px' : '0px',
                    }}
                    title={`${item.label}: ${item.count} enquiries`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3 sm:gap-4 pt-2">
          {data.map((item) => (
            <div
              key={item.label}
              className="flex-1 text-center text-[11px] font-medium text-[#5E6670] tabular-nums"
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HorizontalDistributionChart({
  title,
  subtitle,
  items = [],
  emptyText = 'No records recorded yet.',
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col">
      <div className="px-4 py-3 border-b border-[#DFE3E8]">
        <h3 className="text-[13.5px] font-semibold text-[#14171A]">{title}</h3>
        {subtitle && <p className="text-[12px] text-[#7A828C]">{subtitle}</p>}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-center">
        {items.length === 0 || total === 0 ? (
          <div className="py-8 text-center text-[12.5px] text-[#7A828C] bg-[#FAFAFB] border border-dashed border-[#DFE3E8] rounded-[3px]">
            {emptyText}
          </div>
        ) : (
          <div className="space-y-3.5">
            {items.map((item) => {
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#14171A]">{item.label}</span>
                    <span className="tabular-nums text-[#3C424A]">
                      {item.count} <span className="text-[#7A828C]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#ECEFF3] rounded-[2px] overflow-hidden">
                    <div
                      className={`h-full ${item.colorClass || 'bg-[#2D537E]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
