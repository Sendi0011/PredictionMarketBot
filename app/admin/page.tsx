'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Market {
  id: string
  title: string
  description: string
  resolved: boolean
  resolved_outcome: string | null
  total_volume: number
  created_at: string
}

interface AdminStats {
  totalMarkets: number
  resolvedMarkets: number
  totalVolume: number
  totalUsers: number
  platformFees: number
}

export default function AdminDashboard() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [resolutionOutcome, setResolutionOutcome] = useState('')
  const supabase = createClient()

  useEffect(() => {
    checkAuth()
    fetchData()
  }, [])

  async function checkAuth() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/login'
    }
  }

  async function fetchData() {
    try {
      const [marketsRes, statsRes] = await Promise.all([
        supabase
          .from('prediction_markets')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.rpc('get_admin_stats')
      ])

      if (marketsRes.error) throw marketsRes.error
      setMarkets(marketsRes.data || [])

      if (statsRes.data) {
        setStats(statsRes.data)
      }
    } catch (error) {
      console.error('[v0] Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function resolveMarket(marketId: string, outcome: string) {
    try {
      const { error } = await supabase
        .from('prediction_markets')
        .update({ resolved: true, resolved_outcome: outcome })
        .eq('id', marketId)

      if (error) throw error

      // Call smart contract to resolve
      const response = await fetch('/api/admin/resolve-market', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketId, outcome })
      })

      if (!response.ok) throw new Error('Contract resolution failed')

      setResolvingId(null)
      setResolutionOutcome('')
      fetchData()
    } catch (error) {
      console.error('[v0] Resolution error:', error)
      alert('Failed to resolve market')
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8">Loading admin dashboard...</div>

  const unresolvedMarkets = markets.filter(m => !m.resolved)
  const totalVolumeUnresolved = unresolvedMarkets.reduce((sum, m) => sum + (m.total_volume || 0), 0)

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats Grid */}
        {stats && (
          <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Total Markets</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.totalMarkets}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Resolved</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.resolvedMarkets}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Total Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">${(stats.totalVolume || 0).toFixed(0)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Users</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.totalUsers}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Platform Fees</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary">${(stats.platformFees || 0).toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Markets Management */}
        <Card>
          <CardHeader>
            <CardTitle>Markets Management</CardTitle>
            <CardDescription>
              Manage and resolve prediction markets
            </CardDescription>
          </CardHeader>
          <CardContent>
            {markets.length === 0 ? (
              <p className="text-muted-foreground">No markets available</p>
            ) : (
              <div className="space-y-4">
                {markets.map(market => (
                  <div
                    key={market.id}
                    className="p-4 border border-border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{market.title}</h3>
                        <p className="text-sm text-muted-foreground">{market.description}</p>
                      </div>
                      <Badge variant={market.resolved ? 'default' : 'secondary'}>
                        {market.resolved ? 'Resolved' : 'Active'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Volume</p>
                        <p className="font-bold">${(market.total_volume || 0).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Created</p>
                        <p className="font-bold">{new Date(market.created_at).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Outcome</p>
                        <p className="font-bold">{market.resolved_outcome || 'Pending'}</p>
                      </div>
                    </div>

                    {!market.resolved && (
                      <div className="flex gap-2">
                        {resolvingId === market.id ? (
                          <div className="flex gap-2 w-full">
                            <Input
                              placeholder="Outcome (YES/NO/MAYBE)"
                              value={resolutionOutcome}
                              onChange={(e) => setResolutionOutcome(e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              onClick={() => resolveMarket(market.id, resolutionOutcome)}
                              size="sm"
                            >
                              Confirm
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setResolvingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => setResolvingId(market.id)}
                            variant="outline"
                            size="sm"
                          >
                            Resolve Market
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Resolutions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Pending Resolutions</CardTitle>
            <CardDescription>
              {unresolvedMarkets.length} unresolved markets with ${totalVolumeUnresolved.toFixed(2)} at stake
            </CardDescription>
          </CardHeader>
          <CardContent>
            {unresolvedMarkets.length === 0 ? (
              <p className="text-muted-foreground">All markets resolved!</p>
            ) : (
              <div className="space-y-2">
                {unresolvedMarkets.map(market => (
                  <div key={market.id} className="flex justify-between items-center p-2 bg-muted/50 rounded">
                    <span className="font-medium">{market.title}</span>
                    <Badge variant="outline">${(market.total_volume || 0).toFixed(2)}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
