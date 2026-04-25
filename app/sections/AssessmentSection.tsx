'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, ClipboardCheck, FileText, Send, CheckCircle, XCircle, ChevronDown, ChevronUp, FileOutput, Mail, ArrowRight } from 'lucide-react'

interface AssessmentQuestion {
  questionNumber: number
  question: string
  type: string
  difficulty: string
  options: string[]
  correctAnswer: string
  candidateAnswer: string
  score: number
  feedback: string
}

interface AssessmentData {
  questions: AssessmentQuestion[]
  totalScore: number | null
  passStatus: string
  overallFeedback: string
  strengths: string[]
  areasForImprovement: string[]
  candidateAnswers: Record<number, string>
}

interface Candidate {
  id: string
  name: string
  email: string
  role: string
  stage: string
  atsScore: number | null
  assessmentData: AssessmentData | null
  assessmentLoading?: boolean
  evaluationLoading?: boolean
  autoChainStep: string | null
  offerLetterLoading: boolean
  emailLoading?: boolean
}

interface AssessmentSectionProps {
  candidates: Candidate[]
  onGenerateAssessment: (id: string) => void
  onSubmitAssessment: (id: string) => void
  onUpdateAnswer: (candidateId: string, questionNum: number, answer: string) => void
  activeAgentId: string | null
}

function DiffBadge({ d }: { d: string }) {
  const dl = (d ?? '').toLowerCase()
  if (dl.includes('hard')) return <Badge className="bg-red-500/15 text-red-400 border-red-500/20 text-[10px]">{d}</Badge>
  if (dl.includes('medium')) return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/20 text-[10px]">{d}</Badge>
  return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-[10px]">{d}</Badge>
}

