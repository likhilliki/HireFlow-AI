'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

import { Loader2, Search, Users, ShieldCheck, ShieldX, Mail, ChevronDown, ChevronUp, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

interface Candidate {
  id: string
  name: string
  email: string
  role: string
  resumeLink: string
  stage: string
  atsScore: number | null
  jdMatchPercentage: number | null
  matchedSkills: string[]
  missingSkills: string[]
  strengths: string[]
  improvementSuggestions: string[]
  recommendation: string
  detailedAnalysis: string
  experienceMatch: string
  educationMatch: string
  emailHistory: { type: string; sentAt: string; status: string; subject: string }[]
  screeningLoading?: boolean
  emailLoading?: boolean
}

interface CandidatePanelProps {
  candidates: Candidate[]
  onScreenCandidate: (id: string) => void
  onScreenAll: () => void
  onSendEmail: (id: string, type: 'rejection' | 'assessment_invite') => void
  screeningAll: boolean
  expandedCandidate: string | null
  onToggleExpand: (id: string) => void
}

function ScoreCircle({ score, size = 56 }: { score: number; size?: number }) {
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(score, 100) / 100) * circ
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#334155" strokeWidth="4" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
      <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central" className="fill-white text-xs font-bold transform rotate-90" style={{ transformOrigin: 'center' }}>{score}</text>
    </svg>
  )
}

