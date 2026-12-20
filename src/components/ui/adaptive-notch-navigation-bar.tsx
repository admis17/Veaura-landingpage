"use client";

// Adapted from the pasted notch navigation. Colours use the site palette (maroon bars,
// cream text, gold active pill) instead of the component's default black and white.
// Imports come from `motion/react` (already in this project) and the relative `lib/utils` path.

import { forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

import type { ButtonHTMLAttributes, ComponentType, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "../../lib/utils";

export type NotchPosition = "top" | "bottom";

export interface NotchItemData {
  id: string;
  label: string;
  icon?: LucideIcon | ComponentType<{ className?: string }>;
  badge?: string;
  disabled?: boolean;
}

export interface NotchWingProps {
  position?: NotchPosition;
  className?: string;
}

// The curved "wings" that join the notch to the top or bottom edge. They take the bar's colour (ink).
export function NotchLeftWing({ position = "top", className }: NotchWingProps) {
  const isBottom = position === "bottom";
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" shapeRendering="geometricPrecision"
      className={cn("pointer-events-none absolute right-full size-2.5 md:size-4 overflow-visible select-none text-ink", isBottom ? "bottom-0" : "top-0", className)}>
      <path d={isBottom ? "M 0 20 C 11.046 20 20 11.046 20 0 H 21 V 21 H 0 Z" : "M 0 0 C 11.046 0 20 8.954 20 20 H 21 V -1 H 0 Z"} fill="currentColor" />
    </svg>
  );
}

export function NotchRightWing({ position = "top", className }: NotchWingProps) {
  const isBottom = position === "bottom";
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" shapeRendering="geometricPrecision"
      className={cn("pointer-events-none absolute left-full size-2.5 md:size-4 overflow-visible select-none text-ink", isBottom ? "bottom-0" : "top-0", className)}>
      <path d={isBottom ? "M 20 20 C 8.954 20 0 11.046 0 0 H -1 V 21 H 20 Z" : "M 20 0 C 8.954 0 0 8.954 0 20 H -1 V -1 H 20 Z"} fill="currentColor" />
    </svg>
  );
}

export function NotchCornerLeftWing({ position = "top", className }: NotchWingProps) {
  const isBottom = position === "bottom";
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" shapeRendering="geometricPrecision"
      className={cn("pointer-events-none absolute left-0 size-2.5 md:size-4 overflow-visible select-none text-ink", isBottom ? "bottom-full" : "top-full", className)}>
      <path d={isBottom ? "M 0 20 H 20 C 8.954 20 0 11.046 0 0 V 20 Z" : "M 0 0 H 20 C 8.954 0 0 8.954 0 20 V 0 Z"} fill="currentColor" />
    </svg>
  );
}

export function NotchCornerRightWing({ position = "top", className }: NotchWingProps) {
  const isBottom = position === "bottom";
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" shapeRendering="geometricPrecision"
      className={cn("pointer-events-none absolute right-0 size-2.5 md:size-4 overflow-visible select-none text-ink", isBottom ? "bottom-full" : "top-full", className)}>
      <path d={isBottom ? "M 20 20 H 0 C 11.046 20 20 11.046 20 0 V 20 Z" : "M 20 0 H 0 C 11.046 0 20 8.954 20 20 V 0 Z"} fill="currentColor" />
    </svg>
  );
}

export interface NotchItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> {
  id: string;
  label: string;
  isActive: boolean;
  icon?: LucideIcon | ComponentType<{ className?: string }>;
  badge?: string;
  disabled?: boolean;
  onSelect: (id: string) => void;
}

