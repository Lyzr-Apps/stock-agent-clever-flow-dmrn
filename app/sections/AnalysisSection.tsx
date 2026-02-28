'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Skeleton } from '@/components/ui/skeleton'
import { RiPlayLine, RiArrowUpLine, RiArrowDownLine, RiRefreshLine, RiNewspaperLine, RiBarChartLine, RiExpandUpDownLine, RiErrorWarningLine, RiHistoryLine } from 'react-icons/ri'
import { Loader2 } from 'lucide-react'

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

interface AnalysisSectionProps {
  report: AnalysisReport | null
  loading: boolean
  error: string | null
  onRunAnalysis: () => void
  watchlistCount: number
  history: HistoryEntry[]
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-medium text-sm mt-2 mb-1 tracking-wider">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-medium text-base mt-2 mb-1 tracking-wider">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-medium text-lg mt-3 mb-1 tracking-wider">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-medium">{part}</strong> : part)
}

function isPositive(val: string | undefined): boolean {
  if (!val) return false
  return val.includes('+') || (parseFloat(val.replace(/[^0-9.-]/g, '')) > 0 && !val.includes('-'))
}

function isNegative(val: string | undefined): boolean {
  if (!val) return false
  return val.includes('-')
}

function SentimentBadge({ sentiment }: { sentiment?: string }) {
  if (!sentiment) return null
  const s = sentiment.toLowerCase()
  if (s.includes('bullish')) return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-xs tracking-wider">Bullish</Badge>
  if (s.includes('bearish')) return <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50 text-xs tracking-wider">Bearish</Badge>
  return <Badge variant="outline" className="text-xs tracking-wider">Neutral</Badge>
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-20 w-full" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

function StockPriceCard({ stock }: { stock: StockData }) {
  const positive = isPositive(stock.price_change_percent)
  const negative = isNegative(stock.price_change_percent)
  return (
    <Card className="border border-border shadow-none">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="text-sm font-medium tracking-widest">{stock.ticker ?? 'N/A'}</span>
            <p className="text-xs text-muted-foreground tracking-wider">{stock.company_name ?? ''}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium tracking-wider">{stock.current_price ?? '--'}</p>
            <div className="flex items-center gap-1 justify-end">
              {positive && <RiArrowUpLine className="h-3 w-3 text-emerald-600" />}
              {negative && <RiArrowDownLine className="h-3 w-3 text-red-600" />}
              <span className={`text-xs tracking-wider ${positive ? 'text-emerald-600' : negative ? 'text-red-600' : 'text-muted-foreground'}`}>
                {stock.price_change_percent ?? '--'}
              </span>
            </div>
          </div>
        </div>
        <Separator className="my-2" />
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground tracking-wider">Weekly</span>
            <p className={`tracking-wider ${isPositive(stock.weekly_change_percent) ? 'text-emerald-600' : isNegative(stock.weekly_change_percent) ? 'text-red-600' : ''}`}>
              {stock.weekly_change_percent ?? '--'}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground tracking-wider">Key Levels</span>
            <p className="tracking-wider">{stock.key_levels ?? '--'}</p>
          </div>
        </div>
        {stock.price_alert && (
          <div className="mt-2 flex items-start gap-1.5">
            <RiErrorWarningLine className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-primary tracking-wider">{stock.price_alert}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function AnalysisSection({ report, loading, error, onRunAnalysis, watchlistCount, history }: AnalysisSectionProps) {
  const [priceOpen, setPriceOpen] = useState(true)
  const [newsOpen, setNewsOpen] = useState(true)
  const [fundOpen, setFundOpen] = useState(true)
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null)

  const stocks = report && Array.isArray(report.stocks) ? report.stocks : []

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        {/* CTA */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg tracking-widest uppercase text-foreground">Analysis</h2>
            <p className="text-xs text-muted-foreground tracking-wider mt-0.5">
              {watchlistCount > 0 ? `${watchlistCount} stocks in watchlist` : 'Add stocks to begin'}
            </p>
          </div>
          <Button onClick={onRunAnalysis} disabled={loading || watchlistCount === 0} className="tracking-widest text-xs uppercase bg-primary text-primary-foreground hover:bg-primary/90">
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
            ) : (
              <><RiPlayLine className="mr-2 h-4 w-4" /> Run Analysis</>
            )}
          </Button>
        </div>

        {/* Error */}
        {error && (
          <Card className="border-destructive/30 bg-destructive/5 shadow-none">
            <CardContent className="p-4 flex items-start gap-2">
              <RiErrorWarningLine className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive tracking-wider">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Loading */}
        {loading && <LoadingSkeleton />}

        {/* Empty state */}
        {!loading && !report && !error && (
          <Card className="border border-border shadow-none">
            <CardContent className="py-16 flex flex-col items-center text-center">
              <RiBarChartLine className="h-10 w-10 text-muted-foreground/30 mb-4" />
              <p className="text-sm text-muted-foreground tracking-wider mb-1">No analysis yet</p>
              <p className="text-xs text-muted-foreground/60 tracking-wider">Run an analysis to see your daily stock briefing</p>
            </CardContent>
          </Card>
        )}

        {/* Report */}
        {!loading && report && (
          <div className="space-y-4">
            {/* Date & Summary */}
            <Card className="border border-border shadow-none">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground tracking-widest uppercase">Report</span>
                  <span className="text-xs text-muted-foreground tracking-wider">{report.report_date ?? ''}</span>
                </div>
                {report.market_summary && (
                  <div className="mt-2">{renderMarkdown(report.market_summary)}</div>
                )}
              </CardContent>
            </Card>

            {/* Price Movements */}
            <Collapsible open={priceOpen} onOpenChange={setPriceOpen}>
              <Card className="border border-border shadow-none">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-secondary/50 transition-colors py-3 px-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm tracking-widest uppercase font-medium flex items-center gap-2">
                        <RiRefreshLine className="h-4 w-4 text-primary" />
                        <span>Price Movements & Alerts</span>
                        <span className="w-12 h-px bg-primary/40 hidden md:inline-block" />
                      </CardTitle>
                      <RiExpandUpDownLine className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="px-4 pb-4 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {stocks.map((stock, idx) => (
                        <StockPriceCard key={stock.ticker ?? idx} stock={stock} />
                      ))}
                    </div>
                    {stocks.length === 0 && (
                      <p className="text-xs text-muted-foreground tracking-wider text-center py-4">No stock data available</p>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* News & Sentiment */}
            <Collapsible open={newsOpen} onOpenChange={setNewsOpen}>
              <Card className="border border-border shadow-none">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-secondary/50 transition-colors py-3 px-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm tracking-widest uppercase font-medium flex items-center gap-2">
                        <RiNewspaperLine className="h-4 w-4 text-primary" />
                        <span>News & Sentiment</span>
                        <span className="w-12 h-px bg-primary/40 hidden md:inline-block" />
                      </CardTitle>
                      <RiExpandUpDownLine className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="px-4 pb-4 pt-0 space-y-3">
                    {stocks.map((stock, idx) => (
                      <div key={stock.ticker ?? idx} className="border border-border p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium tracking-widest">{stock.ticker ?? 'N/A'}</span>
                          <SentimentBadge sentiment={stock.sentiment} />
                        </div>
                        {stock.news_summary && (
                          <div className="text-muted-foreground">{renderMarkdown(stock.news_summary)}</div>
                        )}
                      </div>
                    ))}
                    {stocks.length === 0 && (
                      <p className="text-xs text-muted-foreground tracking-wider text-center py-4">No news data available</p>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Fundamentals */}
            <Collapsible open={fundOpen} onOpenChange={setFundOpen}>
              <Card className="border border-border shadow-none">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-secondary/50 transition-colors py-3 px-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm tracking-widest uppercase font-medium flex items-center gap-2">
                        <RiBarChartLine className="h-4 w-4 text-primary" />
                        <span>Fundamental Snapshot</span>
                        <span className="w-12 h-px bg-primary/40 hidden md:inline-block" />
                      </CardTitle>
                      <RiExpandUpDownLine className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="px-4 pb-4 pt-0 space-y-3">
                    {stocks.map((stock, idx) => (
                      <div key={stock.ticker ?? idx} className="border border-border p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium tracking-widest">{stock.ticker ?? 'N/A'}</span>
                          <span className="text-xs text-muted-foreground tracking-wider">{stock.company_name ?? ''}</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="text-muted-foreground tracking-wider block">P/E Ratio</span>
                            <span className="tracking-wider font-medium">{stock.pe_ratio ?? '--'}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground tracking-wider block">Market Cap</span>
                            <span className="tracking-wider font-medium">{stock.market_cap ?? '--'}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground tracking-wider block">Revenue</span>
                            <span className="tracking-wider font-medium">{stock.revenue ?? '--'}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground tracking-wider block">Recommendation</span>
                            <span className="tracking-wider font-medium">{stock.recommendation ?? '--'}</span>
                          </div>
                        </div>
                        {stock.earnings_summary && (
                          <div className="mt-2">
                            <span className="text-xs text-muted-foreground tracking-wider block mb-1">Earnings</span>
                            <div className="text-muted-foreground">{renderMarkdown(stock.earnings_summary)}</div>
                          </div>
                        )}
                      </div>
                    ))}
                    {stocks.length === 0 && (
                      <p className="text-xs text-muted-foreground tracking-wider text-center py-4">No fundamental data available</p>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Overall Outlook */}
            {report.overall_outlook && (
              <Card className="border border-primary/20 shadow-none">
                <CardContent className="p-4">
                  <span className="text-xs text-muted-foreground tracking-widest uppercase block mb-2">Overall Outlook</span>
                  <div>{renderMarkdown(report.overall_outlook)}</div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* History */}
        <div className="pt-4">
          <div className="flex items-center gap-2 mb-3">
            <RiHistoryLine className="h-4 w-4 text-primary" />
            <h3 className="font-serif text-sm tracking-widest uppercase text-muted-foreground">History</h3>
            <span className="flex-1 h-px bg-border" />
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground tracking-wider text-center py-4">No past analyses</p>
          ) : (
            <div className="space-y-2">
              {history.map((entry) => (
                <Card key={entry.id} className="border border-border shadow-none">
                  <CardContent className="p-3">
                    <button
                      onClick={() => setExpandedHistory(expandedHistory === entry.id ? null : entry.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs tracking-wider font-medium">{entry.date}</span>
                          <Badge variant="outline" className={`text-xs tracking-wider ${entry.status === 'delivered' ? 'border-emerald-300 text-emerald-700' : entry.status === 'failed' ? 'border-red-300 text-red-700' : 'border-yellow-300 text-yellow-700'}`}>
                            {entry.status === 'delivered' ? 'Delivered' : entry.status === 'failed' ? 'Failed' : 'Pending'}
                          </Badge>
                        </div>
                        <RiExpandUpDownLine className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground tracking-wider mt-1 line-clamp-1">{entry.summary}</p>
                    </button>
                    {expandedHistory === entry.id && entry.report && (
                      <div className="mt-3 pt-3 border-t border-border">
                        {entry.report.market_summary && (
                          <div className="mb-2">{renderMarkdown(entry.report.market_summary)}</div>
                        )}
                        {Array.isArray(entry.report.stocks) && entry.report.stocks.map((stock, idx) => (
                          <div key={stock.ticker ?? idx} className="border border-border p-2 mb-2 text-xs">
                            <div className="flex justify-between mb-1">
                              <span className="font-medium tracking-widest">{stock.ticker ?? 'N/A'}</span>
                              <span className={`${isPositive(stock.price_change_percent) ? 'text-emerald-600' : isNegative(stock.price_change_percent) ? 'text-red-600' : ''}`}>
                                {stock.current_price ?? ''} ({stock.price_change_percent ?? ''})
                              </span>
                            </div>
                            <p className="text-muted-foreground">{stock.recommendation ?? ''}</p>
                          </div>
                        ))}
                        {entry.report.overall_outlook && (
                          <div className="mt-2">{renderMarkdown(entry.report.overall_outlook)}</div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </ScrollArea>
  )
}
