import { MessageSquare } from 'lucide-react'

export default function GuideMessagesPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Messages</h1>
        <p className="text-muted-foreground mt-1">Communicate with travelers about their trips.</p>
      </div>

      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
          <MessageSquare className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-base font-semibold text-foreground mb-2">Messaging coming soon</h2>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          Direct messaging with travelers will be available in a future update. In the meantime, coordinate through your booking details.
        </p>
      </div>
    </div>
  )
}