export const NotchItem = forwardRef<HTMLButtonElement, NotchItemProps>(
  ({ id, label, isActive, icon: Icon, badge, disabled, className, onClick, onSelect, ...props }, ref) => {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onSelect(id);
      onClick?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!disabled) onSelect(id);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          "group relative flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-1 focus-visible:ring-offset-ink",
          isActive ? "font-semibold text-ink" : "text-pearl/60 hover:text-pearl",
          disabled && "cursor-not-allowed pointer-events-none opacity-40",
          className
        )}
        {...props}
      >
        {isActive && (
          <motion.span
            layoutId="notch-active-pill"
            className="absolute inset-0 rounded-full bg-gold"
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        )}

        <span className="relative z-10 flex items-center gap-2">
          {Icon && <Icon className={cn("size-4 shrink-0 transition-colors", isActive ? "text-ink" : "text-pearl/60 group-hover:text-pearl")} />}
          <span className="leading-none">{label}</span>
          {badge && <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-bold tracking-tight uppercase text-ink">{badge}</span>}
        </span>
      </button>
    );
  }
);

NotchItem.displayName = "NotchItem";

interface NotchDropdownItemProps {
  item: NotchItemData;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function NotchDropdownItem({ item, isSelected, onSelect }: NotchDropdownItemProps) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      disabled={item.disabled}
      onClick={() => onSelect(item.id)}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm outline-none transition-colors select-none",
        "focus-visible:ring-2 focus-visible:ring-gold",
        isSelected ? "bg-gold font-semibold text-ink" : "text-pearl/70 hover:bg-pearl/10 hover:text-pearl active:bg-pearl/15",
        item.disabled && "cursor-not-allowed pointer-events-none opacity-40"
      )}
    >
      <div className="flex items-center gap-2.5">
        {Icon && <Icon className={cn("size-4 shrink-0", isSelected ? "text-ink" : "text-pearl/60")} />}
        <span>{item.label}</span>
      </div>
      {isSelected && <Check className="size-3.5 text-ink" />}
    </button>
  );
}

export interface NotchNavProps extends HTMLAttributes<HTMLDivElement> {
  items: NotchItemData[];
  activeId?: string;
  defaultActiveId?: string;
  position?: NotchPosition;
  logo?: ReactNode;
  rightContent?: ReactNode;
  showLogo?: boolean;
  showRightContent?: boolean;
  children?: ReactNode;
  onActiveChange?: (id: string) => void;
}

