'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, User, Briefcase, GraduationCap, FolderOpen, Award, ArrowRight, Sparkles } from 'lucide-react'

interface Experience {
  company?: string
  role?: string
  duration?: string
  highlights?: string
}

interface Education {
  institution?: string
  degree?: string
  field?: string
  year?: string
}

interface Project {
  name?: string
  description?: string
  technologies?: string
}

interface ResumeData {
  candidate_name?: string
  email?: string
  role_applied?: string
  skills?: string[]
  experience?: Experience[]
  education?: Education[]
  projects?: Project[]
  certifications?: string[]
  summary?: string
}

interface ResumeAnalysisProps {
  data: ResumeData | null
  onProceed: () => void
  loading: boolean
  error: string | null
}

export default function ResumeAnalysisSection({ data, onProceed, loading, error }: ResumeAnalysisProps) {
  if (!data) return null

  const skills = Array.isArray(data?.skills) ? data.skills : []
  const experience = Array.isArray(data?.experience) ? data.experience : []
  const education = Array.isArray(data?.education) ? data.education : []
  const projects = Array.isArray(data?.projects) ? data.projects : []
  const certifications = Array.isArray(data?.certifications) ? data.certifications : []

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Summary */}
      <Card className="bg-slate-800/60 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <User className="h-5 w-5 text-blue-400" />
            {data?.candidate_name ?? 'Candidate'} — {data?.role_applied ?? 'Role'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-300 text-sm leading-relaxed">{data?.summary ?? 'No summary available.'}</p>
          {data?.email && <p className="text-slate-500 text-xs mt-2">Email: {data.email}</p>}
        </CardContent>
      </Card>

      {/* Skills */}
      {skills.length > 0 && (
        <Card className="bg-slate-800/60 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-400" /> Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <Badge key={i} variant="secondary" className="bg-blue-500/15 text-blue-300 border-blue-500/30">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Experience */}
        {experience.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-400" /> Experience
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-64">
                <div className="space-y-3">
                  {experience.map((exp, i) => (
                    <div key={i} className="border-l-2 border-emerald-500/40 pl-3">
                      <p className="text-sm font-medium text-white">{exp?.role ?? 'Role'}</p>
                      <p className="text-xs text-slate-400">{exp?.company ?? 'Company'} | {exp?.duration ?? ''}</p>
                      {exp?.highlights && <p className="text-xs text-slate-300 mt-1">{exp.highlights}</p>}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Education */}
        {education.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-amber-400" /> Education
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {education.map((edu, i) => (
                  <div key={i} className="border-l-2 border-amber-500/40 pl-3">
                    <p className="text-sm font-medium text-white">{edu?.degree ?? 'Degree'}</p>
                    <p className="text-xs text-slate-400">{edu?.institution ?? ''} | {edu?.field ?? ''} | {edu?.year ?? ''}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Projects */}
        {projects.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-purple-400" /> Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {projects.map((proj, i) => (
                  <div key={i} className="border-l-2 border-purple-500/40 pl-3">
                    <p className="text-sm font-medium text-white">{proj?.name ?? 'Project'}</p>
                    {proj?.description && <p className="text-xs text-slate-300 mt-0.5">{proj.description}</p>}
                    {proj?.technologies && <p className="text-xs text-slate-500 mt-0.5">Tech: {proj.technologies}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Award className="h-4 w-4 text-cyan-400" /> Certifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {certifications.map((cert, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    <span className="text-sm text-slate-300">{cert}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">{error}</div>
      )}

      <Button
        onClick={onProceed}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11"
      >
        {loading ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculating ATS Score...</>
        ) : (
          <><ArrowRight className="mr-2 h-4 w-4" /> Proceed to ATS Scoring</>
        )}
      </Button>
    </div>
  )
}
