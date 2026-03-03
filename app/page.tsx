import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MapPin, Users, Shield, Star, ArrowRight, Globe, Compass, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Destination } from '@/lib/types'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'admin' || profile?.role === 'superadmin') {
      redirect('/admin')
    } else if (profile?.role === 'guide') {
      redirect('/guide')
    } else {
      redirect('/dashboard')
    }
  }

  const { data: destinations } = await supabase
    .from('destinations')
    .select('*')
    .eq('is_active', true)
    .limit(6)

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Compass className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground tracking-tight">Explore Hub</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#destinations" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Destinations</Link>
            <Link href="#guides" className="text-sm text-muted-foreground hover:text-foreground transition-colors">For Guides</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-6 bg-accent/20 text-accent-foreground border-accent/30 px-4 py-1.5 text-sm font-medium">
            AI-Powered Travel Platform
          </Badge>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground leading-tight tracking-tight text-balance mb-6">
            Explore the world{' '}
            <span className="text-primary">smarter</span>,<br />
            together
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-10 text-pretty">
            Connect with verified local guides, join travel groups with like-minded explorers, and get real-time safety insights powered by AI — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-base px-8" asChild>
              <Link href="/auth/sign-up">
                Start exploring <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8" asChild>
              <Link href="/auth/sign-up?role=guide">Become a Guide</Link>
            </Button>
          </div>
          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['bg-primary', 'bg-accent', 'bg-chart-3'].map((c, i) => (
                  <div key={i} className={`w-7 h-7 rounded-full ${c} border-2 border-background`} />
                ))}
              </div>
              <span>10,000+ explorers</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-accent text-accent" />
              <span>4.9 avg rating</span>
            </div>
            <div className="flex items-center gap-1">
              <Globe className="w-4 h-4 text-primary" />
              <span>50+ countries</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
              Everything you need to explore confidently
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              From AI-powered safety alerts to seamless guide booking — we have built it all.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'AI Safety Insights',
                desc: 'Real-time risk assessments and safety tips for every destination, updated continuously.',
                color: 'text-primary bg-primary/10',
              },
              {
                icon: Users,
                title: 'Travel Groups',
                desc: 'Find and join groups of compatible travelers heading to the same destination.',
                color: 'text-accent-foreground bg-accent/20',
              },
              {
                icon: MapPin,
                title: 'Verified Local Guides',
                desc: 'Book certified guides with verified credentials, reviews, and transparent pricing.',
                color: 'text-chart-3 bg-chart-3/10',
              },
              {
                icon: MessageCircle,
                title: 'AI Travel Assistant',
                desc: 'Get personalized itinerary recommendations, packing lists, and local tips 24/7.',
                color: 'text-primary bg-primary/10',
              },
              {
                icon: Star,
                title: 'Trusted Reviews',
                desc: 'Verified reviews from real travelers ensure you always make the right choice.',
                color: 'text-accent-foreground bg-accent/20',
              },
              {
                icon: Globe,
                title: 'Smart Matching',
                desc: 'Our algorithm matches you with compatible travel companions based on interests and style.',
                color: 'text-chart-3 bg-chart-3/10',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations */}
      <section id="destinations" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-2 text-balance">
                Top destinations
              </h2>
              <p className="text-muted-foreground">Explore handpicked locations with live safety data</p>
            </div>
            <Button variant="outline" asChild className="hidden sm:flex">
              <Link href="/auth/sign-up">See all <ArrowRight className="ml-1 w-4 h-4" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(destinations as Destination[] | null)?.map((dest) => (
              <div key={dest.id} className="group bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="relative h-48 overflow-hidden">
                  {dest.image_url && (
                    <img
                      src={dest.image_url}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute top-3 right-3">
                    <Badge
                      className={`text-xs font-medium ${
                        dest.risk_level === 'LOW'
                          ? 'bg-green-500/90 text-white border-0'
                          : dest.risk_level === 'MODERATE'
                          ? 'bg-amber-500/90 text-white border-0'
                          : 'bg-red-500/90 text-white border-0'
                      }`}
                    >
                      {dest.risk_level} RISK
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                    <MapPin className="w-3 h-3" />
                    <span>{dest.region || dest.country}</span>
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-1">{dest.name}</h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">{dest.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4 text-balance">
            Your next adventure starts here
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8">
            Join thousands of travelers exploring the world smarter with Explore Hub.
          </p>
          <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-base px-10" asChild>
            <Link href="/auth/sign-up">Create free account</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Compass className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">Explore Hub</span>
          </div>
          <span>2026 Explore Hub. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
