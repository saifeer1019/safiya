"use client"

import { useState } from "react"
import Navigation from "@/components/navigation"
import CRMSidebar from "@/components/crm-sidebar"
import LeadsList from "@/components/leads-list"
import LeadDetails from "@/components/lead-details"
import AddLeadModal from "@/components/add-lead-modal"

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState<"leads" | "contacts" | "activities">("leads")
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [leads, setLeads] = useState([
    {
      id: 1,
      name: "John Smith",
      email: "john.smith@email.com",
      phone: "(555) 123-4567",
      status: "Hot",
      propertyInterest: "Modern Downtown Penthouse",
      budget: "$2,500,000 - $3,000,000",
      source: "Website",
      notes: "Very interested in downtown properties, looking to move within 30 days",
      lastContact: "March 14, 2025",
      nextFollowUp: "March 18, 2025",
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah.j@email.com",
      phone: "(555) 234-5678",
      status: "Warm",
      propertyInterest: "Suburban Family Home",
      budget: "$1,200,000 - $1,600,000",
      source: "Referral",
      notes: "Family of 4, looking for properties with good schools nearby",
      lastContact: "March 12, 2025",
      nextFollowUp: "March 19, 2025",
    },
    {
      id: 3,
      name: "Michael Chen",
      email: "m.chen@email.com",
      phone: "(555) 345-6789",
      status: "Warm",
      propertyInterest: "Luxury Condo",
      budget: "$1,700,000 - $2,200,000",
      source: "Social Media",
      notes: "First-time investor, needs guidance on investment properties",
      lastContact: "March 10, 2025",
      nextFollowUp: "March 20, 2025",
    },
    {
      id: 4,
      name: "Emily Davis",
      email: "emily.d@email.com",
      phone: "(555) 456-7890",
      status: "Cold",
      propertyInterest: "Multi-family Investment",
      budget: "$3,000,000+",
      source: "Cold Call",
      notes: "Portfolio investor, interested in multi-unit properties",
      lastContact: "March 8, 2025",
      nextFollowUp: "March 25, 2025",
    },
    {
      id: 5,
      name: "David Wilson",
      email: "d.wilson@email.com",
      phone: "(555) 567-8901",
      status: "Hot",
      propertyInterest: "Coastal Estate Villa",
      budget: "$2,800,000 - $3,500,000",
      source: "Email Campaign",
      notes: "Ready to make an offer, needs financing arranged",
      lastContact: "March 15, 2025",
      nextFollowUp: "March 17, 2025",
    },
  ])

  const selectedLead = leads.find((l) => l.id === selectedLeadId)

  const handleAddLead = (newLead: any) => {
    const lead = {
      ...newLead,
      id: Math.max(...leads.map((l) => l.id)) + 1,
      lastContact: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      nextFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    }
    setLeads([...leads, lead])
    setIsModalOpen(false)
  }

  const handleUpdateLead = (updatedLead: any) => {
    setLeads(leads.map((l) => (l.id === updatedLead.id ? updatedLead : l)))
  }

  const handleDeleteLead = (leadId: number) => {
    setLeads(leads.filter((l) => l.id !== leadId))
    setSelectedLeadId(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <CRMSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onAddLead={() => setIsModalOpen(true)}
          leadsCount={leads.length}
        />

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Leads List */}
          <div className="w-full lg:w-2/5 border-r border-muted overflow-y-auto">
            <LeadsList
              leads={leads}
              selectedLeadId={selectedLeadId}
              onSelectLead={setSelectedLeadId}
              activeTab={activeTab}
            />
          </div>

          {/* Lead Details */}
          <div className="hidden lg:flex w-3/5 flex-col overflow-y-auto">
            {selectedLead ? (
              <LeadDetails lead={selectedLead} onUpdate={handleUpdateLead} onDelete={handleDeleteLead} />
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>Select a lead to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Lead Modal */}
      {isModalOpen && <AddLeadModal onClose={() => setIsModalOpen(false)} onSubmit={handleAddLead} />}
    </div>
  )
}
