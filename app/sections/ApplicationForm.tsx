'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Send, FileText, CheckCircle, Circle, ArrowRight } from 'lucide-react'

interface ApplicationFormProps {
  onSubmit: (data: { name: string; email: string; resume: string; role: string }) => void
  loading: boolean
  currentStage: number
  error: string | null
}

const ROLES = [
  'Software Engineer',
  'Product Manager',
  'Data Scientist',
  'UX Designer',
  'DevOps Engineer',
  'Marketing Manager',
]

const PIPELINE_STAGES = [
  'Parsing Resume',
  'ATS Scoring',
  'Decision Logic',
  'Assessment',
  'Evaluation',
  'Recommendation',
]

export default function ApplicationForm({ onSubmit, loading, currentStage, error }: ApplicationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    resume: '',
    role: '',
  })
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errors: Record<string, string> = {}
    if (!formData.name.trim()) errors.name = 'Name is required'
    if (!formData.email.trim()) errors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email'
    if (!formData.resume.trim()) errors.resume = 'Resume text is required'
    if (!formData.role) errors.role = 'Please select a role'
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = () => {
    if (validate()) {
      onSubmit(formData)
    }
  }

  return (
    <ScrollArea className="h-full">
      <div className="max-w-2xl mx-auto p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground tracking-tight">Submit Application</h2>
          <p className="text-sm text-muted-foreground mt-1">Enter candidate information to run through the hiring pipeline.</p>
        </div>

        {loading && (
          <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Processing Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1">
                {PIPELINE_STAGES.map((stage, i) => {
                  const isComplete = i < currentStage
                  const isCurrent = i === currentStage
                  return (
                    <React.Fragment key={stage}>
                      <div className="flex flex-col items-center gap-1 flex-1">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all duration-500 ${isComplete ? 'bg-green-500 text-white' : isCurrent ? 'bg-primary text-primary-foreground animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                          {isComplete ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : isCurrent ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Circle className="h-3 w-3" />
                          )}
                        </div>
                        <span className={`text-[10px] text-center leading-tight ${isCurrent ? 'text-primary font-semibold' : isComplete ? 'text-green-600 font-medium' : 'text-muted-foreground'}`}>
                          {stage}
                        </span>
                      </div>
                      {i < PIPELINE_STAGES.length - 1 && (
                        <ArrowRight className={`h-3 w-3 shrink-0 mt-[-16px] ${isComplete ? 'text-green-500' : 'text-muted-foreground/40'}`} />
                      )}
                    </React.Fragment>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
          <CardContent className="pt-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Candidate Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  placeholder="Jane Smith"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  disabled={loading}
                />
                {validationErrors.name && <p className="text-xs text-destructive">{validationErrors.name}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Candidate Email <span className="text-destructive">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="jane@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={loading}
                />
                {validationErrors.email && <p className="text-xs text-destructive">{validationErrors.email}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role Applied For <span className="text-destructive">*</span></Label>
              <Select
                value={formData.role}
                onValueChange={(val) => setFormData(prev => ({ ...prev, role: val }))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.role && <p className="text-xs text-destructive">{validationErrors.role}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="resume">Resume <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Textarea
                  id="resume"
                  placeholder="Paste the candidate's resume text here..."
                  value={formData.resume}
                  onChange={(e) => setFormData(prev => ({ ...prev, resume: e.target.value }))}
                  disabled={loading}
                  rows={12}
                  className="border-dashed"
                />
                {!formData.resume && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
                    <div className="text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2" />
                      <p className="text-xs">Paste resume text</p>
                    </div>
                  </div>
                )}
              </div>
              {validationErrors.resume && <p className="text-xs text-destructive">{validationErrors.resume}</p>}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-11"
              size="lg"
            >
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing Pipeline...</>
              ) : (
                <><Send className="mr-2 h-4 w-4" /> Process Candidate</>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}
