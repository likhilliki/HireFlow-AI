'use client'

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Loader2, User, Mail, Briefcase, FileText, ClipboardList } from 'lucide-react'

interface CandidateForm {
  fullName: string
  email: string
  role: string
  jobDescription: string
  resumeContent: string
}

interface CandidateIntakeProps {
  formData: CandidateForm
  setFormData: React.Dispatch<React.SetStateAction<CandidateForm>>
  onSubmit: () => void
  loading: boolean
  error: string | null
  useSample: boolean
}

const SAMPLE_DATA: CandidateForm = {
  fullName: 'Sarah Chen',
  email: 'sarah.chen@email.com',
  role: 'Senior Full Stack Engineer',
  jobDescription: 'We are looking for a Senior Full Stack Engineer with 5+ years of experience in React, Node.js, TypeScript, and cloud platforms (AWS/GCP). Strong experience with PostgreSQL, REST APIs, CI/CD pipelines, and agile methodologies required. Experience with microservices architecture and containerization (Docker/Kubernetes) preferred.',
  resumeContent: `Sarah Chen | Senior Software Engineer
Email: sarah.chen@email.com | LinkedIn: linkedin.com/in/sarachen

SUMMARY
Full-stack engineer with 6 years of experience building scalable web applications. Expert in React, TypeScript, Node.js, and cloud-native architectures. Led teams of 5-8 engineers delivering enterprise products.

EXPERIENCE
Senior Software Engineer - TechCorp Inc. (2021 - Present)
- Architected microservices platform serving 2M+ daily users using Node.js and Kubernetes
- Led migration from monolith to microservices, reducing deployment time by 70%
- Mentored 4 junior developers and conducted 50+ code reviews monthly

Software Engineer - DataFlow Solutions (2019 - 2021)
- Built real-time analytics dashboard with React, D3.js, and WebSocket
- Designed RESTful APIs handling 10K+ requests/minute with Express and PostgreSQL
- Implemented CI/CD pipelines using GitHub Actions, reducing release cycles by 40%

Junior Developer - StartupXYZ (2018 - 2019)
- Developed customer-facing React applications with TypeScript
- Built serverless functions on AWS Lambda for data processing

EDUCATION
B.S. Computer Science - Stanford University (2018)
Minor in Mathematics

SKILLS
Languages: TypeScript, JavaScript, Python, Go
Frontend: React, Next.js, Vue.js, Tailwind CSS
Backend: Node.js, Express, FastAPI, GraphQL
Cloud: AWS (EC2, S3, Lambda, RDS), GCP, Docker, Kubernetes
Databases: PostgreSQL, MongoDB, Redis
Tools: Git, GitHub Actions, Jenkins, Terraform

CERTIFICATIONS
- AWS Solutions Architect Associate
- Google Cloud Professional Developer

PROJECTS
Open Source Contribution - React Query Plugin
- Built caching plugin for React Query with 500+ GitHub stars
- Technologies: TypeScript, React, npm publishing`
}

export default function CandidateIntakeSection({
  formData,
  setFormData,
  onSubmit,
  loading,
  error,
  useSample,
}: CandidateIntakeProps) {
  const displayData = useSample ? SAMPLE_DATA : formData

  const canSubmit = displayData.fullName.trim() && displayData.email.trim() &&
    displayData.role.trim() && displayData.resumeContent.trim()

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="bg-slate-800/60 border-slate-700">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl text-white flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-400" />
            Candidate Intake Form
          </CardTitle>
          <CardDescription className="text-slate-400">
            Enter the candidate details and paste their resume to begin the screening process.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> Full Name *
              </Label>
              <Input
                placeholder="e.g. Sarah Chen"
                value={displayData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                disabled={useSample}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email *
              </Label>
              <Input
                type="email"
                placeholder="e.g. sarah@email.com"
                value={displayData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                disabled={useSample}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5" /> Role Applied For *
            </Label>
            <Input
              placeholder="e.g. Senior Full Stack Engineer"
              value={displayData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
              disabled={useSample}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" /> Job Description
            </Label>
            <Textarea
              placeholder="Paste the job description requirements here..."
              value={displayData.jobDescription}
              onChange={(e) => setFormData(prev => ({ ...prev, jobDescription: e.target.value }))}
              rows={5}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 resize-none"
              disabled={useSample}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" /> Resume Content *
            </Label>
            <Textarea
              placeholder="Paste the candidate's resume text here..."
              value={displayData.resumeContent}
              onChange={(e) => setFormData(prev => ({ ...prev, resumeContent: e.target.value }))}
              rows={10}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 resize-none"
              disabled={useSample}
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <Button
            onClick={() => {
              if (useSample) {
                setFormData(SAMPLE_DATA)
              }
              onSubmit()
            }}
            disabled={loading || !canSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                <FileText className="mr-2 h-4 w-4" />
                Analyze Resume
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
