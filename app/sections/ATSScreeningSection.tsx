'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Search, CheckCircle, XCircle, Loader2, ChevronDown } from 'lucide-react'

interface ATSResult {
  ats_score: number
  jd_match_percentage: number
  recommendation: string
  matched_skills: string[]
  missing_skills: string[]
  experience_analysis: string
  improvement_suggestions: string[]
  detailed_summary: string
}

interface Candidate {
  id: string; name: string; email: string; resume_url: string;
  applied_role: string; job_description: string; stage: string;
  loading: boolean; ats_result?: ATSResult;
}

interface ATSScreeningSectionProps {
  candidates: Candidate[]
  activeAgentId: string | null
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const pct = Math.min(100, Math.max(0, value))
  const color = pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-rose-500'
  const textColor = pct >= 80 ? 'text-emerald-400' : pct >= 60 ? 'text-amber-400' : 'text-rose-400'
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className={`font-bold ${textColor}`}>{value}%</span>
      </div>
      <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function ATSScreeningSection({ candidates, activeAgentId }: ATSScreeningSectionProps) {
  const relevantCandidates = candidates.filter(c =>
    ['new', 'ats_screening', 'ats_passed', 'ats_failed'].includes(c.stage) || c.ats_result
  )

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-violet-400" />
          <CardTitle className="text-white">Resume Screening Results</CardTitle>
          {activeAgentId === '69ec58e2760c686665879a0b' && (
            <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30 animate-pulse ml-2">
              <Loader2 className="h-3 w-3 animate-spin mr-1" /> Analyzing
            </Badge>
          )}
          <Badge className="bg-slate-700 text-slate-300 ml-auto">{relevantCandidates.length} candidates</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {relevantCandidates.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <Search className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Waiting for candidates to be fetched and processed automatically...</p>
          </div>
        )}

        <ScrollArea className={relevantCandidates.length > 3 ? 'h-[500px]' : ''}>
          <div className="space-y-3">
            {relevantCandidates.map((c) => (
              <Card key={c.id} className="bg-slate-900 border-slate-700">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-semibold">{c.name}</h3>
                      <p className="text-xs text-slate-400">{c.applied_role} | {c.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {c.loading && (
                        <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse">
                          <Loader2 className="h-3 w-3 animate-spin mr-1" /> Processing
                        </Badge>
                      )}
                      {c.ats_result && (
                        <Badge className={c.ats_result.recommendation?.toLowerCase().includes('pass')
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }>
                          {c.ats_result.recommendation?.toLowerCase().includes('pass')
                            ? <CheckCircle className="h-3 w-3 mr-1" />
                            : <XCircle className="h-3 w-3 mr-1" />
                          }
                          {c.ats_result.recommendation ?? 'N/A'}
                        </Badge>
                      )}
                      {!c.ats_result && !c.loading && c.stage === 'new' && (
                        <Badge className="bg-slate-600/20 text-slate-400 border-slate-600/30">Queued</Badge>
                      )}
                    </div>
                  </div>

                  {c.ats_result && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <ScoreBar label="ATS Score" value={c.ats_result.ats_score ?? 0} />
                        <ScoreBar label="JD Match" value={c.ats_result.jd_match_percentage ?? 0} />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Matched Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(c.ats_result.matched_skills) && c.ats_result.matched_skills.map((s, i) => (
                              <Badge key={i} className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-xs">{s}</Badge>
                            ))}
                            {(!Array.isArray(c.ats_result.matched_skills) || c.ats_result.matched_skills.length === 0) && (
                              <span className="text-xs text-slate-500">None</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Missing Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(c.ats_result.missing_skills) && c.ats_result.missing_skills.map((s, i) => (
                              <Badge key={i} className="bg-rose-500/15 text-rose-400 border-rose-500/20 text-xs">{s}</Badge>
                            ))}
                            {(!Array.isArray(c.ats_result.missing_skills) || c.ats_result.missing_skills.length === 0) && (
                              <span className="text-xs text-slate-500">None</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <Collapsible>
                        <CollapsibleTrigger className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-300">
                          <ChevronDown className="h-3 w-3" /> View Details
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-2 space-y-2">
                          {c.ats_result.experience_analysis && (
                            <div>
                              <p className="text-xs font-semibold text-slate-400 mb-1">Experience Analysis</p>
                              <p className="text-sm text-slate-300">{c.ats_result.experience_analysis}</p>
                            </div>
                          )}
                          {c.ats_result.detailed_summary && (
                            <div>
                              <p className="text-xs font-semibold text-slate-400 mb-1">Summary</p>
                              <p className="text-sm text-slate-300">{c.ats_result.detailed_summary}</p>
                            </div>
                          )}
                          {Array.isArray(c.ats_result.improvement_suggestions) && c.ats_result.improvement_suggestions.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold text-slate-400 mb-1">Suggestions</p>
                              <ul className="list-disc ml-4 space-y-1">
                                {c.ats_result.improvement_suggestions.map((s, i) => (
                                  <li key={i} className="text-xs text-slate-300">{s}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </CollapsibleContent>
                      </Collapsible>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
