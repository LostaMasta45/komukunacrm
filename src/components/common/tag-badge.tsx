'use client';

import { cn } from '@/lib/utils';
import type { Tag } from '@/types/database';

interface TagBadgeProps {
  tag: Tag;
  size?: 'sm' | 'md';
  onRemove?: () => void;
  className?: string;
}

export function TagBadge({ tag, size = 'sm', onRemove, className }: TagBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full transition-all',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        className
      )}
      style={{
        backgroundColor: `${tag.color}15`,
        color: tag.color,
        border: `1px solid ${tag.color}30`,
      }}
    >
      {tag.name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:opacity-70 transition-opacity"
        >
          ×
        </button>
      )}
    </span>
  );
}

interface TagListProps {
  tags: Tag[];
  maxDisplay?: number;
  size?: 'sm' | 'md';
}

export function TagList({ tags, maxDisplay = 3, size = 'sm' }: TagListProps) {
  const displayTags = tags.slice(0, maxDisplay);
  const remaining = tags.length - maxDisplay;

  return (
    <div className="flex flex-wrap gap-1">
      {displayTags.map((tag) => (
        <TagBadge key={tag.id} tag={tag} size={size} />
      ))}
      {remaining > 0 && (
        <span className={cn(
          'inline-flex items-center font-medium rounded-full bg-muted text-muted-foreground',
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        )}>
          +{remaining}
        </span>
      )}
    </div>
  );
}
