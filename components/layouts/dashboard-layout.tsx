'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { MobileNav } from '@/components/mobile-nav'
import { Topbar } from '@/components/topbar'
import { useMobile } from '@/hooks/use-mobile'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const isMobile = useMobile()

  return (
    <div className="min-h-screen bg-background">
      {isMobile ? (
        <>
          <MobileNav sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <div className="pt-16">
            <main className="p-4">
              {children}
            </main>
          </div>
        </>
      ) : (
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex flex-col">
            <Topbar />
            <main className="flex-1 p-6">
              {children}
            </main>
          </div>
        </div>
      )}
    </div>
  )
}
