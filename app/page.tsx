import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-primary">TruthBase</div>
          <div className="flex gap-4">
            <Link href="/markets">
              <Button variant="ghost">Markets</Button>
            </Link>
            <Link href="/dashboard">
              <Button>Dashboard</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6 text-pretty">
          Predict the Future on <span className="text-primary">WhatsApp</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          TruthBase is the AI-powered prediction market platform. Bet on real-world events, verify outcomes with AI, and earn through Base blockchain.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/markets">
            <Button size="lg">Explore Markets</Button>
          </Link>
          <Link href="/how-it-works">
            <Button size="lg" variant="outline">Learn More</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-lg border border-border">
            <div className="text-3xl mb-3">📱</div>
            <h3 className="font-bold text-lg mb-2">WhatsApp Native</h3>
            <p className="text-muted-foreground">
              Bet directly via WhatsApp. No apps to download, no wallets to set up.
            </p>
          </div>
          <div className="p-6 rounded-lg border border-border">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="font-bold text-lg mb-2">AI Verification</h3>
            <p className="text-muted-foreground">
              AI analyzes and verifies market outcomes with confidence scores.
            </p>
          </div>
          <div className="p-6 rounded-lg border border-border">
            <div className="text-3xl mb-3">⛓️</div>
            <h3 className="font-bold text-lg mb-2">Base Blockchain</h3>
            <p className="text-muted-foreground">
              Transparent, secure payouts on Base. Instant settlement, low fees.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to predict?</h2>
          <p className="mb-8 text-lg opacity-90">
            Start with a test prediction on WhatsApp or explore markets now
          </p>
          <Link href="/markets">
            <Button size="lg" variant="secondary">Get Started</Button>
          </Link>
        </div>
      </section>
    </main>
  )
}
