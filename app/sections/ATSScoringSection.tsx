'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Loader2, Check, X, ArrowRight, Mail, TrendingUp, TrendingDown, AlertCircle, Copy, Sparkles } from 'lucide-react'
import { copyToClipboard } from '@/lib/clipboard'
import { useState } from 'react'

interface ScoreBreakdown {
  technical_skills?: number
  experience?: number
  education?: number
  projects_certs?: number
}

interface ATSData {
  ats_score?: number
  recommendation?: string
  matched_skills?: string[]
  missing_skills?: string[]
  experience_match?: string
  education_match?: string
  score_breakdown?: ScoreBreakdown
  reasoning?: string
  strengths?: string[]
  weaknesses?: string[]
}

interface RejectionData {
  subject?: string
  email_body?: string
  improvement_suggestions?: string[]
  recommended_resources?: string[]
}

interface ATSScoringProps {
  atsData: ATSData | null
  rejectionData: RejectionData | null
  onGenerateRejection: () => void
  onGenerateAssessment: () => void
  onStartNew: () => void
  loading: boolean
  loadingAction: string
  error: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1 text-white">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1 text-white">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1 text-white">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{line}</p>
      })}
    </div>
  )
}

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-rose-400'
  const bgColor = score >= 80 ? 'border-emerald-500/30' : score >= 60 ? 'border-amber-500/30' : 'border-rose-500/30'
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-700" />
        <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className={color} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${color}`}>{score}</span>
        <span className="text-xs text-slate-400">/ 100</span>
      </div>
    </div>
  )
}

export default function ATSScoringSection({
  atsData, rejectionData, onGenerateRejection, onGenerateAssessment, onStartNew, loading, loadingAction, error
}: ATSScoringProps) {
  const [copied, setCopied] = useState(false)
  if (!atsData) return null

  const score = typeof atsData?.ats_score === 'number' ? atsData.ats_score : 0
  const isPass = atsData?.recommendation?.toLowerCase()?.includes('pass') || atsData?.recommendation?.toLowerCase()?.includes('accept') || score >= 70
  const matchedSkills = Array.isArray(atsData?.matched_skills) ? atsData.matched_skills : []
  const missingSkills = Array.isArray(atsData?.missing_skills) ? atsData.missing_skills : []
  const strengths = Array.isArray(atsData?.strengths) ? atsData.strengths : []
  const weaknesses = Array.isArray(atsData?.weaknesses) ? atsData.weaknesses : []
  const breakdown = atsData?.score_breakdown

  const handleCopyEmail = async () => {
    const emailText = `Subject: ${rejectionData?.subject ?? ''}\n\n${rejectionData?.email_body ?? ''}`
    const ok = await copyToClipboard(emailText)
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000) }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Score + Recommendation */}
      <Card className="bg-slate-800/60 border-slate-700">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <ScoreCircle score={score} />
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <Badge className={isPass ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}>
                  {isPass ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                  {atsData?.recommendation ?? (isPass ? 'PASS' : 'REJECT')}
                </Badge>
              </div>
              {atsData?.reasoning && (
                <div className="text-sm text-slate-300">{renderMarkdown(atsData.reasoning)}</div>
              )}
              {atsData?.experience_match && <p className="text-xs text-slate-400">Experience: {atsData.experience_match}</p>}
              {atsData?.education_match && <p className="text-xs text-slate-400">Education: {atsData.education_match}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      {breakdown && (
        <Card className="bg-slate-800/60 border-slate-700">
          <CardHeader className="pb-2"><CardTitle className="text-base text-white">Score Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Technical Skills', value: breakdown?.technical_skills },
              { label: 'Experience', value: breakdown?.experience },
              { label: 'Education', value: breakdown?.education },
              { label: 'Projects & Certs', value: breakdown?.projects_certs },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="text-white font-medium">{typeof item.value === 'number' ? item.value : 0}</span>
                </div>
                <Progress value={typeof item.value === 'number' ? item.value : 0} className="h-2 bg-slate-700" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Skills match */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matchedSkills.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" /> Matched Skills
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.map((s, i) => (
                  <Badge key={i} className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-xs">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        {missingSkills.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-rose-400" /> Missing Skills
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {missingSkills.map((s, i) => (
                  <Badge key={i} className="bg-rose-500/15 text-rose-300 border-rose-500/30 text-xs">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strengths.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2"><CardTitle className="text-sm text-emerald-400">Strengths</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1">{strengths.map((s, i) => <li key={i} className="text-sm text-slate-300 flex items-start gap-2"><Check className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />{s}</li>)}</ul>
            </CardContent>
          </Card>
        )}
        {weaknesses.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2"><CardTitle className="text-sm text-rose-400">Weaknesses</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1">{weaknesses.map((w, i) => <li key={i} className="text-sm text-slate-300 flex items-start gap-2"><AlertCircle className="h-3.5 w-3.5 text-rose-400 mt-0.5 shrink-0" />{w}</li>)}</ul>
            </CardContent>
          </Card>
        )}
      </div>

      {error && <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">{error}</div>}

      {/* Action buttons */}
      {!rejectionData && (
        <div className="flex gap-3">
          {!isPass && (
            <Button onClick={onGenerateRejection} disabled={loading} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white h-11">
              {loading && loadingAction === 'rejection' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Rejection Email...</> : <><Mail className="mr-2 h-4 w-4" /> Generate Rejection Email</>}
            </Button>
          )}
          {isPass && (
            <Button onClick={onGenerateAssessment} disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white h-11">
              {loading && loadingAction === 'assessment' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Assessment...</> : <><ArrowRight className="mr-2 h-4 w-4" /> Generate Assessment</>}
            </Button>
          )}
        </div>
      )}

      {/* Rejection Email Display */}
      {rejectionData && (
        <Card className="bg-slate-800/60 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Mail className="h-4 w-4 text-rose-400" /> Rejection Email Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-slate-900/60 rounded-lg p-4 border border-slate-600">
              <p className="text-xs text-slate-500 mb-1">Subject:</p>
              <p className="text-sm font-medium text-white mb-3">{rejectionData?.subject ?? 'No subject'}</p>
              <Separator className="bg-slate-700 my-3" />
              <div className="text-sm text-slate-300">{renderMarkdown(rejectionData?.email_body ?? '')}</div>
            </div>

            {Array.isArray(rejectionData?.improvement_suggestions) && rejectionData.improvement_suggestions.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-300 mb-2">Improvement Suggestions</p>
                <ul className="space-y-1">
                  {rejectionData.improvement_suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                      <ArrowRight className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(rejectionData?.recommended_resources) && rejectionData.recommended_resources.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-300 mb-2">Recommended Resources</p>
                <ul className="space-y-1">
                  {rejectionData.recommended_resources.map((r, i) => (
                    <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-blue-400 mt-0.5 shrink-0" />{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={handleCopyEmail} variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                {copied ? <><Check className="mr-2 h-4 w-4" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy Email</>}
              </Button>
              <Button onClick={onStartNew} className="bg-blue-600 hover:bg-blue-700 text-white">
                Start New Candidate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
