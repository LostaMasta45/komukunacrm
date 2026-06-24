'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  description?: string;
  trend?: { value: number; isPositive: boolean };
  gradient?: 'purple' | 'pink' | 'green' | 'blue' | 'amber';
  delay?: number;
}

const gradientStyles = {
  purple: {
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-500',
    glow: 'shadow-purple-500/10 hover:shadow-purple-500/20',
    ornament: 'from-purple-500/10 to-pink-500/10',
  },
  pink: {
    iconBg: 'bg-pink-500/10',
    iconColor: 'text-pink-500',
    glow: 'shadow-pink-500/10 hover:shadow-pink-500/20',
    ornament: 'from-pink-500/10 to-rose-500/10',
  },
  green: {
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    glow: 'shadow-emerald-500/10 hover:shadow-emerald-500/20',
    ornament: 'from-emerald-500/10 to-teal-500/10',
  },
  blue: {
    iconBg: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
    glow: 'shadow-blue-500/10 hover:shadow-blue-500/20',
    ornament: 'from-blue-500/10 to-cyan-500/10',
  },
  amber: {
    iconBg: 'bg-amber-500/10',
    iconColor: 'text-amber-500',
    glow: 'shadow-amber-500/10 hover:shadow-amber-500/20',
    ornament: 'from-amber-500/10 to-orange-500/10',
  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  gradient = 'purple',
  delay = 0,
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const style = gradientStyles[gradient];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;

    const duration = 1000;
    const steps = 30;
    const stepValue = value / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(stepValue * step), value);
      setDisplayValue(current);

      if (step >= steps) {
        clearInterval(timer);
        setDisplayValue(value);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isVisible, value]);

  return (
    <div
      ref={ref}
      className={cn(
        'group relative overflow-hidden glass-card rounded-2xl p-5 transition-all duration-500',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        `shadow-lg hover:-translate-y-1 ${style.glow}`
      )}
    >
      {/* Dynamic Background Ornament */}
      <div className={cn(
        'absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-60 transition-transform duration-700 group-hover:scale-150',
        'bg-gradient-to-br', style.ornament
      )} />

      <div className="relative z-10 flex flex-col gap-3">
        <div className={cn('w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl shrink-0', style.iconBg)}>
          <Icon className={cn('w-5 h-5 sm:w-6 sm:h-6', style.iconColor)} />
        </div>

        <div className="min-w-0 mt-1">
          <p className="text-2xl sm:text-3xl font-bold text-foreground tabular-nums tracking-tight truncate">
            {displayValue.toLocaleString('id-ID')}
          </p>
          <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1 truncate" title={title}>
            {title}
          </p>
          {description && (
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 truncate" title={description}>{description}</p>
          )}
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-[10px] sm:text-xs font-medium',
              trend.isPositive ? 'text-emerald-500' : 'text-red-500'
            )}>
              <span>{trend.isPositive ? '↑' : '↓'}</span>
              <span>{trend.value}%</span>
              <span className="text-muted-foreground truncate">vs kemarin</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
