'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { RiSettings4Line, RiPulseLine } from 'react-icons/ri'

interface HeaderSectionProps {
  lastRunTime: string | null
  onOpenSettings: () => void
  sampleMode: boolean
  onToggleSample: (val: boolean) => void
}

export default function HeaderSection({ lastRunTime, onOpenSettings, sampleMode, onToggleSample }: HeaderSectionProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <RiPulseLine className="h-6 w-6 text-primary" />
          <h1 className="font-serif text-xl tracking-widest font-medium text-foreground uppercase">
            StockPulse
          </h1>
          <Badge variant="outline" className="ml-2 text-xs tracking-wider font-light border-primary/30 text-muted-foreground">
            Daily Analysis
          </Badge>
        </div>

        <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground tracking-wider">
          {lastRunTime ? (
            <span>Last run: {lastRunTime}</span>
          ) : (
            <span>No analysis run yet</span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs tracking-wider text-muted-foreground cursor-pointer">
              Sample Data
            </Label>
            <Switch
              id="sample-toggle"
              checked={sampleMode}
              onCheckedChange={onToggleSample}
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenSettings}
            className="text-muted-foreground hover:text-foreground"
          >
            <RiSettings4Line className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
