'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Gift, CheckCircle, XCircle, Mail, Clock, Award, Download, FileText, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'

interface OfferLetterDetails {
  assessmentScore: number | null
  keyStrengths: string[]
  offerSummary: string
  generatedAt: string
}

interface Candidate {
  id: string
  name: string
  email: string
  role: string
  stage: string
  atsScore: number | null
  assessmentData: { totalScore: number | null; passStatus: string } | null
  offerStatus: string
  emailLoading?: boolean
  offerLetterUrl: string | null
  offerLetterContent: string | null
  offerLetterLoading: boolean
  offerLetterDetails: OfferLetterDetails | null
  autoChainStep: string | null
}

interface OfferSectionProps {
  candidates: Candidate[]
  onMarkHired: (id: string) => void
  onMarkDeclined: (id: string) => void
  activeAgentId: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-100">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-white">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part)
}

export default function OfferSection({ candidates, onMarkHired, onMarkDeclined, activeAgentId }: OfferSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const offerCandidates = candidates.filter(c =>
    (c.stage === 'offer_sent' || c.stage === 'hired' || c.offerStatus === 'sent' || c.offerStatus === 'accepted' || c.offerStatus === 'declined') ||
    (c.stage === 'assessed' && c.assessmentData?.passStatus?.toLowerCase().includes('pass') && c.offerLetterLoading)
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Gift className="w-5 h-5 text-purple-400" />
        <h2 className="text-lg font-semibold text-white">Offer Management</h2>
        <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{offerCandidates.length} candidates</Badge>
        {(activeAgentId === '69ec8570cd1275151d9b71b7' || activeAgentId === '69ec779ec0e9cbb13825fc3c') && (
          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 animate-pulse text-xs ml-auto">
            <Loader2 className="w-3 h-3 animate-spin mr-1" />Processing
          </Badge>
        )}
      </div>

      {offerCandidates.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-700/50">
          <CardContent className="py-12 text-center">
            <Gift className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No offers yet. Candidates who pass assessment (70%+) will automatically receive offer letters.</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-3">
            {offerCandidates.map((c) => {
              const isExpanded = expandedId === c.id
              const statusConfig: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
                none: { label: 'Generating', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: Loader2 },
                sent: { label: 'Offer Sent', cls: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: Mail },
                accepted: { label: 'Accepted', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: Award },
                declined: { label: 'Declined', cls: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle },
              }
              const status = statusConfig[c.offerStatus] ?? statusConfig.none
              const StatusIcon = status.icon

              return (
                <Card key={c.id} className="bg-slate-900/60 border-slate-700/50 overflow-hidden">
                  <div className="px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-slate-800/40 transition-colors" onClick={() => setExpandedId(isExpanded ? null : c.id)}>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{c.name}</h3>
                      <p className="text-xs text-slate-400">{c.role} &middot; {c.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${status.cls} text-xs`}>
                        {c.offerLetterLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <StatusIcon className="w-3 h-3 mr-1" />}
                        {c.offerLetterLoading ? 'Generating...' : status.label}
                      </Badge>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  <CardContent className={`px-4 pb-4 pt-0 ${isExpanded ? '' : 'hidden'}`}>
                    <div className="border-t border-slate-700/50 pt-3 space-y-4">
                      {/* Score cards */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/40">
                          <p className="text-[10px] text-slate-500 mb-0.5">ATS Score</p>
                          <p className={`text-lg font-bold ${(c.atsScore ?? 0) >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{c.atsScore ?? 'N/A'}%</p>
                        </div>
                        <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/40">
                          <p className="text-[10px] text-slate-500 mb-0.5">Assessment Score</p>
                          <p className={`text-lg font-bold ${(c.assessmentData?.totalScore ?? 0) >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>{c.assessmentData?.totalScore ?? 'N/A'}%</p>
                        </div>
                      </div>

                      {/* Offer letter details */}
                      {c.offerLetterDetails && (
                        <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/40 space-y-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            <h4 className="text-xs font-semibold text-slate-200">Offer Details</h4>
                          </div>
                          {c.offerLetterDetails.offerSummary && (
                            <p className="text-xs text-slate-400">{c.offerLetterDetails.offerSummary}</p>
                          )}
                          {Array.isArray(c.offerLetterDetails?.keyStrengths) && c.offerLetterDetails.keyStrengths.length > 0 && (
                            <div>
                              <p className="text-[10px] text-slate-500 mb-1">Key Strengths</p>
                              <div className="flex flex-wrap gap-1">
                                {c.offerLetterDetails.keyStrengths.map((s, i) => (
                                  <Badge key={i} className="bg-purple-500/10 text-purple-400 text-[10px]">{s}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {c.offerLetterDetails.generatedAt && (
                            <p className="text-[10px] text-slate-500">Generated: {new Date(c.offerLetterDetails.generatedAt).toLocaleString()}</p>
                          )}
                        </div>
                      )}

                      {/* Offer letter content */}
                      {c.offerLetterContent && (
                        <div className="bg-slate-800/60 rounded-lg p-4 border border-slate-700/40 space-y-2">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-blue-400" />
                              <h4 className="text-xs font-semibold text-slate-200">Offer Letter Content</h4>
                            </div>
                            {c.offerLetterUrl && (
                              <a href={c.offerLetterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md transition-colors">
                                <Download className="w-3 h-3" />
                                Download PDF
                              </a>
                            )}
                          </div>
                          <div className="max-h-64 overflow-y-auto bg-slate-900/60 rounded p-3 border border-slate-700/30">
                            {renderMarkdown(c.offerLetterContent)}
                          </div>
                        </div>
                      )}

                      {/* Loading state for offer generation */}
                      {c.offerLetterLoading && (
                        <div className="bg-slate-800/60 rounded-lg p-4 border border-blue-500/20 flex items-center gap-3">
                          <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                          <div>
                            <p className="text-sm text-blue-400 font-medium">Generating offer letter...</p>
                            <p className="text-xs text-slate-500">Creating PDF document for {c.name}</p>
                          </div>
                        </div>
                      )}

                      {/* PDF download standalone (if no content but URL exists) */}
                      {c.offerLetterUrl && !c.offerLetterContent && (
                        <a href={c.offerLetterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 rounded-lg p-3 transition-colors">
                          <Download className="w-5 h-5 text-blue-400" />
                          <div>
                            <p className="text-sm text-blue-400 font-medium">Download Offer Letter PDF</p>
                            <p className="text-[10px] text-slate-500">Click to download the generated document</p>
                          </div>
                        </a>
                      )}

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        {c.offerStatus === 'sent' && (
                          <>
                            <Button size="sm" onClick={() => onMarkHired(c.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex-1">
                              <Award className="w-3 h-3 mr-1" />Mark Accepted
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => onMarkDeclined(c.id)} className="border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs">
                              <XCircle className="w-3 h-3 mr-1" />Declined
                            </Button>
                          </>
                        )}
                        {c.offerStatus === 'accepted' && (
                          <div className="flex items-center gap-2 text-emerald-400 text-sm">
                            <Award className="w-4 h-4" />
                            <span className="font-semibold">Candidate Hired Successfully</span>
                          </div>
                        )}
                        {c.offerStatus === 'declined' && (
                          <div className="flex items-center gap-2 text-red-400 text-sm">
                            <XCircle className="w-4 h-4" />
                            <span className="font-semibold">Offer Declined by Candidate</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
