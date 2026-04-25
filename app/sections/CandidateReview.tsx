'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Loader2, ChevronDown, ChevronUp, User, Mail, Briefcase, Award,
  CheckCircle, XCircle, Download, Send, ThumbsUp, ThumbsDown,
  GraduationCap, Clock, Star, FileText, AlertCircle
} from 'lucide-react'

interface CandidateReviewProps {
  pipelineData: any
  onApproveOffer: (salary: string, joiningDate: string) => void
  onSendRejection: () => void
  offerLoading: boolean
  emailLoading: boolean
  offerResult: any
  emailResult: any
  offerFiles: any[]
  statusMessage: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function ScoreBadge({ score, label, size = 'lg' }: { score: number | null | undefined; label: string; size?: 'sm' | 'lg' }) {
  const s = score ?? 0
  const color = s >= 70 ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'
  const bg = s >= 70 ? 'bg-green-50' : 'bg-red-50'
  const dim = size === 'lg' ? 'h-24 w-24' : 'h-16 w-16'
  const textSize = size === 'lg' ? 'text-3xl' : 'text-xl'

  if (score === null || score === undefined) return null

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className={`${dim} rounded-full border-4 ${color} ${bg} flex items-center justify-center`}>
        <span className={`${textSize} font-bold`}>{s}</span>
      </div>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  )
}

function CollapsibleSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-accent/50 transition-colors text-sm font-medium text-foreground">
          {title}
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-3">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

