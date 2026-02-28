'use client'

import React, { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import HeaderSection from './sections/HeaderSection'
import WatchlistSection from './sections/WatchlistSection'
import AnalysisSection from './sections/AnalysisSection'
import ScheduleSection from './sections/ScheduleSection'
import SettingsDrawer from './sections/SettingsDrawer'
import { Loader2 } from 'lucide-react'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '69a27e0996ed232cfb0c7c6c'
const INITIAL_SCHEDULE_ID = '69a27e1225d4d77f732f148b'

// ─── Types ───────────────────────────────────────────────────────────────────

interface StockData {
  ticker?: string
  company_name?: string
  current_price?: string
  price_change_percent?: string
  weekly_change_percent?: string
  key_levels?: string
  price_alert?: string
  news_summary?: string
  sentiment?: string
  pe_ratio?: string
  market_cap?: string
  earnings_summary?: string
  revenue?: string
  recommendation?: string
}

interface AnalysisReport {
  report_date?: string
  market_summary?: string
  stocks?: StockData[]
  overall_outlook?: string
}

interface HistoryEntry {
  id: string
  date: string
  summary: string
  status: 'delivered' | 'failed' | 'pending'
  report: AnalysisReport
}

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

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_REPORT: AnalysisReport = {
  report_date: '2026-02-28',
  market_summary: 'US equities ended mixed with the S&P 500 slipping 0.3% while the Nasdaq gained 0.2% on strong tech earnings. Treasury yields held steady at 4.12% as markets digest the latest Fed commentary. Volatility remains subdued with VIX at 14.2.',
  stocks: [
    {
      ticker: 'AAPL', company_name: 'Apple Inc.', current_price: '$185.50',
      price_change_percent: '+1.2%', weekly_change_percent: '-0.5%',
      key_levels: 'Support: $180, Resistance: $190',
      price_alert: 'Approaching 52-week high',
      news_summary: 'Apple announced expanded AI features for iPhone 17 lineup, sending shares higher. Services revenue continues to grow at 15% YoY, now representing 25% of total revenue.',
      sentiment: 'Bullish', pe_ratio: '28.5', market_cap: '$2.9T',
      earnings_summary: 'Beat Q4 estimates with EPS of $2.18 vs $2.10 expected',
      revenue: '$119.6B (Q4 2024)', recommendation: 'Hold -- strong fundamentals but elevated valuation'
    },
    {
      ticker: 'MSFT', company_name: 'Microsoft Corp.', current_price: '$420.30',
      price_change_percent: '+0.8%', weekly_change_percent: '+2.1%',
      key_levels: 'Support: $410, Resistance: $430',
      price_alert: 'Breaking above 50-day moving average',
      news_summary: 'Azure cloud revenue grew 29% YoY in Q4, exceeding analyst expectations. Copilot AI integration driving enterprise adoption across Office 365 suite.',
      sentiment: 'Bullish', pe_ratio: '34.2', market_cap: '$3.1T',
      earnings_summary: 'Revenue of $65.6B exceeded consensus of $64.5B',
      revenue: '$65.6B (Q4 2024)', recommendation: 'Buy -- cloud and AI momentum intact'
    },
    {
      ticker: 'TSLA', company_name: 'Tesla Inc.', current_price: '$245.80',
      price_change_percent: '-2.3%', weekly_change_percent: '-4.1%',
      key_levels: 'Support: $235, Resistance: $260',
      price_alert: 'Testing key support level',
      news_summary: 'Q4 deliveries came in below expectations at 480K units. Competition from Chinese EV makers intensifying. Robotaxi timeline remains uncertain.',
      sentiment: 'Bearish', pe_ratio: '62.8', market_cap: '$780B',
      earnings_summary: 'EPS of $0.71 missed consensus of $0.76',
      revenue: '$25.2B (Q4 2024)', recommendation: 'Sell -- delivery headwinds and valuation concerns'
    },
  ],
  overall_outlook: 'Portfolio is moderately positioned with a tilt toward large-cap tech. Consider rebalancing TSLA exposure given delivery headwinds. MSFT remains the strongest conviction holding with cloud and AI catalysts. Watch for Fed minutes next week for rate guidance.'
}

const SAMPLE_HISTORY: HistoryEntry[] = [
  {
    id: 'h1', date: '2026-02-27', summary: 'Mixed session with tech outperforming value',
    status: 'delivered', report: SAMPLE_REPORT
  },
  {
    id: 'h2', date: '2026-02-26', summary: 'Markets rally on strong jobs data',
    status: 'delivered', report: SAMPLE_REPORT
  },
]

const DEFAULT_SETTINGS: Settings = {
  whatsappNumber: '',
  countryCode: '+1',
  deliveryHour: '07',
  deliveryMinute: '30',
  timezone: 'America/New_York',
  priceAlerts: true,
  newsSentiment: true,
  fundamentals: true,
}

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-medium mb-2 tracking-wider">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm tracking-wider">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm tracking-widest uppercase"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Page() {
  const [watchlist, setWatchlist] = useState<string[]>([])
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastRunTime, setLastRunTime] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [saveStatus, setSaveStatus] = useState('')
  const [sampleMode, setSampleMode] = useState(false)
  const [scheduleId, setScheduleId] = useState(INITIAL_SCHEDULE_ID)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Load from localStorage after mount
  useEffect(() => {
    setMounted(true)
    try {
      const savedWatchlist = localStorage.getItem('stockpulse_watchlist')
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist))
      const savedSettings = localStorage.getItem('stockpulse_settings')
      if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) })
      const savedHistory = localStorage.getItem('stockpulse_history')
      if (savedHistory) setHistory(JSON.parse(savedHistory))
    } catch {
      // ignore parse errors
    }
  }, [])

  // Persist to localStorage
  useEffect(() => {
    if (!mounted) return
    localStorage.setItem('stockpulse_watchlist', JSON.stringify(watchlist))
  }, [watchlist, mounted])

  useEffect(() => {
    if (!mounted) return
    localStorage.setItem('stockpulse_settings', JSON.stringify(settings))
  }, [settings, mounted])

  useEffect(() => {
    if (!mounted) return
    localStorage.setItem('stockpulse_history', JSON.stringify(history))
  }, [history, mounted])

  // Handlers
  const handleAddTicker = (ticker: string) => {
    if (!watchlist.includes(ticker)) {
      setWatchlist((prev) => [...prev, ticker])
    }
  }

  const handleRemoveTicker = (ticker: string) => {
    setWatchlist((prev) => prev.filter((t) => t !== ticker))
  }

  const handleRunAnalysis = async () => {
    if (watchlist.length === 0) return
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const tickers = watchlist.join(', ')
    const today = new Date().toLocaleDateString()
    const message = `Analyze the following stocks in my watchlist: ${tickers}. Provide a comprehensive daily briefing covering price movements, news sentiment, and fundamental metrics for each stock. Today's date is ${today}.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success) {
        const data = result?.response?.result as AnalysisReport | undefined
        if (data) {
          setReport(data)
          setLastRunTime(new Date().toLocaleString())
          const entry: HistoryEntry = {
            id: Date.now().toString(),
            date: data.report_date ?? new Date().toLocaleDateString(),
            summary: data.market_summary?.slice(0, 100) ?? 'Analysis completed',
            status: 'delivered',
            report: data,
          }
          setHistory((prev) => [entry, ...prev].slice(0, 20))
        } else {
          setError('No analysis data received from agent')
        }
      } else {
        setError(result?.error ?? 'Analysis failed. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }

  const handleSaveSettings = () => {
    localStorage.setItem('stockpulse_settings', JSON.stringify(settings))
    setSaveStatus('Preferences saved')
    setTimeout(() => setSaveStatus(''), 3000)
  }

  const handleToggleSample = (val: boolean) => {
    setSampleMode(val)
    if (val) {
      setReport(SAMPLE_REPORT)
      setHistory(SAMPLE_HISTORY)
      setWatchlist(['AAPL', 'MSFT', 'TSLA'])
      setLastRunTime('Feb 28, 2026, 7:30:00 AM')
    } else {
      setReport(null)
      setHistory([])
      try {
        const saved = localStorage.getItem('stockpulse_watchlist')
        setWatchlist(saved ? JSON.parse(saved) : [])
      } catch {
        setWatchlist([])
      }
      setLastRunTime(null)
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-serif">
        <HeaderSection
          lastRunTime={lastRunTime}
          onOpenSettings={() => setSettingsOpen(true)}
          sampleMode={sampleMode}
          onToggleSample={handleToggleSample}
        />

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <aside className="w-full md:w-80 border-r border-border bg-card flex-shrink-0 md:h-[calc(100vh-57px)] overflow-y-auto">
            <WatchlistSection
              watchlist={watchlist}
              onAddTicker={handleAddTicker}
              onRemoveTicker={handleRemoveTicker}
            />
            <div className="px-4 pb-4">
              <ScheduleSection
                watchlist={watchlist}
                scheduleId={scheduleId}
                onScheduleIdChange={setScheduleId}
              />
            </div>
          </aside>

          <main className="flex-1 md:h-[calc(100vh-57px)] overflow-hidden">
            <AnalysisSection
              report={report}
              loading={loading}
              error={error}
              onRunAnalysis={handleRunAnalysis}
              watchlistCount={watchlist.length}
              history={history}
            />
          </main>
        </div>

        <SettingsDrawer
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          settings={settings}
          onSettingsChange={setSettings}
          onSave={handleSaveSettings}
          saveStatus={saveStatus}
        />

        {/* Agent Status Indicator */}
        <div className="fixed bottom-4 left-4 z-40">
          <div className="bg-card border border-border shadow-sm px-3 py-2 flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${activeAgentId ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
            <span className="text-xs tracking-wider text-muted-foreground">
              Stock Analysis Agent
            </span>
            {activeAgentId && (
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
