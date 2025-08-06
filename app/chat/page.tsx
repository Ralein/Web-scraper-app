'use client'

import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { ChatInterface } from '@/components/chat-interface'

export default function ChatPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI Assistant</h1>
          <p className="text-muted-foreground">Chat with your documents and get AI-powered insights</p>
        </div>
        
        <div className="h-[calc(100vh-200px)]">
          <ChatInterface />
        </div>
      </div>
    </DashboardLayout>
  )
}
