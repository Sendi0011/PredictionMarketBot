'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface UserData {
  balance: number
  reputation_score: number
  username: string
}

interface UserBet {
  id: string
  amount: number
  odds: number
  potential_payout: number
  status: string
  created_at: string
  market: {
    title: string
  }
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null)
  const [bets, setBets] = useState<UserBet[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchUserData()
  }, [])

  async function fetchUserData() {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) {
        // Redirect to login
        window.location.href = '/login'
        return
      }

      const [userRes, betsRes] = await Promise.all([
        supabase.from('users').select('*').eq('id', authUser.id).single(),
        supabase.from('user_bets')
          .select(`
            *,
            market:market_id(title)
          `)
          .eq('user_id', authUser.id)
          .order('created_at', { ascending: false }),
      ])

      if (userRes.data) setUser(userRes.data)
      if (betsRes.data) setBets(betsRes.data)
    } catch (error) {
      console.error('[v0] Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8">Loading dashboard...</div>

  const openBets = bets.filter(b => b.status === 'open').length
  const totalStaked = bets.reduce((sum, b) => sum + b.amount, 0)
  const totalPotential = bets.reduce((sum, b) => sum + b.potential_payout, 0)

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Balance</CardTitle>
              <CardDescription>Available USDC</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                ${user?.balance.toFixed(2) || '0.00'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Reputation</CardTitle>
              <CardDescription>Accuracy score</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{user?.reputation_score || '0'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Open Bets</CardTitle>
              <CardDescription>Active predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{openBets}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Potential</CardTitle>
              <CardDescription>If all win</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                ${totalPotential.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bets Table */}
        <Card>
          <CardHeader>
            <CardTitle>Your Bets</CardTitle>
            <CardDescription>
              Total staked: ${totalStaked.toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {bets.length === 0 ? (
              <p className="text-muted-foreground">No bets yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-3">Market</th>
                      <th className="text-right py-3 px-3">Amount</th>
                      <th className="text-right py-3 px-3">Odds</th>
                      <th className="text-right py-3 px-3">Potential</th>
                      <th className="text-center py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bets.map(bet => (
                      <tr key={bet.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-3">{bet.market.title}</td>
                        <td className="text-right py-3 px-3">${bet.amount.toFixed(2)}</td>
                        <td className="text-right py-3 px-3">{(bet.odds * 100).toFixed(1)}%</td>
                        <td className="text-right py-3 px-3 font-medium">
                          ${bet.potential_payout.toFixed(2)}
                        </td>
                        <td className="text-center py-3 px-3">
                          <Badge variant={bet.status === 'open' ? 'default' : 'secondary'}>
                            {bet.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
