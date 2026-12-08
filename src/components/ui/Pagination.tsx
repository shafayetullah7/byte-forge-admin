import { Show } from "solid-js";
import { Button } from "./Button";
import type { PaginationMeta } from "~/lib/api/types";

export interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  showLimitSelector?: boolean;
  limitOptions?: number[];
}

/**
 * Reusable pagination component for paginated lists
 * 
 * @example
 * ```tsx
 * <Pagination
 *   meta={shopsData()?.meta}
 *   onPageChange={(page) => setPage(page)}
 *   onLimitChange={(limit) => setLimit(limit)}
 *   showLimitSelector={true}
 * />
 * ```
 */
export function Pagination(props: PaginationProps) {
  const meta = () => props.meta;
  const startIndex = () => meta().total === 0 ? 0 : (meta().page - 1) * meta().limit + 1;
  const endIndex = () => Math.min(meta().page * meta().limit, meta().total);

  return (
    <Show when={meta().totalPages > 1 || meta().page > 1 || (props.showLimitSelector && props.onLimitChange)}>
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 bg-white">
      {/* Info */}
      <div class="text-sm text-slate-600">
        Showing {startIndex()} to {endIndex()} of {meta().total} results
      </div>

      {/* Controls */}
      <div class="flex items-center gap-4">
        {/* Limit Selector */}
        {props.showLimitSelector && props.onLimitChange && (
          <select
            class="h-9 px-3 py-1 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 outline-none focus:ring-2 focus:ring-primary-green-500 focus:border-primary-green-500"
            value={meta().limit}
            onChange={(e) => props.onLimitChange?.(Number(e.currentTarget.value))}
          >
            {(props.limitOptions ?? [10, 20, 50, 100]).map((limit) => (
              <option value={limit}>
                {limit} per page
              </option>
            ))}
          </select>
        )}

        {/* Navigation */}
        <div class="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!meta().hasPrevious}
            onClick={() => props.onPageChange(meta().page - 1)}
          >
            Previous
          </Button>

          <span class="flex items-center px-3 text-sm font-medium text-slate-600">
            Page {meta().page} of {Math.max(1, meta().totalPages)}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={!meta().hasNext}
            onClick={() => props.onPageChange(meta().page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
    </Show>
  );
}
