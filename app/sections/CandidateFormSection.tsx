'use client'

import React, { useState, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User, Mail, Briefcase, FileText, Upload, X, CheckCircle, Loader2, Plus } from 'lucide-react'

interface CandidateFormSectionProps {
  onAddCandidate: (candidate: { name: string; email: string; role: string; resumeBase64: string; resumeFileName: string }) => void
  existingEmails: Set<string>
}

export default function CandidateFormSection({ onAddCandidate, existingEmails }: CandidateFormSectionProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeBase64, setResumeBase64] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file only')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB')
      return
    }
    setResumeFile(file)
    setError(null)
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1] || ''
      setResumeBase64(base64)
    }
    reader.readAsDataURL(file)
  }

  const removeFile = () => {
    setResumeFile(null)
    setResumeBase64('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim() || !email.trim() || !role.trim()) {
      setError('Please fill in all required fields')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address')
      return
    }

    if (existingEmails.has(email.toLowerCase().trim())) {
      setError('A candidate with this email already exists')
      return
    }

    setSubmitting(true)
    try {
      await onAddCandidate({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: role.trim(),
        resumeBase64,
        resumeFileName: resumeFile?.name || '',
      })
      setName('')
      setEmail('')
      setRole('')
      setResumeFile(null)
      setResumeBase64('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add candidate')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Plus className="h-4 w-4 text-blue-400" />
          <span className="text-sm font-medium text-white">Add New Candidate</span>
          {success && (
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 ml-auto text-xs">
              <CheckCircle className="h-3 w-3 mr-1" />
              Candidate Added
            </Badge>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="candidate-name" className="text-xs text-slate-400 flex items-center gap-1.5">
                <User className="h-3 w-3" />
                Full Name <span className="text-red-400">*</span>
              </Label>
              <Input
                id="candidate-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                className="bg-slate-900/60 border-slate-600 text-white text-sm placeholder:text-slate-500 focus:border-blue-500 h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="candidate-email" className="text-xs text-slate-400 flex items-center gap-1.5">
                <Mail className="h-3 w-3" />
                Email Address <span className="text-red-400">*</span>
              </Label>
              <Input
                id="candidate-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. john@example.com"
                className="bg-slate-900/60 border-slate-600 text-white text-sm placeholder:text-slate-500 focus:border-blue-500 h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="candidate-role" className="text-xs text-slate-400 flex items-center gap-1.5">
                <Briefcase className="h-3 w-3" />
                Applied Role <span className="text-red-400">*</span>
              </Label>
              <Input
                id="candidate-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Frontend Developer"
                className="bg-slate-900/60 border-slate-600 text-white text-sm placeholder:text-slate-500 focus:border-blue-500 h-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-slate-400 flex items-center gap-1.5">
              <FileText className="h-3 w-3" />
              Resume (PDF)
            </Label>
            {resumeFile ? (
              <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-600 rounded-md px-3 py-2">
                <FileText className="h-4 w-4 text-blue-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{resumeFile.name}</p>
                  <p className="text-[10px] text-slate-500">{(resumeFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button type="button" onClick={removeFile} className="p-1 hover:bg-slate-700 rounded transition-colors">
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 bg-slate-900/60 border border-dashed border-slate-600 rounded-md px-3 py-4 cursor-pointer hover:border-blue-500/50 hover:bg-slate-900/80 transition-colors"
              >
                <Upload className="h-4 w-4 text-slate-500" />
                <span className="text-xs text-slate-500">Click to upload resume PDF (max 10MB)</span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {error && (
            <div className="bg-red-950/30 border border-red-500/30 rounded-md px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={submitting || !name.trim() || !email.trim() || !role.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-6"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              ) : (
                <Plus className="w-3.5 h-3.5 mr-1.5" />
              )}
              {submitting ? 'Adding...' : 'Add Candidate'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
