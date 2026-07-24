// components/common/Pagination.jsx
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const [pageInput, setPageInput] = useState(page);

  useEffect(() => {
    setPageInput(page);
  }, [page]);

  const handlePageSubmit = () => {
    const pageNumber = Number(pageInput);

    if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages) {
      onPageChange(pageNumber);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border p-4">
      <div className="text-sm text-muted-foreground">
        Showing {(page - 1) * limit + 1} - {Math.min(page * limit, total)} of{" "}
        {total}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* Page Size */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page</span>

          <select
            value={limit}
            onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
            className="rounded-md border border-border bg-background px-2 py-1 text-sm"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="text-sm">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Go To Page */}
        {/* <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Go to page</span>

          <input
            type="number"
            min={1}
            max={totalPages}
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handlePageSubmit();
              }
            }}
            className="w-16 rounded-md border border-border px-2 py-1 text-sm"
          />

          <button
            onClick={handlePageSubmit}
            className="rounded-md border border-border px-3 py-1 text-sm"
          >
            Go
          </button>
        </div> */}
      </div>
    </div>
  );
}

// import { ChevronLeft, ChevronRight } from "lucide-react";

// export default function Pagination({ page, total, limit, onPageChange }) {
//   const totalPages = Math.ceil(total / limit);

//   return (
//     <div className="flex items-center justify-between border-t border-border p-4">
//       <div className="text-sm text-muted-foreground">
//         Showing {(page - 1) * limit + 1} -{Math.min(page * limit, total)} of{" "}
//         {total}
//       </div>

//       <div className="flex items-center gap-2">
//         <button
//           disabled={page === 1}
//           onClick={() => onPageChange(page - 1)}
//           className="rounded border px-3 py-1 disabled:opacity-50"
//         >
//           <ChevronLeft size={16} />
//         </button>

//         <span className="text-sm">
//           Page {page} of {totalPages}
//         </span>

//         <button
//           disabled={page === totalPages}
//           onClick={() => onPageChange(page + 1)}
//           className="rounded border px-3 py-1 disabled:opacity-50"
//         >
//           <ChevronRight size={16} />
//         </button>
//       </div>
//     </div>
//   );
// }
