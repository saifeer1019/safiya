"use client"

import { useState } from "react"
import { Mail, Phone, Calendar, FileText, Trash2, Edit2 } from "lucide-react"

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

interface LeadDetailsProps {
  lead: Lead
  onUpdate: (lead: Lead) => void
  onDelete: (id: number) => void
}

export default function LeadDetails({ lead, onUpdate, onDelete }: LeadDetailsProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedLead, setEditedLead] = useState(lead)

  const handleSave = () => {
    onUpdate(editedLead)
    setIsEditing(false)
  }

  const statusOptions = ["Hot", "Warm", "Cold"]

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-border pb-6">
        <div>
          {isEditing ? (
            <input
              type="text"
              value={editedLead.name}
              onChange={(e) => setEditedLead({ ...editedLead, name: e.target.value })}
              className="text-3xl font-bold text-foreground bg-background border border-input rounded px-2 py-1"
            />
          ) : (
            <h1 className="text-3xl font-bold text-foreground">{lead.name}</h1>
          )}
          <p className="text-muted-foreground mt-1">{lead.source}</p>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-foreground hover:bg-muted rounded-lg transition"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDelete(lead.id)}
                className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditing(false)
                  setEditedLead(lead)
                }}
                className="px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">Status</label>
        {isEditing ? (
          <select
            value={editedLead.status}
            onChange={(e) => setEditedLead({ ...editedLead, status: e.target.value })}
            className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        ) : (
          <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded font-semibold text-sm">
            {lead.status}
          </div>
        )}
      </div>

      {/* Contact Information */}
      <div className="bg-muted p-6 rounded-lg space-y-4">
        <h2 className="font-semibold text-foreground">Contact Information</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-primary" />
            {isEditing ? (
              <input
                type="email"
                value={editedLead.email}
                onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })}
                className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground"
              />
            ) : (
              <span>{lead.email}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-primary" />
            {isEditing ? (
              <input
                type="tel"
                value={editedLead.phone}
                onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })}
                className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-foreground"
              />
            ) : (
              <span>{lead.phone}</span>
            )}
          </div>
        </div>
      </div>

      {/* Property Information */}
      <div className="bg-muted p-6 rounded-lg space-y-4">
        <h2 className="font-semibold text-foreground">Property Information</h2>
        <div className="space-y-3">
          <div>
            <label className="text-sm text-muted-foreground">Property Interest</label>
            {isEditing ? (
              <input
                type="text"
                value={editedLead.propertyInterest}
                onChange={(e) => setEditedLead({ ...editedLead, propertyInterest: e.target.value })}
                className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground mt-1"
              />
            ) : (
              <p className="text-foreground font-medium">{lead.propertyInterest}</p>
            )}
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Budget</label>
            {isEditing ? (
              <input
                type="text"
                value={editedLead.budget}
                onChange={(e) => setEditedLead({ ...editedLead, budget: e.target.value })}
                className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground mt-1"
              />
            ) : (
              <p className="text-foreground font-medium">{lead.budget}</p>
            )}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-muted p-6 rounded-lg space-y-3">
        <h2 className="font-semibold text-foreground mb-4">Timeline</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Last Contact</p>
              <p className="text-foreground font-medium">{lead.lastContact}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Next Follow-up</p>
              {isEditing ? (
                <input
                  type="text"
                  value={editedLead.nextFollowUp}
                  onChange={(e) => setEditedLead({ ...editedLead, nextFollowUp: e.target.value })}
                  className="px-2 py-1 border border-input rounded-lg bg-background text-foreground"
                />
              ) : (
                <p className="text-foreground font-medium">{lead.nextFollowUp}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">Notes</h2>
        </div>
        {isEditing ? (
          <textarea
            value={editedLead.notes}
            onChange={(e) => setEditedLead({ ...editedLead, notes: e.target.value })}
            className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            rows={4}
          />
        ) : (
          <p className="text-muted-foreground">{lead.notes}</p>
        )}
      </div>
    </div>
  )
}
