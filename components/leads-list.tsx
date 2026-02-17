"use client"

import { Mail, Phone, MapPin } from "lucide-react"

interface Lead {
  id: number
  name: string
  email: string
  phone: string
  status: string
  propertyInterest: string
  budget: string
  source: string
  notes: string
  lastContact: string
  nextFollowUp: string
}

interface LeadsListProps {
  leads: Lead[]
  selectedLeadId: number | null
  onSelectLead: (id: number) => void
  activeTab: string
}

export default function LeadsList({ leads, selectedLeadId, onSelectLead, activeTab }: LeadsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Hot":
        return "bg-red-100 text-red-800"
      case "Warm":
        return "bg-yellow-100 text-yellow-800"
      case "Cold":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="divide-y divide-border">
      {leads.length > 0 ? (
        leads.map((lead) => (
          <div
            key={lead.id}
            onClick={() => onSelectLead(lead.id)}
            className={`p-4 cursor-pointer border-l-4 transition ${
              selectedLeadId === lead.id ? "border-l-primary bg-muted" : "border-l-transparent hover:bg-muted/50"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{lead.name}</h3>
                  <p className="text-sm text-muted-foreground">{lead.propertyInterest}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(lead.status)}`}>
                  {lead.status}
                </span>
              </div>

              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {lead.email}
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {lead.phone}
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {lead.budget}
                </div>
              </div>

              <div className="pt-2 border-t border-border text-xs text-muted-foreground">
                Next follow-up: {lead.nextFollowUp}
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="p-8 text-center text-muted-foreground">
          <p>No leads yet. Create one to get started!</p>
        </div>
      )}
    </div>
  )
}
