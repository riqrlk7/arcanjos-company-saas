import { ChevronLeft, ChevronRight } from "lucide-react";

interface MonthFilterProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function MonthFilter({ month, year, onChange }: MonthFilterProps) {
  const label = new Date(year, month).toLocaleString("pt-BR", { month: "long", year: "numeric" });

  const prev = () => {
    if (month === 0) onChange(11, year - 1);
    else onChange(month - 1, year);
  };

  const next = () => {
    if (month === 11) onChange(0, year + 1);
    else onChange(month + 1, year);
  };

  return (
    <div className="flex items-center gap-2 bg-secondary border border-border rounded-lg px-2 py-1">
      <button onClick={prev} className="p-1 hover:bg-muted rounded transition-colors">
        <ChevronLeft className="h-4 w-4 text-muted-foreground" />
      </button>
      <span className="text-sm font-medium text-foreground capitalize min-w-[140px] text-center">{label}</span>
      <button onClick={next} className="p-1 hover:bg-muted rounded transition-colors">
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>
    </div>
  );
}

export function filterByMonth<T extends { created_at?: string; data?: string }>(items: T[], month: number, year: number, dateField: keyof T = "created_at"): T[] {
  return items.filter((item) => {
    const d = new Date(item[dateField] as string);
    return d.getMonth() === month && d.getFullYear() === year;
  });
}
