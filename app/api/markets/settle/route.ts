import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { marketId, winningOption } = await request.json()
    const supabase = await createClient()

    // Get all bets for winning option
    const { data: winningBets, error: betsError } = await supabase
      .from('user_bets')
      .select('*')
      .eq('market_id', marketId)
      .eq('option_id', winningOption)
      .eq('status', 'open')

    if (betsError) throw betsError

    // Settle each bet
    for (const bet of winningBets || []) {
      const { error: updateError } = await supabase
        .from('user_bets')
        .update({
          status: 'settled',
          payout_amount: bet.potential_payout,
          settled_at: new Date().toISOString()
        })
        .eq('id', bet.id)

      if (updateError) throw updateError
    }

    // Lose all losing bets
    const { data: allBets } = await supabase
      .from('user_bets')
      .select('*')
      .eq('market_id', marketId)
      .eq('status', 'open')

    for (const bet of allBets || []) {
      if (bet.option_id !== winningOption) {
        await supabase
          .from('user_bets')
          .update({
            status: 'settled',
            payout_amount: 0,
            settled_at: new Date().toISOString()
          })
          .eq('id', bet.id)
      }
    }

    return NextResponse.json({ success: true, settledBets: winningBets?.length || 0 })
  } catch (error) {
    console.error('[v0] Settlement error:', error)
    return NextResponse.json({ error: 'Settlement failed' }, { status: 500 })
  }
}