export function NotchNav({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  position = "top",
  logo,
  rightContent,
  showLogo = true,
  showRightContent = true,
  children,
  onActiveChange,
  className,
  ...props
}: NotchNavProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layoutGroupId = useId();

  const [internalActiveId, setInternalActiveId] = useState<string>(defaultActiveId || items[0]?.id || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  const isBottom = position === "bottom";
  const activeId = controlledActiveId !== undefined ? controlledActiveId : internalActiveId;

  const activeIndex = useMemo(() => {
    const index = items.findIndex((item) => item.id === activeId);
    return index >= 0 ? index : 0;
  }, [items, activeId]);

  const activeItem = items[activeIndex] || items[0];

  const handleSelect = useCallback(
    (id: string) => {
      if (controlledActiveId === undefined) setInternalActiveId(id);
      setIsDropdownOpen(false);
      onActiveChange?.(id);
    },
    [controlledActiveId, onActiveChange]
  );

  const handleToggleDropdown = useCallback(() => setIsDropdownOpen((prev) => !prev), []);
  const handleCloseDropdown = useCallback(() => setIsDropdownOpen(false), []);

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  return (
    <div className={cn("fixed inset-0 h-screen w-screen overflow-hidden bg-ink p-0 md:p-2", className)} {...props}>
      <div className="relative flex h-full w-full flex-col rounded-none bg-pearl text-ink antialiased md:rounded-2xl">
        {/* Dims the page behind the open mobile menu */}
        <div
          aria-hidden="true"
          onClick={handleCloseDropdown}
          className={cn(
            "absolute inset-0 z-40 rounded-none transition-opacity duration-200 ease-out md:rounded-2xl xl:hidden",
            isDropdownOpen ? "pointer-events-auto bg-black/20 opacity-100 backdrop-blur-[2px]" : "pointer-events-none opacity-0"
          )}
        />

        {/* Desktop left: logo notch */}
        {showLogo && logo && (
          <aside
            aria-label="Brand logo notch"
            className={cn(
              "absolute left-0 z-50 hidden h-10 select-none bg-ink px-5 text-pearl xl:flex",
              isBottom ? "bottom-0 rounded-tr-[24px] md:items-end" : "top-0 rounded-br-[24px] md:items-baseline"
            )}
          >
            <div className="flex items-center text-pearl">{logo}</div>
            <NotchRightWing position={position} />
            <NotchCornerLeftWing position={position} />
          </aside>
        )}

        {/* Desktop centre: tab notch */}
        <header
          role="tablist"
          aria-orientation="horizontal"
          className={cn(
            "absolute left-1/2 z-50 hidden h-11 -translate-x-1/2 select-none bg-ink px-4 text-pearl xl:flex",
            isBottom ? "bottom-0 rounded-t-[24px] md:items-end" : "top-0 rounded-b-[24px] md:items-start"
          )}
        >
          <NotchLeftWing position={position} />
          <NotchRightWing position={position} />

          <LayoutGroup id={layoutGroupId}>
            <div className="flex items-center gap-1">
              {items.map((item) => (
                <NotchItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  icon={item.icon}
                  badge={item.badge}
                  disabled={item.disabled}
                  isActive={item.id === activeId}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          </LayoutGroup>
        </header>

        {/* Desktop right: action notch */}
        {showRightContent && rightContent && (
          <aside
            aria-label="User actions notch"
            className={cn(
              "absolute right-0 z-50 hidden h-10 select-none bg-ink px-5 text-pearl xl:flex",
              isBottom ? "bottom-0 rounded-tl-[24px] md:items-end" : "top-0 rounded-bl-[24px] md:items-start"
            )}
          >
            <NotchLeftWing position={position} />
            <NotchCornerRightWing position={position} />
            <div className="flex items-center text-pearl">{rightContent}</div>
          </aside>
        )}

        {/* Tablet and mobile (below 1280px): one compact notch with a dropdown */}
        <div
          ref={containerRef}
          className={cn(
            "absolute left-1/2 z-50 flex w-auto -translate-x-1/2 select-none flex-col bg-ink px-4 text-pearl xl:hidden",
            isBottom ? "bottom-0 rounded-t-[24px]" : "top-0 rounded-b-[24px]"
          )}
        >
          <NotchLeftWing position={position} />
          <NotchRightWing position={position} />

          <div className="flex h-10 w-auto items-center justify-between gap-3 sm:gap-5">
            {showLogo && logo && <div className="flex shrink-0 items-center text-pearl">{logo}</div>}

            <button
              type="button"
              aria-expanded={isDropdownOpen}
              aria-haspopup="listbox"
              aria-label="Toggle navigation menu"
              onClick={handleToggleDropdown}
              className="group flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-pearl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold sm:text-sm sm:hover:bg-pearl/10"
            >
              {activeItem?.icon && <activeItem.icon className="size-3.5 shrink-0 text-pearl/60 sm:size-4" />}
              <span className="leading-none">{activeItem?.label}</span>
              {isBottom ? (
                <ChevronUp className={cn("size-3.5 text-pearl/60 transition-transform duration-200", isDropdownOpen && "rotate-180")} />
              ) : (
                <ChevronDown className={cn("size-3.5 text-pearl/60 transition-transform duration-200", isDropdownOpen && "rotate-180")} />
              )}
            </button>

            {showRightContent && rightContent && <div className="flex w-max shrink-0 items-center justify-end text-pearl">{rightContent}</div>}
          </div>

          <div
            role="listbox"
            aria-label="Navigation options"
            className={cn(
              "grid w-full transition-[grid-template-rows,opacity] duration-200 ease-out",
              isDropdownOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">
              <div className={cn("flex w-full flex-col gap-0.5 px-0.5", isBottom ? "pb-2 pt-1.5" : "pb-2.5 pt-1.5")}>
                {items.map((item) => (
                  <NotchDropdownItem key={item.id} item={item} isSelected={item.id === activeId} onSelect={handleSelect} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div
          className={cn(
            "relative flex h-full w-full items-start justify-center overflow-y-auto overflow-x-hidden px-3 sm:px-4 md:px-6",
            isBottom ? "pb-17.5 pt-3" : "pb-3 pt-20"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
