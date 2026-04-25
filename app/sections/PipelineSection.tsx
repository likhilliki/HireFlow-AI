'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GitBranch, UserPlus, Search, ClipboardCheck, Gift, CheckCircle, XCircle } from 'lucide-react'

interface PipelineCandidate {
  id: string
  name: string
  role: string
  stage: string
  atsScore: number | null
  offerStatus: string
}

interface PipelineSectionProps {
  candidates: PipelineCandidate[]
  onSelectCandidate: (id: string) => void
}

const COLUMNS = [
  { key: 'new', label: 'New', icon: UserPlus, color: 'border-t-slate-400', bg: 'bg-slate-400', stages: ['new'] },
  { key: 'screening', label: 'Screening', icon: Search, color: 'border-t-blue-500', bg: 'bg-blue-500', stages: ['screening', 'screened'] },
  { key: 'assessment', label: 'Assessment', icon: ClipboardCheck, color: 'border-t-amber-500', bg: 'bg-amber-500', stages: ['assessment', 'assessed'] },
  { key: 'offer', label: 'Offer', icon: Gift, color: 'border-t-purple-500', bg: 'bg-purple-500', stages: ['offer_pending', 'offer_sent'] },
  { key: 'hired', label: 'Hired', icon: CheckCircle, color: 'border-t-emerald-500', bg: 'bg-emerald-500', stages: ['hired'] },
  { key: 'rejected', label: 'Rejected', icon: XCircle, color: 'border-t-red-500', bg: 'bg-red-500', stages: ['rejected'] },
]

export default function PipelineSection({ candidates, onSelectCandidate }: PipelineSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-blue-400" />
        <h2 className="text-lg font-semibold text-white">Pipeline View</h2>
        <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{candidates.length} candidates</Badge>
      </div>

      {candidates.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl py-16 text-center">
          <GitBranch className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-400">Pipeline is empty. Sync candidates to populate.</p>
        </div>
      ) : (
        <ScrollArea className="w-full">
          <div className="grid grid-cols-6 gap-3 min-w-[1000px] pb-2">
            {COLUMNS.map((col) => {
              const Icon = col.icon
              const colCandidates = candidates.filter(c => col.stages.includes(c.stage))
              return (
                <div key={col.key} className={`rounded-xl bg-slate-900/60 border border-slate-700/50 border-t-2 ${col.color}`}>
                  <div className="px-3 py-2.5 border-b border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs font-semibold text-slate-300">{col.label}</span>
                    </div>
                    <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-slate-800 text-slate-400">{colCandidates.length}</Badge>
                  </div>
                  <ScrollArea className="h-[400px]">
                    <div className="p-2 space-y-2">
                      {colCandidates.map((c) => (
                        <div key={c.id} onClick={() => onSelectCandidate(c.id)} className="p-3 rounded-lg bg-slate-800/60 border border-slate-700/40 cursor-pointer hover:border-slate-600 hover:bg-slate-800 transition-all group">
                          <p className="text-sm font-medium text-white truncate group-hover:text-blue-400 transition-colors">{c.name}</p>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">{c.role}</p>
                          {c.atsScore !== null && (
                            <div className="flex items-center gap-1.5 mt-2">
                              <div className={`w-2 h-2 rounded-full ${(c.atsScore ?? 0) >= 80 ? 'bg-emerald-400' : (c.atsScore ?? 0) >= 60 ? 'bg-amber-400' : 'bg-red-400'}`} />
                              <span className={`text-[10px] font-semibold ${(c.atsScore ?? 0) >= 80 ? 'text-emerald-400' : (c.atsScore ?? 0) >= 60 ? 'text-amber-400' : 'text-red-400'}`}>ATS: {c.atsScore}%</span>
                            </div>
                          )}
                        </div>
                      ))}
                      {colCandidates.length === 0 && (
                        <p className="text-[10px] text-slate-600 text-center py-6">No candidates</p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
