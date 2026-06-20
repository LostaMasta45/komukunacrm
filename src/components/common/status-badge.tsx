'use client';

import { cn } from '@/lib/utils';
import type { ContactStatus, CampaignStatus, BatchStatus } from '@/types/database';

type AllStatus = ContactStatus | CampaignStatus | BatchStatus | 'in_progress';

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'status-pending' },
  processing: { label: 'Processing', className: 'status-processing' },
  completed: { label: 'Completed', className: 'status-completed' },
  skip: { label: 'Skip', className: 'status-skip' },
  blacklist: { label: 'Blacklist', className: 'status-blacklist' },
  draft: { label: 'Draft', className: 'status-draft' },
  active: { label: 'Active', className: 'status-active' },
  cancelled: { label: 'Cancelled', className: 'status-cancelled' },
  in_progress: { label: 'In Progress', className: 'status-processing' },
};

interface StatusBadgeProps {
  status: AllStatus;
  className?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, className, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: '' };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
        config.className,
        className
      )}
    >
      <span className={cn(
        'w-1.5 h-1.5 rounded-full mr-1.5',
        status === 'completed' && 'bg-green-500',
        status === 'pending' && 'bg-yellow-500',
        status === 'processing' && 'bg-blue-500',
        status === 'in_progress' && 'bg-blue-500',
        status === 'skip' && 'bg-gray-500',
        status === 'blacklist' && 'bg-red-500',
        status === 'draft' && 'bg-gray-400',
        status === 'active' && 'bg-purple-500',
        status === 'cancelled' && 'bg-red-500',
      )} />
      {config.label}
    </span>
  );
}
