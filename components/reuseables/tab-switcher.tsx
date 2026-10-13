"use client"

import { cn } from "cn"

interface TabSwitcherProps {
  tabs: string[]
  activeTab: string
  onTabChange: (tab: string) => void
  className?: string
}

function TabSwitcher({ tabs, activeTab, onTabChange, className }: TabSwitcherProps) {
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-lg bg-app-light-primary p-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onTabChange(tab)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            tab === activeTab
              ? "bg-white text-app-primary shadow-sm"
              : "text-app-grey-light hover:text-app-dark-purple"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

export { TabSwitcher }