function AutoChainProgress({ step }: { step: string | null }) {
  if (!step) return null

  const steps = [
    { key: 'evaluating', label: 'Evaluating Assessment', icon: ClipboardCheck },
    { key: 'generating_offer', label: 'Generating Offer Letter', icon: FileOutput },
    { key: 'sending_offer_email', label: 'Sending Offer Email', icon: Mail },
    { key: 'sending_rejection', label: 'Sending Rejection Email', icon: Mail },
  ]

  const currentIdx = steps.findIndex(s => s.key === step)

  return (
    <div className="bg-slate-800/80 rounded-lg p-3 border border-blue-500/30 space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
        <span className="text-xs font-semibold text-blue-400">Auto-Processing Pipeline</span>
      </div>
      <div className="flex items-center gap-1 flex-wrap">
        {steps.filter(s => {
          if (step === 'sending_rejection') return s.key === 'evaluating' || s.key === 'sending_rejection'
          return s.key !== 'sending_rejection'
        }).map((s, i, arr) => {
          const StepIcon = s.icon
          const isActive = s.key === step
          const isDone = currentIdx > steps.findIndex(x => x.key === s.key)
          return (
            <React.Fragment key={s.key}>
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] ${isActive ? 'bg-blue-500/20 text-blue-400 animate-pulse' : isDone ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                {isDone ? <CheckCircle className="w-3 h-3" /> : <StepIcon className="w-3 h-3" />}
                {s.label}
              </div>
              {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-600" />}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default function AssessmentSection({ candidates, onGenerateAssessment, onSubmitAssessment, onUpdateAnswer, activeAgentId }: AssessmentSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const eligibleCandidates = candidates.filter(c =>
    ['screened', 'assessment', 'assessed', 'offer_sent', 'rejected'].includes(c.stage) && (c.atsScore ?? 0) >= 70
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="w-5 h-5 text-amber-400" />
        <h2 className="text-lg font-semibold text-white">Technical Assessments</h2>
        <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{eligibleCandidates.length} eligible</Badge>
        {(activeAgentId === '69ec7788c0e9cbb13825fc33' || activeAgentId === '69ec8570cd1275151d9b71b7') && (
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse text-xs ml-auto">
            <Loader2 className="w-3 h-3 animate-spin mr-1" />Processing
          </Badge>
        )}
      </div>

      {eligibleCandidates.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-700/50">
          <CardContent className="py-12 text-center">
            <ClipboardCheck className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No candidates ready for assessment. Candidates need ATS score of 70% or higher.</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-3">
            {eligibleCandidates.map((c) => {
              const isExpanded = expandedId === c.id
              const hasQuestions = c.assessmentData && Array.isArray(c.assessmentData?.questions) && c.assessmentData.questions.length > 0
              const hasResults = c.assessmentData?.totalScore !== null && c.assessmentData?.totalScore !== undefined
              const answers = c.assessmentData?.candidateAnswers ?? {}
              const isChaining = !!c.autoChainStep

              return (
                <Card key={c.id} className="bg-slate-900/60 border-slate-700/50 overflow-hidden">
                  <div className="px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-slate-800/40 transition-colors" onClick={() => setExpandedId(isExpanded ? null : c.id)}>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{c.name}</h3>
                        <Badge className={`text-[10px] ${c.stage === 'offer_sent' ? 'bg-purple-500/20 text-purple-400' : c.stage === 'rejected' ? 'bg-red-500/20 text-red-400' : c.stage === 'assessed' ? (c.assessmentData?.passStatus?.toLowerCase().includes('pass') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400') : c.stage === 'assessment' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {c.stage === 'offer_sent' ? 'Offer Sent' : c.stage === 'rejected' ? 'Rejected' : c.stage === 'assessed' ? (c.assessmentData?.passStatus ?? 'Evaluated') : c.stage === 'assessment' ? 'In Progress' : 'Ready'}
                        </Badge>
                        {isChaining && (
                          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse text-[10px]">
                            <Loader2 className="w-2.5 h-2.5 animate-spin mr-0.5" />Auto-Processing
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{c.role} &middot; ATS: {c.atsScore}%</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!hasQuestions && c.stage === 'screened' && (
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); onGenerateAssessment(c.id) }} disabled={!!c.assessmentLoading} className="bg-amber-600 hover:bg-amber-700 text-white text-xs">
                          {c.assessmentLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <FileText className="w-3 h-3 mr-1" />}
                          Generate
                        </Button>
                      )}
                      {hasResults && (
                        <span className={`text-lg font-bold ${(c.assessmentData?.totalScore ?? 0) >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>{c.assessmentData?.totalScore ?? 0}%</span>
                      )}
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-slate-700/50 pt-3 space-y-3">
                      {isChaining && <AutoChainProgress step={c.autoChainStep} />}

                      {hasQuestions && Array.isArray(c.assessmentData?.questions) && c.assessmentData.questions.map((q, qi) => (
                        <div key={qi} className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/40 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] text-slate-500 font-mono">Q{q?.questionNumber ?? qi + 1}</span>
                                <DiffBadge d={q?.difficulty ?? 'Medium'} />
                                <Badge variant="outline" className="text-[10px] border-slate-600 text-slate-500">{q?.type ?? 'text'}</Badge>
                              </div>
                              <p className="text-sm text-slate-200">{q?.question ?? ''}</p>
                            </div>
                            {hasResults && (
                              <div className={`text-xs font-bold px-2 py-1 rounded ${(q?.score ?? 0) > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                {q?.score ?? 0}pts
                              </div>
                            )}
                          </div>

                          {Array.isArray(q?.options) && q.options.length > 0 && !hasResults && (
                            <div className="space-y-1 ml-2">
                              {q.options.map((opt, oi) => (
                                <label key={oi} className="flex items-center gap-2 cursor-pointer group">
                                  <input type="radio" name={`q-${c.id}-${qi}`} value={opt} checked={answers[q?.questionNumber ?? qi] === opt} onChange={() => onUpdateAnswer(c.id, q?.questionNumber ?? qi, opt)} className="accent-blue-500" />
                                  <span className="text-xs text-slate-400 group-hover:text-slate-200">{opt}</span>
                                </label>
                              ))}
                            </div>
                          )}

                          {(!Array.isArray(q?.options) || q.options.length === 0) && !hasResults && (
                            <Textarea value={answers[q?.questionNumber ?? qi] ?? ''} onChange={(e) => onUpdateAnswer(c.id, q?.questionNumber ?? qi, e.target.value)} placeholder="Type your answer..." className="bg-slate-900 border-slate-700 text-slate-200 text-xs min-h-[60px]" />
                          )}

                          {hasResults && q?.feedback && (
                            <div className="bg-slate-900/60 rounded p-2 mt-1">
                              <p className="text-[10px] text-slate-500 mb-0.5">Feedback</p>
                              <p className="text-xs text-slate-400">{q.feedback}</p>
                              {q?.correctAnswer && <p className="text-[10px] text-emerald-400 mt-1">Correct: {q.correctAnswer}</p>}
                            </div>
                          )}
                        </div>
                      ))}

                      {hasQuestions && !hasResults && !isChaining && (
                        <Button onClick={() => onSubmitAssessment(c.id)} disabled={!!c.evaluationLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs">
                          {c.evaluationLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Send className="w-3 h-3 mr-1" />}
                          Submit & Evaluate Assessment
                        </Button>
                      )}

                      {hasResults && !isChaining && (
                        <div className="bg-slate-800/80 rounded-lg p-4 space-y-3 border border-slate-700/50">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-white">Results</h4>
                            <Badge className={`${c.assessmentData?.passStatus?.toLowerCase().includes('pass') ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                              {c.assessmentData?.passStatus?.toLowerCase().includes('pass') ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                              {c.assessmentData?.passStatus ?? 'Unknown'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-3xl font-bold ${(c.assessmentData?.totalScore ?? 0) >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>{c.assessmentData?.totalScore ?? 0}%</span>
                            <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${(c.assessmentData?.totalScore ?? 0) >= 70 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, c.assessmentData?.totalScore ?? 0)}%` }} />
                            </div>
                          </div>
                          {c.assessmentData?.overallFeedback && <p className="text-xs text-slate-400">{c.assessmentData.overallFeedback}</p>}

                          {/* Show auto-chain outcome */}
                          {c.stage === 'offer_sent' && (
                            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                              <span className="text-xs text-emerald-400 font-medium">Offer letter generated and sent automatically</span>
                            </div>
                          )}
                          {c.stage === 'rejected' && c.assessmentData?.passStatus && !c.assessmentData.passStatus.toLowerCase().includes('pass') && (
                            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                              <XCircle className="w-4 h-4 text-red-400" />
                              <span className="text-xs text-red-400 font-medium">Rejection email sent automatically</span>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[10px] text-slate-500 mb-1">Strengths</p>
                              <div className="flex flex-wrap gap-1">
                                {Array.isArray(c.assessmentData?.strengths) && c.assessmentData.strengths.map((s, i) => (
                                  <Badge key={i} className="bg-emerald-500/10 text-emerald-400 text-[10px]">{s}</Badge>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-500 mb-1">Areas for Improvement</p>
                              <div className="flex flex-wrap gap-1">
                                {Array.isArray(c.assessmentData?.areasForImprovement) && c.assessmentData.areasForImprovement.map((s, i) => (
                                  <Badge key={i} className="bg-amber-500/10 text-amber-400 text-[10px]">{s}</Badge>
                                ))}
                              </div>
                            </div>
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
