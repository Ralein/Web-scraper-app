'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { DocumentViewer } from '@/components/document-viewer'
import { TeamManager } from '@/components/team-manager'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Users, MessageSquare, Settings } from 'lucide-react'
import { useCollection } from '@/hooks/use-collection'
import { ChatInterface } from '@/components/chat-interface'

export default function CollectionPage() {
  const params = useParams()
  const collectionId = params.id as string
  const { collection, documents, isLoading } = useCollection(collectionId)
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null)

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </DashboardLayout>
    )
  }

  if (!collection) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Collection not found</h2>
          <p className="text-muted-foreground">The collection you're looking for doesn't exist.</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{collection.title}</h1>
            <p className="text-muted-foreground">{collection.description}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Share</Button>
            <Button variant="outline">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs defaultValue="documents" className="w-full">
          <TabsList>
            <TabsTrigger value="documents">
              <FileText className="h-4 w-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger value="chat">
              <MessageSquare className="h-4 w-4 mr-2" />
              AI Chat
            </TabsTrigger>
            <TabsTrigger value="team">
              <Users className="h-4 w-4 mr-2" />
              Team
            </TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-4">
            <DocumentViewer 
              documents={documents}
              selectedDocument={selectedDocument}
              onSelectDocument={setSelectedDocument}
            />
          </TabsContent>

          <TabsContent value="chat">
            <ChatInterface collectionId={collectionId} />
          </TabsContent>

          <TabsContent value="team">
            <TeamManager collectionId={collectionId} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
