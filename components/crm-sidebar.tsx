"use client"

import { Plus, Users, Activity, FileText } from "lucide-react"

interface CRMSidebarProps {
  activeTab: string
  setActiveTab: (tab: "leads" | "contacts" | "activities") => void
  onAddLead: () => void
  leadsCount: number
}

export default function CRMSidebar({ activeTab, setActiveTab, onAddLead, leadsCount }: CRMSidebarProps) {
  const tabs = [
    { id: "leads", label: "Leads", icon: Users, count: leadsCount },
    { id: "contacts", label: "Contacts", icon: FileText, count: leadsCount },
    { id: "activities", label: "Activities", icon: Activity, count: 0 },
  ]

  return (
    <div className="w-64 bg-card border-r border-border p-6 flex flex-col">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">CRM</h1>
        <p className="text-sm text-muted-foreground">Manage your leads</p>
      </div>

      {/* Add Lead Button */}
      <button
        onClick={onAddLead}
        className="w-full mb-8 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Add Lead
      </button>

      {/* Navigation Tabs */}
      <nav className="space-y-2 flex-1">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "leads" | "contacts" | "activities")}
              className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center justify-between ${
                activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </div>
              <span className="text-sm opacity-75">{tab.count}</span>
            </button>
          )
        })}
      </nav>

      {/* Stats Card */}
      <div className="bg-muted p-4 rounded-lg space-y-3">
        <h3 className="font-semibold text-foreground text-sm">Quick Stats</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Hot Leads:</span>
            <span className="font-bold text-primary">2</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Warm Leads:</span>
            <span className="font-bold text-primary">2</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cold Leads:</span>
            <span className="font-bold text-primary">1</span>
          </div>
        </div>
      </div>
    </div>
  )
}
