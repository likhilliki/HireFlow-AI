'use client'

import React from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Activity, Search, Mail, ClipboardCheck, Gift, Settings, Filter } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface ActivityLogEntry {
  id: string
  timestamp: string
  action: string
  candidateName: string
  details: string
  type: 'screening' | 'email' | 'assessment' | 'offer' | 'system'
}

interface ActivityLogProps {
  logs: ActivityLogEntry[]
  filterType: string
  onFilterChange: (type: string) => void
}

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  screening: { icon: Search, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  email: { icon: Mail, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  assessment: { icon: ClipboardCheck, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  offer: { icon: Gift, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  system: { icon: Settings, color: 'text-slate-400', bg: 'bg-slate-500/10' },
}

export default function ActivityLog({ logs, filterType, onFilterChange }: ActivityLogProps) {
  const filtered = filterType === 'all' ? logs : logs.filter(l => l.type === filterType)

  return (
    <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl">
      <div className="px-4 py-3 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-white">Pipeline Activity</h3>
          <Badge variant="outline" className="text-[10px] border-slate-600 text-slate-400">{filtered.length}</Badge>
        </div>
        <Select value={filterType} onValueChange={onFilterChange}>
          <SelectTrigger className="w-32 h-7 text-xs bg-slate-800 border-slate-700 text-slate-300">
            <Filter className="w-3 h-3 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all" className="text-xs text-slate-300">All Activity</SelectItem>
            <SelectItem value="screening" className="text-xs text-slate-300">Screening</SelectItem>
            <SelectItem value="email" className="text-xs text-slate-300">Email</SelectItem>
            <SelectItem value="assessment" className="text-xs text-slate-300">Assessment</SelectItem>
            <SelectItem value="offer" className="text-xs text-slate-300">Offer</SelectItem>
            <SelectItem value="system" className="text-xs text-slate-300">System</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ScrollArea className="h-64">
        <div className="p-3 space-y-2">
          {filtered.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-8">No activity yet. Sync candidates to begin.</p>
          )}
          {filtered.map((log) => {
            const cfg = TYPE_CONFIG[log.type] ?? TYPE_CONFIG.system
            const Icon = cfg.icon
            return (
              <div key={log.id} className="flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-slate-800/40 transition-colors">
                <div className={`w-7 h-7 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white truncate">{log.candidateName || 'System'}</span>
                    <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{log.action}</p>
                  {log.details && <p className="text-[10px] text-slate-500 mt-0.5 truncate">{log.details}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
