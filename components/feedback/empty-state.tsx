/** @format */

import type { ReactNode } from "react";
import { HiOutlineInbox } from "react-icons/hi2";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/empties/scenes/empty";

interface EmptyStateProps {
  /** Icono opcional; se marca como decorativo. Por defecto, una bandeja. */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Acción primaria sugerida, p. ej. "Crear el primero". */
  action?: ReactNode;
}

/** Estado vacío común para tablas y listados, compuesto con `Empty` de @repo/ui. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Empty className='gap-4 border border-dashed border-border bg-muted/30 md:p-10'>
      <EmptyHeader>
        <EmptyMedia variant='icon' aria-hidden='true' className='mb-1 rounded-full border border-border bg-card text-muted-foreground [&_svg:not([class*="size-"])]:size-5'>
          {icon ?? <HiOutlineInbox />}
        </EmptyMedia>
        <EmptyTitle className='text-sm font-semibold text-foreground'>{title}</EmptyTitle>
        {description ? <EmptyDescription>{description}</EmptyDescription> : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
