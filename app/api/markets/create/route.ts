import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { verifyMarketTruth } from '@/lib/ai-verification'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify with AI
    const aiResult = await verifyMarketTruth({
      title: body.title,
      description: body.description,
      resolutionDate: body.resolutionDate,
    })

    // Create market
    const { data: market, error: marketError } = await supabase
      .from('prediction_markets')
      .insert({
        title: body.title,
        description: body.description,
        category: body.category,
        created_by: user.id,
        resolution_date: body.resolutionDate,
        ai_confidence: aiResult.confidence,
        ai_analysis: aiResult.analysis,
      })
      .select()
      .single()

    if (marketError) throw marketError

    // Create market options
    const options = body.options || ['YES', 'NO']
    const initialOdds = 1 / options.length

    await supabase.from('market_options').insert(
      options.map((name: string) => ({
        market_id: market.id,
        option_name: name,
        option_value: initialOdds,
      }))
    )

    return NextResponse.json({ market })
  } catch (error) {
    console.error('[v0] Market creation error:', error)
    return NextResponse.json({ error: 'Failed to create market' }, { status: 500 })
  }
}
