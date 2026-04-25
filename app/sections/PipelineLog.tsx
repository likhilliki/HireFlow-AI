'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, ClipboardList, Users } from 'lucide-react'

export interface PipelineCandidate {
  id: string
  candidate_name: string
  candidate_email: string
  role_applied: string
  ats_score: number | null
  assessment_score: number | null
  status: string
  date_processed: string
  pipelineData: any
}

interface PipelineLogProps {
  candidates: PipelineCandidate[]
  onSelectCandidate: (candidate: PipelineCandidate) => void
}

type FilterType = 'all' | 'hired' | 'rejected' | 'pending'

export default function PipelineLog({ candidates, onSelectCandidate }: PipelineLogProps) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')

  const filtered = candidates.filter((c) => {
    const matchesSearch =
      (c.candidate_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (c.candidate_email ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (c.role_applied ?? '').toLowerCase().includes(search.toLowerCase())

    if (filter === 'all') return matchesSearch
    const st = (c.status ?? '').toLowerCase()
    if (filter === 'hired') return matchesSearch && (st.includes('hire') || st.includes('approved') || st.includes('offer'))
    if (filter === 'rejected') return matchesSearch && (st.includes('reject') || st.includes('denied'))
    if (filter === 'pending') return matchesSearch && !st.includes('hire') && !st.includes('reject') && !st.includes('approved') && !st.includes('denied') && !st.includes('offer')
    return matchesSearch
  })

  const getStatusBadge = (status: string) => {
    const s = (status ?? '').toLowerCase()
    if (s.includes('hire') || s.includes('approved') || s.includes('offer'))
      return <Badge className="bg-green-100 text-green-800 border-green-200">Hired</Badge>
    if (s.includes('reject') || s.includes('denied'))
      return <Badge className="bg-red-100 text-red-800 border-red-200">Rejected</Badge>
    return <Badge variant="secondary">Pending Review</Badge>
  }

  const getScoreColor = (score: number | null) => {
    if (score === null || score === undefined) return 'text-muted-foreground'
    return score >= 70 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'
  }

  const FILTERS: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'hired', label: 'Hired' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'pending', label: 'Pending' },
  ]

  return (
    <ScrollArea className="h-full">
      <div className="p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground tracking-tight">Pipeline Log</h2>
          <p className="text-sm text-muted-foreground mt-1">Track all processed candidates and their hiring outcomes.</p>
        </div>

        <Card className="bg-card/75 backdrop-blur-md border border-white/18 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, role..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-1">
                {FILTERS.map((f) => (
                  <Button
                    key={f.key}
                    variant={filter === f.key ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilter(f.key)}
                    className="text-xs h-8"
                  >
                    {f.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  {candidates.length === 0 ? <ClipboardList className="h-7 w-7 text-muted-foreground" /> : <Search className="h-7 w-7 text-muted-foreground" />}
                </div>
                <p className="text-sm font-medium text-foreground mb-1">
                  {candidates.length === 0 ? 'No candidates processed yet' : 'No matching candidates'}
                </p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  {candidates.length === 0
                    ? 'Submit an application to get started.'
                    : 'Try adjusting your search or filter criteria.'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">ATS Score</TableHead>
                    <TableHead className="text-center">Assessment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow
                      key={c.id}
                      className="cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => onSelectCandidate(c)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{c.candidate_name ?? 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{c.candidate_email ?? ''}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{c.role_applied ?? '-'}</TableCell>
                      <TableCell className={`text-center text-sm ${getScoreColor(c.ats_score)}`}>
                        {c.ats_score !== null && c.ats_score !== undefined ? c.ats_score : '-'}
                      </TableCell>
                      <TableCell className={`text-center text-sm ${getScoreColor(c.assessment_score)}`}>
                        {c.assessment_score !== null && c.assessment_score !== undefined ? c.assessment_score : '-'}
                      </TableCell>
                      <TableCell>{getStatusBadge(c.status)}</TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{c.date_processed}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}
