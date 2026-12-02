import { cn } from 'clsx-for-tailwind';
import React, { useEffect, useRef, useState } from 'react';

const TabsVariants = {
  line: {
    wrapper: 'border-b border-gray-200 dark:border-neutral-800',
    button: 'whitespace-nowrap py-3 px-3 font-medium text-sm',
    active: 'text-primary dark:text-primary-dark',
    inactive: 'text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-neutral-100',
  },
  solid: {
    wrapper: 'rounded-lg bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 p-1',
    button: 'whitespace-nowrap py-2 px-4 font-medium text-sm rounded-md',
    active: 'bg-primary/15 dark:bg-primary/25 text-primary dark:text-neutral-100',
    inactive: 'text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-neutral-100',
  },
  subtle: {
    wrapper: 'rounded-lg bg-transparent p-1',
    button: 'whitespace-nowrap py-2 px-4 font-medium text-sm rounded-md',
    active: 'text-white',
    inactive: 'text-gray-600 hover:text-primary dark:text-neutral-400 dark:hover:text-neutral-100',
  },
  inline: {
    wrapper: 'border-b border-gray-200 dark:border-neutral-800',
    button: 'whitespace-nowrap py-2 px-4 font-medium text-sm rounded-t-md',
    active: 'text-white',
    inactive: 'text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-neutral-100',
  },
  outline: {
    wrapper: 'border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-lg p-1',
    button: 'whitespace-nowrap py-2 px-4 font-medium text-sm rounded-md',
    active: 'bg-primary/15 dark:bg-primary/25 text-primary dark:text-neutral-100',
    inactive: 'text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-neutral-100',
  },
  plain: {
    wrapper: '',
    button: 'whitespace-nowrap py-2 px-3 font-medium text-sm',
    active: 'text-primary dark:text-primary-dark',
    inactive: 'text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-neutral-100',
  },
} as const;

const IndicatorVariants = {
  line: 'absolute bottom-0 h-0.5 bg-primary dark:bg-primary-dark transition-all duration-300 ease-in-out z-0',
  solid: 'absolute bottom-0 h-0.5 bg-primary dark:bg-primary-dark rounded-full transition-all duration-300 ease-in-out z-0',
  subtle: 'absolute inset-y-0 bg-primary dark:bg-primary-dark rounded-md transition-all duration-300 ease-in-out z-0',
  inline: 'absolute inset-y-0 bg-primary dark:bg-primary-dark rounded-t-md transition-all duration-300 ease-in-out z-0',
  outline: 'absolute bottom-0 h-0.5 bg-primary dark:bg-primary-dark rounded-full transition-all duration-300 ease-in-out z-0',
  plain: 'hidden',
} as const;

export type TabItem = {
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
  link?: string;
};

export type TabsProps = {
  tabs: TabItem[];
  variant?: keyof typeof TabsVariants;
  fitted?: boolean;
  activeTab?: number;
  onTabChange?: (index: number) => void;
};

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  fitted = false,
  variant = 'line',
  activeTab: controlledActiveTab,
  onTabChange,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(0);
  const isControlled = controlledActiveTab !== undefined && onTabChange !== undefined;
  const activeTab = isControlled ? controlledActiveTab : internalActiveTab;

  const variantClasses = TabsVariants[variant];
  const indicatorVariantClasses = IndicatorVariants[variant];

  const navRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | HTMLAnchorElement | null>>([]);
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isControlled && activeTab >= tabs.length) {
      setInternalActiveTab(Math.max(0, tabs.length - 1));
    }
  }, [tabs.length, activeTab, isControlled]);

  useEffect(() => {
    const currentTab = tabRefs.current[activeTab];
    const indicator = indicatorRef.current;
    const nav = navRef.current;

    if (currentTab && indicator) {
      const left = currentTab.offsetLeft;
      const width = currentTab.offsetWidth;

      indicator.style.transform = `translateX(${left}px)`;
      indicator.style.width = `${width}px`;

      if (nav) {
        const scrollLeft = left - nav.clientWidth / 2 + width / 2;
        nav.scrollTo({ left: scrollLeft, behavior: 'smooth' });
      }
    }
  }, [activeTab, tabs, fitted, variant]);

  const handleTabClick = (index: number) => {
    if (isControlled) {
      onTabChange(index);
    } else {
      setInternalActiveTab(index);
    }
  };

  return (
    <div className="w-full">
      <div className={cn('relative', variantClasses.wrapper)}>
        <nav
          ref={navRef}
          role="tablist"
          aria-label="Tabs"
          className="relative flex space-x-1 overflow-x-auto scroll-smooth"
        >
          {tabs.map((tab, index) => {
            const isActive = activeTab === index;
            const tabClassName = cn(
              'relative z-10 inline-flex items-center justify-center transition-colors duration-200 select-none',
              fitted && 'flex-1',
              variantClasses.button,
              isActive ? variantClasses.active : variantClasses.inactive,
              tab.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
            );

            if (tab.link) {
              return (
                <a
                  key={`${tab.label}-${index}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-disabled={tab.disabled}
                  href={!tab.disabled ? tab.link : undefined}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  className={tabClassName}
                  onClick={(e) => {
                    if (tab.disabled) e.preventDefault();
                  }}
                >
                  {tab.label}
                </a>
              );
            }

            return (
              <button
                key={`${tab.label}-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                onClick={() => handleTabClick(index)}
                disabled={tab.disabled}
                className={tabClassName}
              >
                {tab.label}
              </button>
            );
          })}

          {/* Slide Indicator */}
          <div
            ref={indicatorRef}
            className={indicatorVariantClasses}
            style={{ width: 0, transform: 'translateX(0px)' }}
          />
        </nav>
      </div>

      <div role="tabpanel" className="mt-4 text-gray-700 dark:text-neutral-300">
        {tabs[activeTab]?.content}
      </div>
    </div>
  );
};