export default function CandidateReview({
  pipelineData, onApproveOffer, onSendRejection,
  offerLoading, emailLoading, offerResult, emailResult,
  offerFiles, statusMessage
}: CandidateReviewProps) {
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [salary, setSalary] = useState('')
  const [joiningDate, setJoiningDate] = useState('')

  if (!pipelineData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">No Candidate Selected</p>
          <p className="text-xs text-muted-foreground mt-1">Process an application or select from the pipeline log.</p>
        </div>
      </div>
    )
  }

  const d = pipelineData
  const isHireRecommended = (d?.offer_decision?.recommendation ?? d?.decision?.status ?? '').toLowerCase().includes('hire')
  || (d?.offer_decision?.recommendation ?? '').toLowerCase().includes('approve')
  const matchedSkills = Array.isArray(d?.ats_result?.matched_skills) ? d.ats_result.matched_skills : []
  const missingSkills = Array.isArray(d?.ats_result?.missing_skills) ? d.ats_result.missing_skills : []
  const techSkills = Array.isArray(d?.resume_analysis?.skills?.technical) ? d.resume_analysis.skills.technical : []
  const softSkills = Array.isArray(d?.resume_analysis?.skills?.soft) ? d.resume_analysis.skills.soft : []
  const strengths = Array.isArray(d?.offer_decision?.strengths) ? d.offer_decision.strengths : (Array.isArray(d?.assessment_evaluation?.strengths) ? d.assessment_evaluation.strengths : [])
  const weaknesses = Array.isArray(d?.offer_decision?.weaknesses) ? d.offer_decision.weaknesses : (Array.isArray(d?.assessment_evaluation?.weaknesses) ? d.assessment_evaluation.weaknesses : [])
  const stagesCompleted = Array.isArray(d?.pipeline_stages_completed) ? d.pipeline_stages_completed : []

  const handleConfirmOffer = () => {
    if (salary && joiningDate) {
      onApproveOffer(salary, joiningDate)
      setShowOfferModal(false)
    }
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-8 pb-32 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground tracking-tight">Candidate Review</h2>
          <p className="text-sm text-muted-foreground mt-1">Detailed evaluation and hiring decision.</p>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - 3/5 */}
          <div className="lg:col-span-3 space-y-5">
            {/* Candidate Header */}
            <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <User className="h-7 w-7 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground">{d?.candidate_name ?? 'Unknown'}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {d?.candidate_email ?? ''}</span>
                      <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {d?.role_applied ?? ''}</span>
                    </div>
                    {d?.resume_analysis?.education && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <GraduationCap className="h-3 w-3" /> {d.resume_analysis.education}
                      </span>
                    )}
                    {d?.resume_analysis?.experience_years !== undefined && d?.resume_analysis?.experience_years !== null && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Clock className="h-3 w-3" /> {d.resume_analysis.experience_years} years experience
                      </span>
                    )}
                  </div>
                  <Badge className={isHireRecommended ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}>
                    {isHireRecommended ? 'Recommended' : 'Not Recommended'}
                  </Badge>
                </div>

                {stagesCompleted.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {stagesCompleted.map((stage, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px]">
                        <CheckCircle className="h-2.5 w-2.5 mr-1" />{stage}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Scores */}
            <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-around flex-wrap gap-4">
                  <ScoreBadge score={d?.ats_result?.score} label="ATS Score" />
                  <ScoreBadge score={d?.assessment_evaluation?.score} label="Assessment" />
                  <ScoreBadge score={d?.offer_decision?.combined_score} label="Combined" />
                </div>
                {d?.offer_decision?.suggested_salary_range && (
                  <div className="text-center mt-4">
                    <span className="text-xs text-muted-foreground">Suggested Range: </span>
                    <span className="text-sm font-semibold text-foreground">{d.offer_decision.suggested_salary_range}</span>
                  </div>
                )}
                {d?.assessment_evaluation?.pass_fail && (
                  <div className="text-center mt-2">
                    <Badge className={d.assessment_evaluation.pass_fail.toLowerCase().includes('pass') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      Assessment: {d.assessment_evaluation.pass_fail}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Skills Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {matchedSkills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1"><CheckCircle className="h-3 w-3 text-green-500" /> Matched Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {matchedSkills.map((s: string, i: number) => (
                        <Badge key={i} className="bg-green-100 text-green-800 border-green-200 text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {missingSkills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1"><XCircle className="h-3 w-3 text-red-500" /> Missing Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {missingSkills.map((s: string, i: number) => (
                        <Badge key={i} className="bg-red-100 text-red-800 border-red-200 text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {techSkills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Technical Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {techSkills.map((s: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {softSkills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Soft Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {softSkills.map((s: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Strengths & Weaknesses */}
            {(strengths.length > 0 || weaknesses.length > 0) && (
              <div className="grid grid-cols-2 gap-4">
                {strengths.length > 0 && (
                  <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                        <ThumbsUp className="h-3.5 w-3.5 text-green-500" /> Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1.5">
                        {strengths.map((s: string, i: number) => (
                          <li key={i} className="text-xs text-foreground flex items-start gap-2">
                            <Star className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
                {weaknesses.length > 0 && (
                  <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                        <ThumbsDown className="h-3.5 w-3.5 text-red-500" /> Weaknesses
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1.5">
                        {weaknesses.map((s: string, i: number) => (
                          <li key={i} className="text-xs text-foreground flex items-start gap-2">
                            <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Offer Letter Result */}
            {offerResult && (
              <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-green-600" /> Offer Letter Generated
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {offerResult?.company_name && <p className="text-xs text-muted-foreground">Company: {offerResult.company_name}</p>}
                  {offerResult?.salary && <p className="text-xs text-muted-foreground">Salary: {offerResult.salary}</p>}
                  {offerResult?.joining_date && <p className="text-xs text-muted-foreground">Joining Date: {offerResult.joining_date}</p>}
                  {offerResult?.benefits_summary && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Benefits</p>
                      {renderMarkdown(offerResult.benefits_summary)}
                    </div>
                  )}
                  {offerResult?.terms_summary && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Terms</p>
                      {renderMarkdown(offerResult.terms_summary)}
                    </div>
                  )}
                  {offerResult?.letter_content && (
                    <CollapsibleSection title="Full Letter Content">
                      {renderMarkdown(offerResult.letter_content)}
                    </CollapsibleSection>
                  )}
                  {offerFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {offerFiles.map((f: any, i: number) => (
                        <a key={i} href={f?.file_url} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="gap-1.5">
                            <Download className="h-3.5 w-3.5" /> Download Offer Letter
                          </Button>
                        </a>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Email Result */}
            {emailResult && (
              <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${emailResult?.email_sent ? 'bg-green-100' : 'bg-red-100'}`}>
                      {emailResult?.email_sent ? <CheckCircle className="h-5 w-5 text-green-600" /> : <XCircle className="h-5 w-5 text-red-600" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{emailResult?.email_sent ? 'Email Sent Successfully' : 'Email Failed'}</p>
                      <p className="text-xs text-muted-foreground">
                        {emailResult?.email_type ? `Type: ${emailResult.email_type}` : ''} {emailResult?.recipient_email ? `| To: ${emailResult.recipient_email}` : ''}
                      </p>
                      {emailResult?.subject && <p className="text-xs text-muted-foreground mt-0.5">Subject: {emailResult.subject}</p>}
                      {emailResult?.message && <p className="text-xs text-muted-foreground mt-0.5">{emailResult.message}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - 2/5 */}
          <div className="lg:col-span-2 space-y-4">
            {d?.resume_analysis?.summary && (
              <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
                <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Resume Summary</CardTitle></CardHeader>
                <CardContent>{renderMarkdown(d.resume_analysis.summary)}</CardContent>
              </Card>
            )}

            <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
              <CardContent className="pt-4 space-y-1">
                <CollapsibleSection title="ATS Reasoning" defaultOpen>
                  {d?.ats_result?.reasoning ? renderMarkdown(d.ats_result.reasoning) : <p className="text-xs text-muted-foreground">No data</p>}
                </CollapsibleSection>
                <Separator />
                <CollapsibleSection title="Decision Reasoning">
                  {d?.decision?.reasoning ? renderMarkdown(d.decision.reasoning) : <p className="text-xs text-muted-foreground">No data</p>}
                  {d?.decision?.status && <Badge variant="outline" className="mt-2 text-xs">{d.decision.status}</Badge>}
                </CollapsibleSection>
                <Separator />
                <CollapsibleSection title="Assessment Notes">
                  {d?.assessment_evaluation?.reasoning ? renderMarkdown(d.assessment_evaluation.reasoning) : <p className="text-xs text-muted-foreground">No assessment data</p>}
                </CollapsibleSection>
                <Separator />
                <CollapsibleSection title="Final Recommendation">
                  {d?.offer_decision?.reasoning ? renderMarkdown(d.offer_decision.reasoning) : <p className="text-xs text-muted-foreground">No data</p>}
                </CollapsibleSection>
              </CardContent>
            </Card>

            {d?.pipeline_status && (
              <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
                <CardContent className="pt-4">
                  <p className="text-xs font-medium text-muted-foreground">Pipeline Status</p>
                  <p className="text-sm font-semibold text-foreground mt-1">{d.pipeline_status}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 right-0 left-72 bg-background/80 backdrop-blur-lg border-t border-border p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-end gap-3">
          {isHireRecommended ? (
            <>
              <Button variant="outline" onClick={onSendRejection} disabled={emailLoading || offerLoading}>
                {emailLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ThumbsDown className="mr-2 h-4 w-4" />}
                Decline
              </Button>
              <Button onClick={() => setShowOfferModal(true)} disabled={offerLoading || emailLoading}>
                {offerLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ThumbsUp className="mr-2 h-4 w-4" />}
                Approve & Send Offer
              </Button>
            </>
          ) : (
            <Button onClick={onSendRejection} disabled={emailLoading}>
              {emailLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send Rejection Email
            </Button>
          )}
        </div>
      </div>

      {/* Offer Modal */}
      <Dialog open={showOfferModal} onOpenChange={setShowOfferModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Offer Letter</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="salary">Annual Salary</Label>
              <Input id="salary" placeholder="e.g. $120,000" value={salary} onChange={(e) => setSalary(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="joining">Joining Date</Label>
              <Input id="joining" type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
            </div>
            {d?.offer_decision?.suggested_salary_range && (
              <p className="text-xs text-muted-foreground">Suggested range: {d.offer_decision.suggested_salary_range}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOfferModal(false)}>Cancel</Button>
            <Button onClick={handleConfirmOffer} disabled={!salary || !joiningDate}>Generate Offer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ScrollArea>
  )
}
