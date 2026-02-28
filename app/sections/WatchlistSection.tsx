'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RiAddLine, RiCloseLine, RiSearchLine, RiStockLine } from 'react-icons/ri'

const POPULAR_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM',
  'V', 'WMT', 'JNJ', 'PG', 'UNH', 'HD', 'MA', 'DIS', 'PYPL',
  'NFLX', 'ADBE', 'CRM', 'INTC', 'AMD', 'COST', 'PEP', 'CSCO',
  'AVGO', 'ORCL', 'ACN', 'TXN', 'QCOM', 'BA', 'GS', 'BLK',
]

interface WatchlistSectionProps {
  watchlist: string[]
  onAddTicker: (ticker: string) => void
  onRemoveTicker: (ticker: string) => void
}

export default function WatchlistSection({ watchlist, onAddTicker, onRemoveTicker }: WatchlistSectionProps) {
  const [tickerInput, setTickerInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  const filteredSuggestions = tickerInput.trim()
    ? POPULAR_STOCKS.filter(
        (s) => s.startsWith(tickerInput.toUpperCase()) && !watchlist.includes(s)
      ).slice(0, 6)
    : []

  const handleAdd = () => {
    const ticker = tickerInput.trim().toUpperCase()
    if (ticker && !watchlist.includes(ticker)) {
      onAddTicker(ticker)
      setTickerInput('')
      setShowSuggestions(false)
    }
  }

  const handleSelectSuggestion = (ticker: string) => {
    onAddTicker(ticker)
    setTickerInput('')
    setShowSuggestions(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd()
    }
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <h2 className="font-serif text-sm tracking-widest uppercase text-muted-foreground mb-3">
          Watchlist
        </h2>
        <div className="relative">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            placeholder="Add ticker..."
            value={tickerInput}
            onChange={(e) => {
              setTickerInput(e.target.value)
              setShowSuggestions(true)
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            className="pl-9 pr-10 text-sm tracking-wider bg-background border-border"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAdd}
            disabled={!tickerInput.trim()}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-primary"
          >
            <RiAddLine className="h-4 w-4" />
          </Button>

          {showSuggestions && filteredSuggestions.length > 0 && (
            <div ref={suggestionsRef} className="absolute z-10 top-full left-0 right-0 mt-1 bg-card border border-border shadow-sm">
              {filteredSuggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSelectSuggestion(s)}
                  className="w-full text-left px-3 py-2 text-sm tracking-wider hover:bg-secondary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-3">
        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <RiStockLine className="h-8 w-8 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground tracking-wider mb-1">No stocks yet</p>
            <p className="text-xs text-muted-foreground/60 tracking-wider">Add your first stock to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {watchlist.map((ticker) => (
              <Card key={ticker} className="border border-border bg-background shadow-none">
                <CardContent className="flex items-center justify-between px-3 py-2">
                  <div className="flex items-center gap-2">
                    <RiStockLine className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium tracking-widest">{ticker}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveTicker(ticker)}
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                  >
                    <RiCloseLine className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="px-4 py-3 border-t border-border">
        <p className="text-xs text-muted-foreground tracking-wider text-center">
          {watchlist.length} {watchlist.length === 1 ? 'stock' : 'stocks'} tracked
        </p>
      </div>
    </div>
  )
}
