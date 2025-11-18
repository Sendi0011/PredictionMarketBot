'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

interface BetFormProps {
  marketId: string
  options: Array<{ id: string; option_name: string; option_value: number }>
}

export function BetForm({ marketId, options }: BetFormProps) {
  const [selectedOption, setSelectedOption] = useState(options[0]?.id || '')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function handleBet() {
    if (!selectedOption || !amount) {
      setError('Please select an option and enter an amount')
      return
    }

    setLoading(true)
    setError('')

    try {
      const selectedOpt = options.find(o => o.id === selectedOption)
      if (!selectedOpt) throw new Error('Invalid option')

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError('Please login to place a bet')
        return
      }

      const potentialPayout = parseFloat(amount) * (1 / selectedOpt.option_value)

      const { error: betError } = await supabase.from('user_bets').insert({
        user_id: user.id,
        market_id: marketId,
        option_id: selectedOption,
        amount: parseFloat(amount),
        odds: selectedOpt.option_value,
        potential_payout: potentialPayout,
        status: 'open',
      })

      if (betError) throw betError

      setAmount('')
      alert('Bet placed successfully!')
    } catch (err) {
      console.error('[v0] Bet error:', err)
      setError('Failed to place bet')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-2 block">Prediction</Label>
        <select
          value={selectedOption}
          onChange={(e) => setSelectedOption(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background"
        >
          {options.map(option => (
            <option key={option.id} value={option.id}>
              {option.option_name} ({(option.option_value * 100).toFixed(1)}%)
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="amount" className="mb-2 block">Amount (USDC)</Label>
        <Input
          id="amount"
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0"
          step="0.01"
        />
      </div>

      {selectedOption && amount && (
        <div className="p-3 bg-muted rounded-md text-sm">
          <p className="text-muted-foreground mb-1">Potential Payout:</p>
          <p className="font-bold text-lg">
            ${(parseFloat(amount) / (options.find(o => o.id === selectedOption)?.option_value || 1)).toFixed(2)} USDC
          </p>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button onClick={handleBet} disabled={loading} className="w-full">
        {loading ? 'Placing Bet...' : 'Place Bet'}
      </Button>
    </div>
  )
}