function StageBadge({ stage }: { stage: string }) {
  const config: Record<string, { label: string; cls: string }> = {
    new: { label: 'New', cls: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
    screening: { label: 'Screening...', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse' },
    screened: { label: 'Screened', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    assessment: { label: 'Assessment', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    assessed: { label: 'Assessed', cls: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    offer_pending: { label: 'Offer Pending', cls: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    offer_sent: { label: 'Offer Sent', cls: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
    hired: { label: 'Hired', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    rejected: { label: 'Rejected', cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
  }
  const c = config[stage] ?? config.new
  return <Badge className={`text-xs ${c.cls}`}>{c.label}</Badge>
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-0.5 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5 text-slate-200">{line.slice(3)}</h3>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-3 list-disc text-xs text-slate-400">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs text-slate-400">{line}</p>
      })}
    </div>
  )
}

export default function CandidatePanel({ candidates, onScreenCandidate, onScreenAll, onSendEmail, screeningAll, expandedCandidate, onToggleExpand }: CandidatePanelProps) {
  const unscreened = candidates.filter(c => c.stage === 'new').length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">Candidate Management</h2>
          <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{candidates.length} total</Badge>
        </div>
        {unscreened > 0 && (
          <Button size="sm" onClick={onScreenAll} disabled={screeningAll} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
            {screeningAll ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Search className="w-3.5 h-3.5 mr-1" />}
            Screen All ({unscreened})
          </Button>
        )}
      </div>

      {candidates.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-700/50">
          <CardContent className="py-12 text-center">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No candidates yet. Use the form above to add candidates.</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-3">
            {candidates.map((c) => {
              const isExpanded = expandedCandidate === c.id
              const scoreColor = (c.atsScore ?? 0) >= 80 ? 'text-emerald-400' : (c.atsScore ?? 0) >= 60 ? 'text-amber-400' : 'text-red-400'

              return (
                <Card key={c.id} className="bg-slate-900/60 border-slate-700/50 overflow-hidden">
                  <div className="px-4 py-3 flex items-center gap-4 cursor-pointer hover:bg-slate-800/40 transition-colors" onClick={() => onToggleExpand(c.id)}>
                    {c.atsScore !== null ? (
                      <ScoreCircle score={c.atsScore} />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center">
                        <span className="text-[10px] text-slate-500">N/A</span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white truncate">{c.name}</h3>
                        <StageBadge stage={c.stage} />
                      </div>
                      <p className="text-xs text-slate-400 truncate">{c.role} &middot; {c.email}</p>
                      {c.jdMatchPercentage !== null && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] text-slate-500">JD Match</span>
                          <div className="flex-1 max-w-[200px] h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-500 ${(c.jdMatchPercentage ?? 0) >= 80 ? 'bg-emerald-500' : (c.jdMatchPercentage ?? 0) >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, c.jdMatchPercentage ?? 0)}%` }} />
                          </div>
                          <span className={`text-[10px] font-semibold ${scoreColor}`}>{c.jdMatchPercentage}%</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {c.stage === 'new' && (
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); onScreenCandidate(c.id) }} disabled={!!c.screeningLoading} className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 text-xs">
                          {c.screeningLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3 mr-1" />}
                          Screen
                        </Button>
                      )}
                      {c.stage === 'screened' && (c.atsScore ?? 0) < 70 && (
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); onSendEmail(c.id, 'rejection') }} disabled={!!c.emailLoading} className="border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs">
                          {c.emailLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3 mr-1" />}
                          Reject
                        </Button>
                      )}
                      {c.stage === 'screened' && (c.atsScore ?? 0) >= 70 && (
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); onSendEmail(c.id, 'assessment_invite') }} disabled={!!c.emailLoading} className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 text-xs">
                          {c.emailLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3 mr-1" />}
                          Invite
                        </Button>
                      )}
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {isExpanded && c.atsScore !== null && (
                    <div className="px-4 pb-4 border-t border-slate-700/50 pt-3 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Experience Match</p>
                          <p className="text-xs text-slate-300">{c.experienceMatch || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Education Match</p>
                          <p className="text-xs text-slate-300">{c.educationMatch || 'N/A'}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Matched Skills</p>
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(c.matchedSkills) && c.matchedSkills.map((s, i) => (
                            <Badge key={i} className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-[10px]"><ShieldCheck className="w-2.5 h-2.5 mr-0.5" />{s}</Badge>
                          ))}
                          {(!Array.isArray(c.matchedSkills) || c.matchedSkills.length === 0) && <span className="text-xs text-slate-500">None detected</span>}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Missing Skills</p>
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(c.missingSkills) && c.missingSkills.map((s, i) => (
                            <Badge key={i} className="bg-red-500/15 text-red-400 border-red-500/20 text-[10px]"><ShieldX className="w-2.5 h-2.5 mr-0.5" />{s}</Badge>
                          ))}
                          {(!Array.isArray(c.missingSkills) || c.missingSkills.length === 0) && <span className="text-xs text-slate-500">None</span>}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Strengths</p>
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(c.strengths) && c.strengths.map((s, i) => (
                            <Badge key={i} variant="outline" className="border-blue-500/20 text-blue-400 text-[10px]">{s}</Badge>
                          ))}
                        </div>
                      </div>
                      {c.recommendation && (
                        <div className="bg-slate-800/60 rounded-lg p-3">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Recommendation</p>
                          <div className="flex items-center gap-2">
                            {c.recommendation.toLowerCase().includes('pass') ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-red-400" />}
                            <span className="text-sm font-medium text-white">{c.recommendation}</span>
                          </div>
                        </div>
                      )}
                      {c.detailedAnalysis && (
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Detailed Analysis</p>
                          {renderMarkdown(c.detailedAnalysis)}
                        </div>
                      )}
                      {Array.isArray(c.improvementSuggestions) && c.improvementSuggestions.length > 0 && (
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Improvement Suggestions</p>
                          <ul className="space-y-1">
                            {c.improvementSuggestions.map((s, i) => (
                              <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                                <AlertTriangle className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(c.emailHistory) && c.emailHistory.length > 0 && (
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Email History</p>
                          <div className="space-y-1">
                            {c.emailHistory.map((e, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs">
                                <Mail className="w-3 h-3 text-slate-500" />
                                <span className="text-slate-300">{e.subject}</span>
                                <Badge className={`text-[10px] ${e.status === 'sent' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{e.status}</Badge>
                                <span className="text-[10px] text-slate-500 ml-auto">{e.sentAt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
