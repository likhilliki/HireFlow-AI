'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'
import { Loader2, CheckCircle, AlertCircle, Activity, Clock } from 'lucide-react'

const SHEET_AGENT_ID = '69ec7e42b434599420a33694'
const SHEET_ID = '17b0eK--mqtqAZ_PZvr3jbKFUdC7PBfz0vTmtllfHFq0'
const RANGE = 'Sheet1!A:F'
const POLL_INTERVAL = 60000

interface Candidate {
  id: string; name: string; email: string; resume_url: string;
  applied_role: string; job_description: string; row_number: number;
  stage: string; loading: boolean; emails_sent: string[];
}

interface LogEntry {
  id: string; time: string; message: string; type: 'info' | 'success' | 'error'
}

interface SheetSyncSectionProps {
  onCandidatesLoaded: (candidates: Candidate[]) => void
  onNewCandidatesDetected: (newCandidates: Candidate[]) => void
  existingEmails: Set<string>
}

export default function SheetSyncSection({ onCandidatesLoaded, onNewCandidatesDetected, existingEmails }: SheetSyncSectionProps) {
  const [status, setStatus] = useState<'starting' | 'fetching' | 'idle' | 'error'>('starting')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [lastFetch, setLastFetch] = useState<string | null>(null)
  const [totalFetched, setTotalFetched] = useState(0)
  const isPollingRef = useRef(false)
  const existingEmailsRef = useRef(existingEmails)
  const mountedRef = useRef(true)
  existingEmailsRef.current = existingEmails

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const entry: LogEntry = { id: Date.now().toString(), time: new Date().toLocaleTimeString(), message, type }
    setLogs(prev => [entry, ...prev].slice(0, 50))
  }, [])

  const fetchSheet = useCallback(async () => {
    if (isPollingRef.current || !mountedRef.current) return
    isPollingRef.current = true
    setStatus('fetching')
    addLog('Fetching candidates from Google Sheet...')

    try {
      const message = `Read all candidate data from Google Sheet: https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?usp=sharing. Use the GOOGLESHEETS_BATCH_GET tool to fetch data from spreadsheet ID ${SHEET_ID}. Read the first sheet and return ALL rows as structured candidate data with candidate_name, candidate_email, resume_link, role_applied, job_description, and row_number for each row.`
      const result = await callAIAgent(message, SHEET_AGENT_ID)

      if (!mountedRef.current) return

      if (result.success) {
        const parsed = result?.response?.result ?? result?.response ?? null
        let rawCandidates: any[] = []
        if (Array.isArray(parsed?.candidates)) { rawCandidates = parsed.candidates }
        else if (Array.isArray(parsed)) { rawCandidates = parsed }
        else if (Array.isArray(parsed?.data)) { rawCandidates = parsed.data }
        else if (Array.isArray(parsed?.rows)) { rawCandidates = parsed.rows }
        else if (parsed?.result && Array.isArray(parsed.result.candidates)) { rawCandidates = parsed.result.candidates }
        const currentEmails = existingEmailsRef.current
        const allCandidates: Candidate[] = rawCandidates.map((c: any, idx: number) => ({
          id: `candidate-${c?.row_number ?? idx}-${Date.now()}`,
          name: c?.candidate_name ?? c?.name ?? 'Unknown',
          email: c?.candidate_email ?? c?.email ?? '',
          resume_url: c?.resume_link ?? c?.resume_url ?? '',
          applied_role: c?.role_applied ?? c?.applied_role ?? '',
          job_description: c?.job_description ?? '',
          row_number: c?.row_number ?? idx + 1,
          stage: 'new' as const,
          loading: false,
          emails_sent: [],
        }))

        const freshCandidates = allCandidates.filter(c => c.email && !currentEmails.has(c.email))
        setTotalFetched(rawCandidates.length)
        setLastFetch(new Date().toLocaleTimeString())

        if (freshCandidates.length > 0) {
          addLog(`Found ${freshCandidates.length} new candidate(s) -- auto-processing`, 'success')
          onCandidatesLoaded(freshCandidates)
          onNewCandidatesDetected(freshCandidates)
        } else {
          addLog(`Sheet has ${rawCandidates.length} total rows. No new candidates.`, 'info')
        }
        setStatus('idle')
      } else {
        addLog('Failed to fetch sheet data', 'error')
        setStatus('error')
      }
    } catch (err) {
      if (mountedRef.current) {
        addLog(`Fetch error: ${err instanceof Error ? err.message : 'Unknown error'}`, 'error')
        setStatus('error')
      }
    }
    isPollingRef.current = false
  }, [addLog, onCandidatesLoaded, onNewCandidatesDetected])

  useEffect(() => {
    mountedRef.current = true
    addLog('Autonomous sync started')
    fetchSheet()
    const interval = setInterval(fetchSheet, POLL_INTERVAL)
    return () => {
      mountedRef.current = false
      clearInterval(interval)
    }
  }, [fetchSheet, addLog])

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {status === 'fetching' ? (
              <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
            ) : status === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-400" />
            ) : (
              <Activity className="h-4 w-4 text-emerald-400" />
            )}
            <span className="text-sm font-medium text-white">Autonomous Sync</span>
            <Badge className={
              status === 'fetching' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
              status === 'error' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
              'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }>
              {status === 'fetching' ? 'Fetching...' : status === 'error' ? 'Error' : 'Active'}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {lastFetch && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> Last: {lastFetch}
              </span>
            )}
            {totalFetched > 0 && (
              <span>{totalFetched} rows in sheet</span>
            )}
          </div>
        </div>

        <ScrollArea className="h-[120px]">
          <div className="space-y-1">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-2 text-xs">
                <span className="text-slate-600 flex-shrink-0 w-16">{log.time}</span>
                {log.type === 'success' ? (
                  <CheckCircle className="h-3 w-3 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : log.type === 'error' ? (
                  <AlertCircle className="h-3 w-3 text-rose-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <Activity className="h-3 w-3 text-slate-500 flex-shrink-0 mt-0.5" />
                )}
                <span className={
                  log.type === 'success' ? 'text-emerald-400' :
                  log.type === 'error' ? 'text-rose-400' :
                  'text-slate-400'
                }>{log.message}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
