'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { RiWhatsappLine, RiTimeLine, RiGlobalLine, RiCheckLine } from 'react-icons/ri'

interface Settings {
  whatsappNumber: string
  countryCode: string
  deliveryHour: string
  deliveryMinute: string
  timezone: string
  priceAlerts: boolean
  newsSentiment: boolean
  fundamentals: boolean
}

interface SettingsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: Settings
  onSettingsChange: (settings: Settings) => void
  onSave: () => void
  saveStatus: string
}

const COUNTRY_CODES = ['+1', '+44', '+91', '+61', '+49', '+33', '+81', '+82', '+86', '+55', '+52', '+34', '+39', '+7', '+971']
const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Kolkata', 'Asia/Dubai', 'Australia/Sydney', 'Pacific/Auckland']
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = ['00', '15', '30', '45']

export default function SettingsDrawer({ open, onOpenChange, settings, onSettingsChange, onSave, saveStatus }: SettingsDrawerProps) {
  const update = (field: keyof Settings, value: string | boolean) => {
    onSettingsChange({ ...settings, [field]: value })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md bg-card border-l border-border">
        <SheetHeader>
          <SheetTitle className="font-serif text-lg tracking-widest uppercase font-medium">
            Preferences
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* WhatsApp */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <RiWhatsappLine className="h-4 w-4 text-primary" />
              <Label className="text-xs tracking-widest uppercase text-muted-foreground">WhatsApp Delivery</Label>
            </div>
            <div className="flex gap-2">
              <Select value={settings.countryCode} onValueChange={(val) => update('countryCode', val)}>
                <SelectTrigger className="w-24 text-sm tracking-wider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRY_CODES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Phone number"
                value={settings.whatsappNumber}
                onChange={(e) => update('whatsappNumber', e.target.value)}
                className="flex-1 text-sm tracking-wider"
              />
            </div>
          </div>

          <Separator />

          {/* Delivery Time */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <RiTimeLine className="h-4 w-4 text-primary" />
              <Label className="text-xs tracking-widest uppercase text-muted-foreground">Delivery Time</Label>
            </div>
            <div className="flex gap-2 items-center">
              <Select value={settings.deliveryHour} onValueChange={(val) => update('deliveryHour', val)}>
                <SelectTrigger className="w-20 text-sm tracking-wider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS.map((h) => (
                    <SelectItem key={h} value={h}>{h}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-muted-foreground">:</span>
              <Select value={settings.deliveryMinute} onValueChange={(val) => update('deliveryMinute', val)}>
                <SelectTrigger className="w-20 text-sm tracking-wider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* Timezone */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <RiGlobalLine className="h-4 w-4 text-primary" />
              <Label className="text-xs tracking-widest uppercase text-muted-foreground">Timezone</Label>
            </div>
            <Select value={settings.timezone} onValueChange={(val) => update('timezone', val)}>
              <SelectTrigger className="text-sm tracking-wider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>{tz.replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Section Toggles */}
          <div className="space-y-4">
            <Label className="text-xs tracking-widest uppercase text-muted-foreground block">Report Sections</Label>
            <div className="flex items-center justify-between">
              <Label htmlFor="price-alerts" className="text-sm tracking-wider cursor-pointer">Price Alerts</Label>
              <Switch id="price-alerts" checked={settings.priceAlerts} onCheckedChange={(val) => update('priceAlerts', val)} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="news-sentiment" className="text-sm tracking-wider cursor-pointer">News & Sentiment</Label>
              <Switch id="news-sentiment" checked={settings.newsSentiment} onCheckedChange={(val) => update('newsSentiment', val)} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="fundamentals" className="text-sm tracking-wider cursor-pointer">Fundamentals</Label>
              <Switch id="fundamentals" checked={settings.fundamentals} onCheckedChange={(val) => update('fundamentals', val)} />
            </div>
          </div>

          <Separator />

          <Button onClick={onSave} className="w-full tracking-widest text-xs uppercase bg-primary text-primary-foreground hover:bg-primary/90">
            Save Preferences
          </Button>

          {saveStatus && (
            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 tracking-wider">
              <RiCheckLine className="h-3.5 w-3.5" />
              <span>{saveStatus}</span>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
