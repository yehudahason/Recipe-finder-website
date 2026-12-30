import type { RecipeFilters as Filters } from "../utils/recipes";

function TimeFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: number[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      aria-label={label}
      className="recipe-filter h-10 min-w-0 max-w-full rounded-lg border bg-white px-4 md:px-2 lg:px-4"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{label}</option>
      {options.map((minutes) => (
        <option key={minutes} value={minutes}>
          {minutes} mins
        </option>
      ))}
      <option value="any">Any</option>
    </select>
  );
}

export default function RecipeFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  return (
    <div
      role="search"
      aria-label="Find recipes"
      className="flex items-center w-full max-w-360 justify-between gap-4 md:flex-row flex-col text-preset-7 text-gray-700"
    >
      <div className="flex gap-4 md:flex-row md:flex-wrap flex-col lg:max-w-fit md:w-1/2 max-w-full w-full">
        <TimeFilter
          label="Max Prep Time"
          value={filters.prep}
          options={[0, 5, 10, 15]}
          onChange={(prep) => onChange({ ...filters, prep })}
        />
        <TimeFilter
          label="Max Cook Time"
          value={filters.cook}
          options={[0, 5, 10, 15, 20]}
          onChange={(cook) => onChange({ ...filters, cook })}
        />
      </div>
      <div className="relative w-full lg:max-w-fit md:w-4/9">
        <svg
          aria-hidden="true"
          focusable="false"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.35-4.35m0 0A7.65 7.65 0 1 0 5.83 5.83a7.65 7.65 0 0 0 10.82 10.82Z"
          />
        </svg>
        <input
          aria-label="Search by name or ingredient"
          type="search"
          placeholder="Search by name or ingredient..."
          className="recipe-filter h-10 rounded-lg border bg-white pl-10 pr-4 w-full lg:w-82"
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
        />
      </div>
    </div>
  );
}
