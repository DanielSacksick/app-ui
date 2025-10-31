"use client"

import * as React from "react"
import { X, ChevronDown } from "lucide-react"

import { Badge } from "./badge"
import { Button } from "./button"
import { cn } from "../../lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuCheckboxItem } from "./dropdown-menu"

export interface Option {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}

interface MultiSelectProps {
  options: Option[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  className?: string
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select tools...",
  className,
}: MultiSelectProps) {
  const handleUnselect = (item: string) => {
    onChange(selected.filter((i) => i !== item))
  }

  const handleToggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((i) => i !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn("justify-between min-h-10 w-full", className)}
        >
          <div className="flex gap-1 flex-wrap items-center">
            {selected.length > 0 ? (
              <>
                {selected.slice(0, 2).map((item) => {
                  const option = options.find((opt) => opt.value === item)
                  return (
                    <Badge
                      variant="secondary"
                      key={item}
                      className="mr-1"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleUnselect(item)
                      }}
                    >
                      {option?.icon && <option.icon className="h-3 w-3 mr-1" />}
                      {option?.label}
                      <X className="h-3 w-3 ml-1 text-muted-foreground hover:text-foreground cursor-pointer" />
                    </Badge>
                  )
                })}
                {selected.length > 2 && (
                  <Badge variant="outline" className="mr-1">
                    +{selected.length - 2} more
                  </Badge>
                )}
              </>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selected.includes(option.value)}
            onCheckedChange={() => handleToggle(option.value)}
            className="flex items-center space-x-2"
          >
            {option.icon && <option.icon className="h-4 w-4" />}
            <span>{option.label}</span>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
