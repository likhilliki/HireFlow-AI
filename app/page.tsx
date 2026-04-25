'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import Sidebar from './sections/Sidebar'
import HeaderSection from './sections/HeaderSection'
import CandidatePanel from './sections/CandidatePanel'
import PipelineSection from './sections/PipelineSection'
import AssessmentSection from './sections/AssessmentSection'
import OfferSection from './sections/OfferSection'
import ActivityLog from './sections/ActivityLog'
import CandidateFormSection from './sections/CandidateFormSection'

const RESUME_AGENT = '69ec77878c651ce3df4cb87f'
const EMAIL_AGENT = '69ec779ec0e9cbb13825fc3c'
const ASSESSMENT_AGENT = '69ec7788c0e9cbb13825fc33'
const OFFER_LETTER_AGENT = '69ec8570cd1275151d9b71b7'

interface Candidate {
  id: string; name: string; email: string; role: string; resumeLink: string
  stage: string; atsScore: number | null; jdMatchPercentage: number | null
  matchedSkills: string[]; missingSkills: string[]; strengths: string[]
  improvementSuggestions: string[]; recommendation: string; detailedAnalysis: string
  experienceMatch: string; educationMatch: string
  assessmentData: { questions: any[]; totalScore: number | null; passStatus: string; overallFeedback: string; strengths: string[]; areasForImprovement: string[]; candidateAnswers: Record<number, string> } | null
  emailHistory: { type: string; sentAt: string; status: string; subject: string }[]
  offerStatus: string; screeningLoading?: boolean; emailLoading?: boolean
  assessmentLoading?: boolean; evaluationLoading?: boolean
  offerLetterUrl: string | null; offerLetterContent: string | null; offerLetterLoading: boolean
  offerLetterDetails: { assessmentScore: number | null; keyStrengths: string[]; offerSummary: string; generatedAt: string } | null
  autoChainStep: string | null
}

interface LogEntry { id: string; timestamp: string; action: string; candidateName: string; details: string; type: 'screening' | 'email' | 'assessment' | 'offer' | 'system' }

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false, error: '' } }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error: error.message } }
  render() {
    if (this.state.hasError) {
      return (<div className="min-h-screen flex items-center justify-center bg-slate-950 text-white"><div className="text-center p-8 max-w-md"><h2 className="text-xl font-semibold mb-2">Something went wrong</h2><p className="text-slate-400 mb-4 text-sm">{this.state.error}</p><button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm">Try again</button></div></div>)
    }
    return this.props.children
  }
}

