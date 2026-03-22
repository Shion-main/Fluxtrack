'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const config: Record<string, { bg: string; label: string }> = {
  f2f:     { bg: 'bg-[#001c43]', label: 'F2F' },
  blended: { bg: 'bg-[#8a38f5]', label: 'Hybrid' },
  online:  { bg: 'bg-[#50a6a7]', label: 'Online' },
};

export default function ModalityBadge({
  modality,
  dark = false,
}: {
  modality: 'f2f' | 'blended' | 'online';
  dark?: boolean;
}) {
  const { bg, label } = config[modality] ?? config.f2f;

  return (
    <Badge
      className={cn(
        'text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full border-0 hover:opacity-90',
        dark ? 'bg-white/20 text-white' : `${bg} text-white`,
      )}
    >
      {label}
    </Badge>
  );
}
