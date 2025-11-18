'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'

interface Market {
  id: string
  title: string
  description: string
  category: string
  resolved: boolean
  resolved_outcome: string | null
  ai_confidence: number | null
  resolution_date: string
}

export default function MarketsPage() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchMarkets()
  }, [])

  async function fetchMarkets() {
    try {
      const { data, error } = await supabase
        .from('prediction_markets')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMarkets(data || [])
    } catch (error) {
      console.error('[v0] Error fetching markets:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading markets...</div>
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Prediction Markets</h1>
            <p className="text-muted-foreground mt-2">
              Explore active markets and place your predictions
            </p>
          </div>
          <Link href="/markets/create">
            <Button>Create Market</Button>
          </Link>
        </div>

        {markets.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No markets available yet</p>
              <Link href="/markets/create">
                <Button>Create the first market</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {markets.map((market) => (
              <Link key={market.id} href={`/markets/${market.id}`}>
                <Card className="h-full hover:border-primary cursor-pointer transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{market.title}</CardTitle>
                        <CardDescription>{market.category}</CardDescription>
                      </div>
                      {market.resolved && (
                        <Badge variant="outline">Resolved</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {market.description}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Resolution Date:</span>
                        <span className="font-medium">
                          {new Date(market.resolution_date).toLocaleDateString()}
                        </span>
                      </div>
                      {market.ai_confidence && (
                        <div className="flex justify-between text-sm">
                          <span>AI Confidence:</span>
                          <span className="font-medium">{market.ai_confidence}%</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
