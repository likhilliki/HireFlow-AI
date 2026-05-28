import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Sidebar from './Sidebar'

describe('Sidebar component', () => {
  const defaultProps = {
    activeView: 'dashboard',
    onViewChange: vi.fn(),
    collapsed: false,
    onToggleCollapse: vi.fn(),
    candidateCount: 5,
    activeAgentId: null,
  }

  it('renders navigation items', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText(/dashboard/i)).toBeInTheDocument()
    expect(screen.getByText(/candidates/i)).toBeInTheDocument()
    expect(screen.getByText(/pipeline/i)).toBeInTheDocument()
  })

  it('shows candidate count', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('hides labels when collapsed', () => {
    render(<Sidebar {...defaultProps} collapsed={true} />)
    expect(screen.queryByText(/dashboard/i)).not.toBeInTheDocument()
  })
})