const SAMPLE_CANDIDATES: Candidate[] = [
  { id: 's1', name: 'Sarah Chen', email: 'sarah.chen@email.com', role: 'Senior Frontend Developer', resumeLink: '', stage: 'screened', atsScore: 87, jdMatchPercentage: 82, matchedSkills: ['React', 'TypeScript', 'Next.js', 'CSS'], missingSkills: ['GraphQL'], strengths: ['5+ years React', 'Led team of 4'], improvementSuggestions: ['Learn GraphQL'], recommendation: 'PASS', detailedAnalysis: 'Strong candidate with solid frontend expertise.', experienceMatch: 'Excellent - 5 years relevant', educationMatch: 'BS Computer Science', assessmentData: null, emailHistory: [], offerStatus: 'none', offerLetterUrl: null, offerLetterContent: null, offerLetterLoading: false, offerLetterDetails: null, autoChainStep: null },
  { id: 's2', name: 'James Rodriguez', email: 'james.r@email.com', role: 'Backend Engineer', resumeLink: '', stage: 'screened', atsScore: 58, jdMatchPercentage: 52, matchedSkills: ['Python', 'SQL'], missingSkills: ['Kubernetes', 'AWS', 'Go'], strengths: ['Python proficiency'], improvementSuggestions: ['Cloud certifications', 'Container orchestration'], recommendation: 'FAIL', detailedAnalysis: 'Lacks cloud infrastructure experience.', experienceMatch: 'Partial - 2 years', educationMatch: 'BS IT', assessmentData: null, emailHistory: [], offerStatus: 'none', offerLetterUrl: null, offerLetterContent: null, offerLetterLoading: false, offerLetterDetails: null, autoChainStep: null },
  { id: 's3', name: 'Emily Watson', email: 'emily.w@email.com', role: 'Full Stack Developer', resumeLink: '', stage: 'offer_sent', atsScore: 91, jdMatchPercentage: 88, matchedSkills: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'], missingSkills: [], strengths: ['Full stack expertise', 'DevOps skills'], improvementSuggestions: [], recommendation: 'PASS', detailedAnalysis: 'Exceptional candidate.', experienceMatch: 'Strong - 6 years', educationMatch: 'MS Computer Science', assessmentData: { questions: [{ questionNumber: 1, question: 'Explain React hooks lifecycle', type: 'short_answer', difficulty: 'Medium', options: [], correctAnswer: '', candidateAnswer: 'Hooks manage state and side effects...', score: 9, feedback: 'Comprehensive answer' }], totalScore: 85, passStatus: 'PASS', overallFeedback: 'Excellent performance across all areas.', strengths: ['System design', 'Problem solving'], areasForImprovement: ['Testing patterns'], candidateAnswers: {} }, emailHistory: [{ type: 'offer', sentAt: '10:30 AM', status: 'sent', subject: 'Offer Letter - Full Stack Developer' }], offerStatus: 'sent', offerLetterUrl: 'https://example.com/offer.pdf', offerLetterContent: '# Offer Letter\n\nDear Emily Watson,\n\nWe are pleased to offer you the position of **Full Stack Developer**.\n\n## Position Details\n- **Role:** Full Stack Developer\n- **Assessment Score:** 85%\n\n## Key Strengths\n- System design\n- Problem solving\n\nPlease review and respond within 5 business days.', offerLetterLoading: false, offerLetterDetails: { assessmentScore: 85, keyStrengths: ['System design', 'Problem solving'], offerSummary: 'Offer extended for Full Stack Developer position based on outstanding assessment performance.', generatedAt: '2026-04-25T10:30:00Z' }, autoChainStep: null },
  { id: 's4', name: 'Michael Park', email: 'michael.p@email.com', role: 'DevOps Engineer', resumeLink: '', stage: 'new', atsScore: null, jdMatchPercentage: null, matchedSkills: [], missingSkills: [], strengths: [], improvementSuggestions: [], recommendation: '', detailedAnalysis: '', experienceMatch: '', educationMatch: '', assessmentData: null, emailHistory: [], offerStatus: 'none', offerLetterUrl: null, offerLetterContent: null, offerLetterLoading: false, offerLetterDetails: null, autoChainStep: null },
]

function now() { const d = new Date(); return d.toLocaleTimeString() }

export default function Page() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [activeView, setActiveView] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [expandedCandidate, setExpandedCandidate] = useState<string | null>(null)
  const [screeningAll, setScreeningAll] = useState(false)
  const [logFilter, setLogFilter] = useState('all')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const displayCandidates = sampleMode ? SAMPLE_CANDIDATES : candidates

  const addLog = useCallback((action: string, candidateName: string, details: string, type: LogEntry['type']) => {
    setLogs(prev => [{ id: `${Date.now()}-${Math.random()}`, timestamp: now(), action, candidateName, details, type }, ...prev])
  }, [])

  const existingEmails = React.useMemo(() => new Set(candidates.map(c => c.email.toLowerCase())), [candidates])

  const handleAddCandidate = useCallback(async (data: { name: string; email: string; role: string; resumeBase64: string; resumeFileName: string }) => {
    const newCandidate: Candidate = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: data.name, email: data.email, role: data.role,
      resumeLink: data.resumeBase64 ? `data:application/pdf;base64,${data.resumeBase64}` : '',
      stage: 'new', atsScore: null, jdMatchPercentage: null, matchedSkills: [], missingSkills: [], strengths: [],
      improvementSuggestions: [], recommendation: '', detailedAnalysis: '', experienceMatch: '', educationMatch: '',
      assessmentData: null, emailHistory: [], offerStatus: 'none',
      offerLetterUrl: null, offerLetterContent: null, offerLetterLoading: false, offerLetterDetails: null, autoChainStep: null,
    }
    setCandidates(prev => [...prev, newCandidate])
    addLog('Candidate Added', data.name, `Applied for ${data.role} (${data.email})${data.resumeFileName ? ` -- Resume: ${data.resumeFileName}` : ''}`, 'system')
  }, [addLog])

  const screenCandidate = useCallback(async (id: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, screeningLoading: true, stage: 'screening' } : c))
    setActiveAgentId(RESUME_AGENT)
    const c = candidates.find(x => x.id === id)
    if (!c) return
    addLog('Resume Screening', c.name, `Screening for ${c.role}`, 'screening')
    try {
      const msg = `Analyze the resume for candidate ${c.name} applying for ${c.role}. Their resume PDF is at: ${c.resumeLink || 'not provided'}. The job description for ${c.role} is a standard role. Calculate ATS compatibility score (0-100) and JD matching percentage. Analyze matched skills, missing skills, experience match, education match. Provide detailed strengths and improvement suggestions. Give a PASS or FAIL recommendation with threshold of 70%.`
      const res = await callAIAgent(msg, RESUME_AGENT)
      if (res?.success) {
        const d = res?.response?.result ?? res?.response ?? {}
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, screeningLoading: false, stage: 'screened',
          atsScore: d?.ats_score ?? d?.atsScore ?? null, jdMatchPercentage: d?.jd_match_percentage ?? d?.jdMatchPercentage ?? null,
          matchedSkills: Array.isArray(d?.matched_skills) ? d.matched_skills : [], missingSkills: Array.isArray(d?.missing_skills) ? d.missing_skills : [],
          strengths: Array.isArray(d?.strengths) ? d.strengths : [], improvementSuggestions: Array.isArray(d?.improvement_suggestions) ? d.improvement_suggestions : [],
          recommendation: d?.recommendation ?? '', detailedAnalysis: d?.detailed_analysis ?? '',
          experienceMatch: d?.experience_match ?? '', educationMatch: d?.education_match ?? '',
        } : x))
        addLog('Screening Complete', c.name, `ATS: ${d?.ats_score ?? 'N/A'}%, JD Match: ${d?.jd_match_percentage ?? 'N/A'}%`, 'screening')
      } else {
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, screeningLoading: false, stage: 'new' } : x))
        addLog('Screening Failed', c.name, res?.error ?? 'Error', 'screening')
      }
    } catch { setCandidates(prev => prev.map(x => x.id === id ? { ...x, screeningLoading: false, stage: 'new' } : x)) }
    finally { setActiveAgentId(null) }
  }, [candidates, addLog])

  const screenAll = useCallback(async () => {
    setScreeningAll(true)
    const unscreened = candidates.filter(c => c.stage === 'new')
    for (const c of unscreened) { await screenCandidate(c.id) }
    setScreeningAll(false)
  }, [candidates, screenCandidate])

  const sendEmail = useCallback(async (id: string, type: 'rejection' | 'assessment_invite') => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, emailLoading: true } : c))
    setActiveAgentId(EMAIL_AGENT)
    const c = candidates.find(x => x.id === id)
    if (!c) return
    let msg = ''
    if (type === 'rejection') {
      msg = `Send a professional rejection email to ${c.email} for ${c.name} who applied for ${c.role}. Their ATS score was ${c.atsScore ?? 0}% and JD match was ${c.jdMatchPercentage ?? 0}%. Include these improvement suggestions: ${(Array.isArray(c.improvementSuggestions) ? c.improvementSuggestions : []).join(', ')}. Be empathetic and encouraging. Subject: Application Update - ${c.role} Position`
    } else {
      msg = `Send an assessment invitation email to ${c.email} for ${c.name} who passed ATS screening for ${c.role} with score ${c.atsScore ?? 0}%. Include the assessment link. Subject: Next Steps - Technical Assessment for ${c.role} Position`
    }
    try {
      const res = await callAIAgent(msg, EMAIL_AGENT)
      const d = res?.response?.result ?? res?.response ?? {}
      const sent = d?.email_sent !== false
      const subject = d?.subject ?? (type === 'rejection' ? `Application Update - ${c.role}` : `Assessment Invite - ${c.role}`)
      setCandidates(prev => prev.map(x => x.id === id ? { ...x, emailLoading: false,
        stage: type === 'rejection' ? 'rejected' : 'assessment',
        emailHistory: [...(Array.isArray(x.emailHistory) ? x.emailHistory : []), { type, sentAt: now(), status: sent ? 'sent' : 'failed', subject }]
      } : x))
      addLog(type === 'rejection' ? 'Rejection Email Sent' : 'Assessment Invite Sent', c.name, `To: ${c.email}`, 'email')
    } catch { setCandidates(prev => prev.map(x => x.id === id ? { ...x, emailLoading: false } : x)) }
    finally { setActiveAgentId(null) }
  }, [candidates, addLog])

  const generateAssessment = useCallback(async (id: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, assessmentLoading: true, stage: 'assessment' } : c))
    setActiveAgentId(ASSESSMENT_AGENT)
    const c = candidates.find(x => x.id === id)
    if (!c) return
    addLog('Assessment Generation', c.name, `Generating for ${c.role}`, 'assessment')
    try {
      const msg = `Generate a comprehensive technical assessment for ${c.name} applying for ${c.role}. Create 10 questions covering: technical knowledge, problem-solving, role-specific skills. Mix of multiple choice, short answer, and scenario-based questions. Set difficulty levels: 3 easy, 4 medium, 3 hard.`
      const res = await callAIAgent(msg, ASSESSMENT_AGENT)
      if (res?.success) {
        const d = res?.response?.result ?? res?.response ?? {}
        const questions = Array.isArray(d?.questions) ? d.questions.map((q: any, i: number) => ({
          questionNumber: q?.question_number ?? i + 1, question: q?.question ?? '', type: q?.type ?? 'text',
          difficulty: q?.difficulty ?? 'Medium', options: Array.isArray(q?.options) ? q.options : [],
          correctAnswer: q?.correct_answer ?? '', candidateAnswer: '', score: 0, feedback: '',
        })) : []
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, assessmentLoading: false,
          assessmentData: { questions, totalScore: null, passStatus: '', overallFeedback: '', strengths: [], areasForImprovement: [], candidateAnswers: {} }
        } : x))
        addLog('Assessment Generated', c.name, `${questions.length} questions created`, 'assessment')

        // Send assessment invitation email to the candidate
        setActiveAgentId(EMAIL_AGENT)
        addLog('Sending Assessment Email', c.name, `Sending assessment link to ${c.email}`, 'email')
        const emailMsg = `Send an assessment invitation email to ${c.email} for ${c.name} who passed ATS screening for ${c.role} with score ${c.atsScore ?? 0}%. Let them know they have been selected for the next round - a technical assessment. Include that the assessment contains ${questions.length} questions covering technical knowledge, problem-solving, and role-specific skills. Subject: Next Steps - Technical Assessment for ${c.role} Position`
        try {
          const emailRes = await callAIAgent(emailMsg, EMAIL_AGENT)
          const emailSent = emailRes?.success !== false
          setCandidates(prev => prev.map(x => x.id === id ? { ...x,
            emailHistory: [...(Array.isArray(x.emailHistory) ? x.emailHistory : []), { type: 'assessment_invite', sentAt: now(), status: emailSent ? 'sent' : 'failed', subject: `Next Steps - Technical Assessment for ${c.role}` }]
          } : x))
          addLog('Assessment Email Sent', c.name, `Assessment invitation sent to ${c.email}`, 'email')
        } catch {
          addLog('Assessment Email Failed', c.name, `Failed to send assessment email to ${c.email}`, 'email')
        }
      } else { setCandidates(prev => prev.map(x => x.id === id ? { ...x, assessmentLoading: false } : x)) }
    } catch { setCandidates(prev => prev.map(x => x.id === id ? { ...x, assessmentLoading: false } : x)) }
    finally { setActiveAgentId(null) }
  }, [candidates, addLog])

  const updateAnswer = useCallback((candidateId: string, qNum: number, answer: string) => {
    setCandidates(prev => prev.map(c => c.id === candidateId && c.assessmentData ? { ...c,
      assessmentData: { ...c.assessmentData, candidateAnswers: { ...c.assessmentData.candidateAnswers, [qNum]: answer } }
    } : c))
  }, [])

  const submitAssessment = useCallback(async (id: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, evaluationLoading: true, autoChainStep: 'evaluating' } : c))
    setActiveAgentId(ASSESSMENT_AGENT)
    const c = candidates.find(x => x.id === id)
    if (!c || !c.assessmentData) return
    const answers = c.assessmentData.candidateAnswers ?? {}
    const qaData = (Array.isArray(c.assessmentData.questions) ? c.assessmentData.questions : []).map((q) => `Q${q.questionNumber}: ${q.question}\nAnswer: ${answers[q.questionNumber] ?? 'No answer provided'}`).join('\n\n')

    try {
      // Step 1: Evaluate the assessment
      const msg = `Evaluate the assessment for ${c.name} for ${c.role}. Questions and answers:\n${qaData}\nScore each question, calculate total percentage. Pass threshold is 70%. Provide detailed feedback per question, overall strengths, and areas for improvement.`
      const res = await callAIAgent(msg, ASSESSMENT_AGENT)
      if (!res?.success) {
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, evaluationLoading: false, autoChainStep: null } : x))
        return
      }

      const d = res?.response?.result ?? res?.response ?? {}
      const evalQuestions = Array.isArray(d?.questions) ? d.questions : []
      const updatedQuestions = (Array.isArray(c.assessmentData?.questions) ? c.assessmentData.questions : []).map((q, i) => {
        const eq = evalQuestions.find((e: any) => (e?.question_number ?? i + 1) === q.questionNumber) ?? evalQuestions[i] ?? {}
        return { ...q, score: eq?.score ?? 0, feedback: eq?.feedback ?? '', candidateAnswer: answers[q.questionNumber] ?? '' }
      })

      const passStatus = d?.pass_status ?? ''
      const totalScore = d?.total_score ?? null
      const isPassed = passStatus.toLowerCase().includes('pass')
      const evalStrengths = Array.isArray(d?.strengths) ? d.strengths : []
      const areasForImprovement = Array.isArray(d?.areas_for_improvement) ? d.areas_for_improvement : []

      // Update assessment results
      setCandidates(prev => prev.map(x => x.id === id ? { ...x,
        assessmentData: { ...x.assessmentData!, questions: updatedQuestions, totalScore, passStatus,
          overallFeedback: d?.overall_feedback ?? '', strengths: evalStrengths, areasForImprovement }
      } : x))
      addLog('Assessment Evaluated', c.name, `Score: ${totalScore ?? 'N/A'}% - ${passStatus}`, 'assessment')

      if (isPassed) {
        // Step 2a: PASS - Generate offer letter
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, autoChainStep: 'generating_offer', offerLetterLoading: true } : x))
        setActiveAgentId(OFFER_LETTER_AGENT)
        addLog('Generating Offer Letter', c.name, `Assessment passed with ${totalScore}%`, 'offer')

        const offerMsg = `Generate a professional offer letter PDF for candidate ${c.name} for the ${c.role} position. Assessment score: ${totalScore}%. Key strengths: ${evalStrengths.join(', ')}. The candidate email is ${c.email}. Include position details, compensation placeholder, start date placeholder, and next steps.`
        const offerRes = await callAIAgent(offerMsg, OFFER_LETTER_AGENT)

        let offerLetterContent: string | null = null
        let offerLetterUrl: string | null = null
        let offerDetails: Candidate['offerLetterDetails'] = null

        if (offerRes?.success) {
          const od = offerRes?.response?.result ?? offerRes?.response ?? {}
          offerLetterContent = od?.offer_letter_content ?? null
          const artifactFiles = Array.isArray(offerRes?.module_outputs?.artifact_files) ? offerRes.module_outputs.artifact_files : []
          offerLetterUrl = artifactFiles?.[0]?.file_url ?? null
          offerDetails = {
            assessmentScore: od?.assessment_score ?? totalScore,
            keyStrengths: Array.isArray(od?.key_strengths) ? od.key_strengths : evalStrengths,
            offerSummary: od?.offer_summary ?? '',
            generatedAt: od?.generated_at ?? new Date().toISOString(),
          }
          addLog('Offer Letter Generated', c.name, offerLetterUrl ? 'PDF generated successfully' : 'Content generated (no PDF)', 'offer')
        }

        setCandidates(prev => prev.map(x => x.id === id ? { ...x,
          offerLetterContent, offerLetterUrl, offerLetterLoading: false, offerLetterDetails: offerDetails,
        } : x))

        // Step 3a: Send offer email
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, autoChainStep: 'sending_offer_email', emailLoading: true } : x))
        setActiveAgentId(EMAIL_AGENT)
        addLog('Sending Offer Email', c.name, `Sending to ${c.email}`, 'email')

        const pdfNote = offerLetterUrl ? `\n\nThe offer letter PDF can be downloaded at: ${offerLetterUrl}` : ''
        const emailMsg = `Send an offer letter email to ${c.email} for ${c.name} for the ${c.role} position. They scored ${totalScore}% on the assessment. Include congratulations, position details, and next steps. Subject: Offer Letter - ${c.role} Position${pdfNote}`
        await callAIAgent(emailMsg, EMAIL_AGENT)

        setCandidates(prev => prev.map(x => x.id === id ? { ...x,
          evaluationLoading: false, emailLoading: false, stage: 'offer_sent', offerStatus: 'sent', autoChainStep: null,
          emailHistory: [...(Array.isArray(x.emailHistory) ? x.emailHistory : []), { type: 'offer', sentAt: now(), status: 'sent', subject: `Offer Letter - ${c.role}` }]
        } : x))
        addLog('Offer Email Sent', c.name, `Offer email sent to ${c.email}`, 'email')

      } else {
        // Step 2b: FAIL - Send rejection email
        setCandidates(prev => prev.map(x => x.id === id ? { ...x, autoChainStep: 'sending_rejection', emailLoading: true } : x))
        setActiveAgentId(EMAIL_AGENT)
        addLog('Sending Rejection', c.name, `Assessment failed with ${totalScore}%`, 'email')

        const improvementText = areasForImprovement.length > 0 ? areasForImprovement.join(', ') : 'general skill improvement'
        const rejMsg = `Send a professional rejection email to ${c.email} for ${c.name} who applied for ${c.role}. They scored ${totalScore}% on the technical assessment (below 70% threshold). Include these areas for improvement: ${improvementText}. Be empathetic, encouraging, and invite them to reapply in the future. Subject: Application Update - ${c.role} Position`
        await callAIAgent(rejMsg, EMAIL_AGENT)

        setCandidates(prev => prev.map(x => x.id === id ? { ...x,
          evaluationLoading: false, emailLoading: false, stage: 'rejected', autoChainStep: null,
          emailHistory: [...(Array.isArray(x.emailHistory) ? x.emailHistory : []), { type: 'rejection', sentAt: now(), status: 'sent', subject: `Application Update - ${c.role}` }]
        } : x))
        addLog('Rejection Email Sent', c.name, `Rejection sent to ${c.email}`, 'email')
      }
    } catch {
      setCandidates(prev => prev.map(x => x.id === id ? { ...x, evaluationLoading: false, emailLoading: false, offerLetterLoading: false, autoChainStep: null } : x))
    } finally {
      setActiveAgentId(null)
    }
  }, [candidates, addLog])

  const markHired = useCallback((id: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage: 'hired', offerStatus: 'accepted' } : c))
    const c = candidates.find(x => x.id === id)
    addLog('Candidate Hired', c?.name ?? '', 'Offer accepted', 'offer')
  }, [candidates, addLog])

  const markDeclined = useCallback((id: string) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, offerStatus: 'declined' } : c))
    const c = candidates.find(x => x.id === id)
    addLog('Offer Declined', c?.name ?? '', 'Candidate declined offer', 'offer')
  }, [candidates, addLog])

  const renderContent = () => {
    switch (activeView) {
      case 'candidates':
        return (
          <div className="space-y-4">
            <CandidateFormSection onAddCandidate={handleAddCandidate} existingEmails={existingEmails} />
            <CandidatePanel candidates={displayCandidates} onScreenCandidate={screenCandidate} onScreenAll={screenAll} onSendEmail={sendEmail} screeningAll={screeningAll} expandedCandidate={expandedCandidate} onToggleExpand={(id) => setExpandedCandidate(prev => prev === id ? null : id)} />
          </div>
        )
      case 'pipeline':
        return <PipelineSection candidates={displayCandidates} onSelectCandidate={(id) => { setExpandedCandidate(id); setActiveView('candidates') }} />
      case 'assessments':
        return <AssessmentSection candidates={displayCandidates} onGenerateAssessment={generateAssessment} onSubmitAssessment={submitAssessment} onUpdateAnswer={updateAnswer} activeAgentId={activeAgentId} />
      case 'offers':
        return <OfferSection candidates={displayCandidates} onMarkHired={markHired} onMarkDeclined={markDeclined} activeAgentId={activeAgentId} />
      default:
        return (
          <div className="space-y-6">
            <CandidateFormSection onAddCandidate={handleAddCandidate} existingEmails={existingEmails} />
            <PipelineSection candidates={displayCandidates} onSelectCandidate={(id) => { setExpandedCandidate(id); setActiveView('candidates') }} />
            {errorMsg && <div className="bg-red-950/30 border border-red-500/30 rounded-lg p-3 text-sm text-red-300">{errorMsg}</div>}
            <ActivityLog logs={logs} filterType={logFilter} onFilterChange={setLogFilter} />
          </div>
        )
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex">
        <Sidebar activeView={activeView} onViewChange={setActiveView} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(p => !p)} candidateCount={displayCandidates.length} activeAgentId={activeAgentId} />
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <HeaderSection candidates={displayCandidates} sampleMode={sampleMode} onSampleModeChange={setSampleMode} activeAgentId={activeAgentId} />
          <div className="flex-1 overflow-y-auto p-6">{renderContent()}</div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
