"use client"

import type React from "react"

interface CategoryFilterProps {
  categories: Array<{ id: string; label: string; icon: React.ReactNode }>
  selectedCategory: string
  onSelectCategory: (categoryId: string) => void
}

export function CategoryFilter({ categories, selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
      {categories.map((category) => {
        const isActive = selectedCategory === category.id
        return (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`flex items-center gap-2 px-6 py-2 rounded-full whitespace-nowrap font-semibold transition ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-surface-light text-foreground hover:bg-surface border border-border"
            }`}
          >
            <span
              className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs ${
                isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              {category.icon}
            </span>
            {category.label}
          </button>
        )
      })}
    </div>
  )
}
