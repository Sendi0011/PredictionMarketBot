'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { BetForm } from '@/components/bet-form'

interface Market {
  id: string
  title: string
  description: string
  category: string
  resolved: boolean
  resolved_outcome: string | null
  ai_confidence: number | null
  ai_analysis: string | null
  resolution_date: string
  created_at: string
}

interface MarketOption {
  id: string
  option_name: string
  total_volume: number
  option_value: number
}

export default function MarketDetailPage() {
  const params = useParams()
  const marketId = params.id as string
  const [market, setMarket] = useState<Market | null>(null)
  const [options, setOptions] = useState<MarketOption[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchMarket()
  }, [marketId])

  async function fetchMarket() {
    try {
      const [marketRes, optionsRes] = await Promise.all([
        supabase.from('prediction_markets').select('*').eq('id', marketId).single(),
        supabase.from('market_options').select('*').eq('market_id', marketId),
      ])

      if (marketRes.error) throw marketRes.error
      if (optionsRes.error) throw optionsRes.error

      setMarket(marketRes.data)
      setOptions(optionsRes.data || [])
    } catch (error) {
      console.error('[v0] Error fetching market:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8">Loading market...</div>
  if (!market) return <div className="container mx-auto px-4 py-8">Market not found</div>

  const totalVolume = options.reduce((sum, opt) => sum + opt.total_volume, 0)

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Market Details */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Badge>{market.category}</Badge>
                {market.resolved && <Badge variant="destructive">Resolved</Badge>}
              </div>
              <h1 className="text-4xl font-bold mb-2">{market.title}</h1>
              <p className="text-lg text-muted-foreground">{market.description}</p>
            </div>

            {market.ai_analysis && (
              <Card className="border-primary/30 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span>🤖</span> AI Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-3">{market.ai_analysis}</p>
                  {market.ai_confidence && (
                    <div className="text-sm">
                      Confidence: <span className="font-bold">{market.ai_confidence}%</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Odds Display */}
            <Card>
              <CardHeader>
                <CardTitle>Market Odds</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {options.map((option) => (
                    <div key={option.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{option.option_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Volume: ${option.total_volume.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          {(option.option_value * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Total Volume: ${totalVolume.toFixed(2)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Betting Sidebar */}
          <div>
            <div className="space-y-4 sticky top-4">
              <Card>
                <CardHeader>
                  <CardTitle>Place Bet</CardTitle>
                  <CardDescription>
                    Predict the outcome
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <BetForm marketId={marketId} options={options} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Market Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Resolution Date</p>
                    <p className="font-medium">
                      {new Date(market.resolution_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-medium">
                      {new Date(market.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className="font-medium">
                      {market.resolved ? 'Resolved' : 'Active'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
