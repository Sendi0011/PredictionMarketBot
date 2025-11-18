import { NextRequest, NextResponse } from 'next/server'
import { getVerifyToken, parseWhatsAppMessage, sendWhatsAppMessage } from '@/lib/whatsapp-bot'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  if (mode === 'subscribe' && token === getVerifyToken()) {
    return NextResponse.json(challenge)
  }

  return NextResponse.json({ error: 'Invalid token' }, { status: 403 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('[v0] WhatsApp webhook:', body)

    const supabase = await createClient()
    const message = await parseWhatsAppMessage(body)

    if (message) {
      console.log('[v0] Parsed bet request:', message)

      // Get or create user
      let user = await supabase
        .from('users')
        .select('id')
        .eq('phone_number', message.phoneNumber)
        .single()

      if (user.error) {
        // Create user
        const { data: newUser } = await supabase
          .from('users')
          .insert({
            phone_number: message.phoneNumber,
            username: `user_${message.phoneNumber.slice(-6)}`,
            balance: 100, // Welcome bonus
          })
          .select()
          .single()

        user = { data: newUser }
      }

      // Send confirmation
      await sendWhatsAppMessage(
        message.phoneNumber,
        `✅ Bet received!\n\nMarket: ${message.marketId}\nPrediction: ${message.prediction}\nAmount: $${message.amount}`
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] Webhook error:', error)
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 })
  }
}
