'use client'

import React from 'react'
import { LayoutDashboard, Users, ClipboardCheck, Gift, GitBranch, ChevronLeft, ChevronRight, Zap, Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  activeView: string
  onViewChange: (view: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
  candidateCount: number
  activeAgentId: string | null
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'candidates', label: 'Candidates', icon: Users },
  { id: 'pipeline', label: 'Pipeline', icon: GitBranch },
  { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
  { id: 'offers', label: 'Offers', icon: Gift },
]

const AGENTS = [
  { id: '69ec77878c651ce3df4cb87f', name: 'Resume Screener', desc: 'ATS scoring & analysis' },
  { id: '69ec779ec0e9cbb13825fc3c', name: 'Email Agent', desc: 'Gmail communication' },
  { id: '69ec7788c0e9cbb13825fc33', name: 'Assessment Gen', desc: 'Technical assessments' },
]

export default function Sidebar({ activeView, onViewChange, collapsed, onToggleCollapse, candidateCount, activeAgentId }: SidebarProps) {
  return (
    <div className={`${collapsed ? 'w-16' : 'w-60'} transition-all duration-300 bg-slate-900/80 border-r border-slate-700/50 flex flex-col min-h-screen`}>
      <div className="p-4 border-b border-slate-700/50 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">AI Recruit Pro</h1>
            <p className="text-[10px] text-slate-400">Hiring Automation</p>
          </div>
        )}
      </div>

      <nav className="flex-1 p-2 space-y-1 mt-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${isActive ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.id === 'candidates' && candidateCount > 0 && (
                <span className="ml-auto text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">{candidateCount}</span>
              )}
            </button>
          )
        })}
      </nav>

      {!collapsed && (
        <div className="px-3 py-3 border-t border-slate-700/50">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">Agents</p>
          <div className="space-y-1.5">
            {AGENTS.map((agent) => {
              const isRunning = activeAgentId === agent.id
              return (
                <div key={agent.id} className="flex items-center gap-2 px-2 py-1.5 rounded-md">
                  <Bot className={`w-3 h-3 flex-shrink-0 ${isRunning ? 'text-blue-400 animate-pulse' : 'text-slate-600'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-medium text-slate-300 truncate">{agent.name}</p>
                    <p className="text-[9px] text-slate-500 truncate">{agent.desc}</p>
                  </div>
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`} />
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="p-2 border-t border-slate-700/50">
        <Button variant="ghost" size="sm" onClick={onToggleCollapse} className="w-full text-slate-500 hover:text-white hover:bg-slate-800 h-8">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4 mr-1" /><span className="text-[10px]">Collapse</span></>}
        </Button>
      </div>
    </div>
  )
}
