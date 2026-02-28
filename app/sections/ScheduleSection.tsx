'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  listSchedules, getScheduleLogs, pauseSchedule, resumeSchedule,
  updateScheduleMessage, cronToHuman, type Schedule, type ExecutionLog
} from '@/lib/scheduler'
import { RiCalendarLine, RiTimeLine, RiPlayLine, RiPauseLine, RiRefreshLine, RiCheckLine, RiErrorWarningLine } from 'react-icons/ri'
import { Loader2 } from 'lucide-react'

interface ScheduleSectionProps {
  watchlist: string[]
  scheduleId: string
  onScheduleIdChange: (newId: string) => void
}

export default function ScheduleSection({ watchlist, scheduleId, onScheduleIdChange }: ScheduleSectionProps) {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [loading, setLoading] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadSchedule = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listSchedules()
      if (result.success) {
        const found = result.schedules.find((s) => s.id === scheduleId)
        if (found) {
          setSchedule(found)
        } else if (result.schedules.length > 0) {
          setSchedule(result.schedules[0])
        }
      } else {
        setError(result.error ?? 'Failed to load schedule')
      }
    } catch {
      setError('Failed to load schedule')
    }
    setLoading(false)
  }

  const loadLogs = async () => {
    if (!scheduleId) return
    try {
      const result = await getScheduleLogs(scheduleId, { limit: 5 })
      if (result.success) {
        setLogs(result.executions)
      }
    } catch {
      // silently fail for logs
    }
  }

  useEffect(() => {
    loadSchedule()
    loadLogs()
  }, [scheduleId])

  const handleToggle = async () => {
    if (!schedule) return
    if (!schedule.is_active && watchlist.length === 0) {
      setError('Add at least one stock to your watchlist before activating')
      return
    }

    setToggling(true)
    setError(null)
    setStatusMsg('')

    // Sync watchlist before activating
    if (!schedule.is_active && watchlist.length > 0) {
      const tickers = watchlist.join(', ')
      const message = `Analyze the following stocks in my watchlist: ${tickers}. Provide a comprehensive daily briefing covering price movements, news sentiment, and fundamental metrics for each stock.`
      const syncResult = await updateScheduleMessage(scheduleId, message)
      if (syncResult.success && syncResult.newScheduleId) {
        onScheduleIdChange(syncResult.newScheduleId)
        // Now resume the new schedule
        const resumeResult = await resumeSchedule(syncResult.newScheduleId)
        if (resumeResult.success) {
          setStatusMsg('Schedule activated')
        } else {
          setError('Failed to activate schedule')
        }
        // Reload schedule list to get fresh state
        const listResult = await listSchedules()
        if (listResult.success) {
          const found = listResult.schedules.find((s) => s.id === syncResult.newScheduleId)
          if (found) setSchedule(found)
        }
      } else {
        setError(syncResult.error ?? 'Failed to sync watchlist')
      }
    } else if (schedule.is_active) {
      const result = await pauseSchedule(schedule.id)
      if (result.success) {
        setStatusMsg('Schedule paused')
      } else {
        setError('Failed to pause schedule')
      }
      // Refresh schedule list
      const listResult = await listSchedules()
      if (listResult.success) {
        const found = listResult.schedules.find((s) => s.id === schedule.id)
        if (found) setSchedule(found)
      }
    }

    setToggling(false)
    if (statusMsg || !error) {
      setTimeout(() => setStatusMsg(''), 3000)
    }
  }

  const handleSyncWatchlist = async () => {
    if (watchlist.length === 0) return
    setSyncing(true)
    setError(null)
    setStatusMsg('')

    const tickers = watchlist.join(', ')
    const message = `Analyze the following stocks in my watchlist: ${tickers}. Provide a comprehensive daily briefing covering price movements, news sentiment, and fundamental metrics for each stock.`
    const result = await updateScheduleMessage(scheduleId, message)

    if (result.success && result.newScheduleId) {
      onScheduleIdChange(result.newScheduleId)
      setStatusMsg('Watchlist synced to schedule')
      const listResult = await listSchedules()
      if (listResult.success) {
        const found = listResult.schedules.find((s) => s.id === result.newScheduleId)
        if (found) setSchedule(found)
      }
    } else {
      setError(result.error ?? 'Failed to sync watchlist')
    }

    setSyncing(false)
    setTimeout(() => setStatusMsg(''), 3000)
  }

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm tracking-widest uppercase font-medium flex items-center gap-2">
          <RiCalendarLine className="h-4 w-4 text-primary" />
          <span>Daily Schedule</span>
          <span className="w-12 h-px bg-primary/40 hidden md:inline-block" />
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Status Row */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${schedule?.is_active ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`} />
                  <span className="text-sm tracking-wider">{schedule?.is_active ? 'Active' : 'Paused'}</span>
                </div>
                <p className="text-xs text-muted-foreground tracking-wider">
                  {schedule?.cron_expression ? cronToHuman(schedule.cron_expression) : 'No schedule'}
                  {schedule?.timezone ? ` (${schedule.timezone})` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="schedule-toggle" className="text-xs tracking-wider text-muted-foreground sr-only">
                  Toggle Schedule
                </Label>
                <Switch
                  id="schedule-toggle"
                  checked={schedule?.is_active ?? false}
                  onCheckedChange={handleToggle}
                  disabled={toggling || (watchlist.length === 0 && !schedule?.is_active)}
                />
              </div>
            </div>

            {watchlist.length === 0 && !schedule?.is_active && (
              <p className="text-xs text-muted-foreground/70 tracking-wider">
                Add stocks to your watchlist to enable scheduling
              </p>
            )}

            {/* Sync Button */}
            {watchlist.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSyncWatchlist}
                disabled={syncing}
                className="w-full text-xs tracking-widest uppercase"
              >
                {syncing ? (
                  <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Syncing...</>
                ) : (
                  <><RiRefreshLine className="mr-2 h-3 w-3" /> Sync Watchlist to Schedule</>
                )}
              </Button>
            )}

            {/* Next Run */}
            {schedule?.next_run_time && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground tracking-wider">
                <RiTimeLine className="h-3.5 w-3.5" />
                <span>Next run: {new Date(schedule.next_run_time).toLocaleString()}</span>
              </div>
            )}

            {/* Status Messages */}
            {statusMsg && (
              <div className="flex items-center gap-2 text-xs text-emerald-600 tracking-wider">
                <RiCheckLine className="h-3.5 w-3.5" />
                <span>{statusMsg}</span>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 text-xs text-destructive tracking-wider">
                <RiErrorWarningLine className="h-3.5 w-3.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Run Logs */}
            {logs.length > 0 && (
              <>
                <Separator />
                <div>
                  <span className="text-xs text-muted-foreground tracking-widest uppercase block mb-2">Recent Runs</span>
                  <ScrollArea className="max-h-36">
                    <div className="space-y-1.5">
                      {logs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between text-xs border border-border p-2">
                          <span className="tracking-wider text-muted-foreground">
                            {new Date(log.executed_at).toLocaleString()}
                          </span>
                          <Badge variant="outline" className={`text-xs tracking-wider ${log.success ? 'border-emerald-300 text-emerald-700' : 'border-red-300 text-red-700'}`}>
                            {log.success ? 'OK' : 'Failed'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
