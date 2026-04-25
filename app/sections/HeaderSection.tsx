'use client'

import React from 'react'
import { Users, CheckCircle, ClipboardList, Mail, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface HeaderCandidate {
  stage: string
  atsScore: number | null
  offerStatus: string
}

interface HeaderProps {
  candidates: HeaderCandidate[]
  sampleMode: boolean
  onSampleModeChange: (v: boolean) => void
  activeAgentId: string | null
}

export default function HeaderSection({ candidates, sampleMode, onSampleModeChange, activeAgentId }: HeaderProps) {
  const total = candidates.length
  const screened = candidates.filter(c => c.atsScore !== null).length
  const assessmentsPending = candidates.filter(c => c.stage === 'screened' || c.stage === 'assessment').length
  const offersSent = candidates.filter(c => c.offerStatus === 'sent' || c.offerStatus === 'accepted').length

  const stats = [
    { label: 'Total Candidates', value: total, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Screened', value: screened, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Assessments', value: assessmentsPending, icon: ClipboardList, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Offers Sent', value: offersSent, icon: Mail, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ]

  return (
    <div className="border-b border-slate-700/50 bg-slate-900/40 px-6 py-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-white">Recruitment Pipeline Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">AI-powered candidate screening, assessment, and hiring automation</p>
        </div>
        <div className="flex items-center gap-4">
          {activeAgentId && (
            <Badge variant="outline" className="border-blue-500/50 text-blue-400 bg-blue-500/10 animate-pulse text-xs">
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              Agent Processing
            </Badge>
          )}
          <div className="flex items-center gap-2">
            <Switch id="sample-mode" checked={sampleMode} onCheckedChange={onSampleModeChange} />
            <Label htmlFor="sample-mode" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-slate-800/60 rounded-lg px-4 py-3 border border-slate-700/40">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-md ${s.bg}`}>
                  <Icon className={`w-3.5 h-3.5 ${s.color}`} />
                </div>
                <span className="text-xs text-slate-400">{s.label}</span>
              </div>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
