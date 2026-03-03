import Link from 'next/link'
import { Compass, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">Account created!</h1>
        <p className="text-muted-foreground leading-relaxed mb-8">
          Your account has been successfully created. Head to your dashboard to start exploring.
        </p>
        <Button asChild>
          <Link href="/dashboard">
            <Compass className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  )
}
