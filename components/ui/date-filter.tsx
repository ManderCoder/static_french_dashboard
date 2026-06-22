"use client";

import { memo, useState, useEffect, useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths } from "date-fns";
import { fr } from "date-fns/locale";
import {
  DateRange as DateRangeCalendar,
  Range,
  RangeKeyDict,
} from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

export type DateRange = "" | "day" | "week" | "month" | "year" | "custom";

interface DateRangeOption {
  value: DateRange;
  label: string;
}

interface DateFilterProps {
  selectedRange: DateRange;
  onRangeChange: (range: DateRange) => void;
  customStartDate?: string;
  customEndDate?: string;
  onCustomDateChange?: (start: string, end: string) => void;
}

const dateRangeOptions: DateRangeOption[] = [
  { value: "day", label: "Jour" },
  { value: "week", label: "Semaine" },
  { value: "month", label: "Mois" },
  { value: "year", label: "Année" },
  { value: "custom", label: "Personnalisé" },
];

function DateFilterComponent({
  selectedRange,
  onRangeChange,
  customStartDate,
  customEndDate,
  onCustomDateChange,
}: DateFilterProps) {
  const [selection, setSelection] = useState<Range>({
    startDate: customStartDate ? new Date(customStartDate) : new Date(),
    endDate: customEndDate ? new Date(customEndDate) : new Date(),
    key: "selection",
  });
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    setSelection({
      startDate: customStartDate ? new Date(customStartDate) : new Date(),
      endDate: customEndDate ? new Date(customEndDate) : new Date(),
      key: "selection",
    });
  }, [customStartDate, customEndDate]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSelect = (ranges: RangeKeyDict) => {
    const range = ranges.selection;
    if (range) {
      setSelection(range);
      onCustomDateChange?.(
        range.startDate ? format(range.startDate, "yyyy-MM-dd") : "",
        range.endDate ? format(range.endDate, "yyyy-MM-dd") : ""
      );
    }
  };

  const renderNavigator = (
    focusedDate: Date,
    changeShownDate: (
      value: string | number | Date,
      mode?: "set" | "monthOffset" | "setYear" | "setMonth"
    ) => void
  ) => {
    const month1 = format(focusedDate, "MMMM yyyy", { locale: fr });
    const month2 = format(addMonths(focusedDate, 1), "MMMM yyyy", {
      locale: fr,
    });
    return (
      <div className="flex items-center w-full px-3 py-3 sm:px-5 sm:py-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            changeShownDate(-1, "monthOffset");
          }}
          className="shrink-0 p-1 rounded-lg text-dark-green hover:bg-gray-100 transition-colors"
          aria-label="Mois précédent"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex flex-1 min-w-0">
          <div className="flex-1 flex justify-center min-w-0">
            <span className="font-extrabold text-deep-violet text-sm sm:text-base capitalize">
              {month1}
            </span>
          </div>
          {!isMobile && (
            <div className="flex-1 flex justify-center min-w-0">
              <span className="font-extrabold text-deep-violet text-sm sm:text-base capitalize">
                {month2}
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            changeShownDate(1, "monthOffset");
          }}
          className="shrink-0 p-1 rounded-lg text-dark-green hover:bg-gray-100 transition-colors"
          aria-label="Mois suivant"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    );
  };

  const formatRangeLabel = () => {
    const { startDate, endDate } = selection;
    if (startDate && endDate) {
      return `${format(startDate, "dd/MM/yyyy", { locale: fr })} – ${format(endDate, "dd/MM/yyyy", { locale: fr })}`;
    }
    if (startDate) {
      return `${format(startDate, "dd/MM/yyyy", { locale: fr })} – …`;
    }
    return "Sélectionner une période";
  };

  return (
    <div className="relative z-10 flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
      <div
        className={cn(
          "flex h-10 w-full max-w-full items-center gap-0.5 rounded-xl bg-water-green p-0.5 [-ms-overflow-style:none] [scrollbar-width:none] sm:h-9 sm:w-auto sm:gap-0 sm:overflow-x-auto sm:rounded-lg [&::-webkit-scrollbar]:hidden",
          "max-sm:snap-x max-sm:snap-mandatory overflow-x-auto sm:snap-none"
        )}
      >
        {dateRangeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onRangeChange(option.value)}
            aria-label={option.value === "custom" ? option.label : undefined}
            title={option.value === "custom" ? option.label : undefined}
            className={cn(
              "inline-flex h-full min-h-0 snap-start cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-2 py-0 text-xs font-semibold tracking-tight transition-all duration-200 sm:min-h-0 sm:shrink-0 sm:px-3 sm:text-sm",
              option.value === "custom"
                ? "w-11 shrink-0 px-0 sm:w-auto sm:px-2.5"
                : "min-w-0 flex-1 basis-0 max-sm:active:scale-[0.98] sm:flex-none sm:basis-auto",
              selectedRange === option.value
                ? "bg-dark-green text-water-green shadow-sm"
                : "text-sidebar-foreground text-dark-green/90 hover:bg-white/55"
            )}
          >
            {option.value === "custom" ? (
              <Calendar
                className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]"
                aria-hidden
              />
            ) : (
              option.label
            )}
          </button>
        ))}
      </div>

      {selectedRange === "custom" && (
        <div className="flex items-center shrink-0 sm:relative">
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "inline-flex items-center gap-2 h-11 min-h-[44px] w-full px-3 text-xs sm:h-9 sm:min-h-0 sm:w-auto rounded-xl bg-water-green",
              "hover:border-dark-green/50 hover:bg-lime-green/30 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-violet/20",
              "text-left cursor-pointer text-dark-green",
              "min-w-0 sm:min-w-[240px] max-w-full"
            )}
          >
            <Calendar className="h-4 w-4 shrink-0 text-dark-green/70" />
            <span className="truncate font-semibold">{formatRangeLabel()}</span>
          </button>

          {isOpen && (
            <div
              ref={popoverRef}
              className={cn(
                "absolute z-50 mt-2 rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white",
                "top-full max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:w-[calc(100vw-1.5rem)] max-sm:max-w-[360px] sm:right-0 sm:max-w-[calc(100vw-1.5rem)]"
              )}
            >
              <DateRangeCalendar
                ranges={[selection]}
                onChange={handleSelect}
                months={isMobile ? 1 : 2}
                direction="horizontal"
                locale={fr}
                rangeColors={["var(--color-deep-violet)"]}
                showPreview={true}
                navigatorRenderer={renderNavigator}
                showMonthAndYearPickers={false}
                showDateDisplay={false}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const DateFilter = memo(DateFilterComponent);
DateFilter.displayName = "DateFilter";
