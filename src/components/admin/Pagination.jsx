import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="px-4 py-3 border-t border-[#DFE3E8] bg-[#FAFAFB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#5E6670]">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Showing <strong className="text-[#14171A]">{startItem}</strong>–
          <strong className="text-[#14171A]">{endItem}</strong> of{' '}
          <strong className="text-[#14171A]">{totalItems}</strong>
        </span>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="px-2 py-1 text-[12px] bg-white border border-[#D1D5DB] rounded-[3px] text-[#14171A] focus:border-[#2D537E] focus:outline-none"
            >
              <option value={8}>8</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium bg-white border border-[#D1D5DB] rounded-[3px] text-[#14171A] hover:bg-[#F4F5F7] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>

        <span className="px-2.5 py-1 text-[12px] tabular-nums text-[#3C424A]">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium bg-white border border-[#D1D5DB] rounded-[3px] text-[#14171A] hover:bg-[#F4F5F7] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
