'use client'

import type { RefObject } from 'react'
import { useRef } from 'react'
import { cn } from 'cn'
import type { ProductSizeGuideContent } from '@/lib/products/getProductSizeGuideContent'
import styles from './SizeGuideDialogContent.module.css'
import { Button } from './button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './dialog'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from './table'
type SizeGuideContentProps = {
  content: ProductSizeGuideContent
  appearance?: 'quiet-luxury'
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerRef: RefObject<HTMLButtonElement | null>
}

export default function SizeGuideDialogContent({
  content, appearance, open, onOpenChange, triggerRef
}: SizeGuideContentProps) {
  const popupRef = useRef<HTMLDivElement>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent ref={popupRef} initialFocus={content.family === 'techdown' ? popupRef : undefined} finalFocus={triggerRef} className={cn('inset-0 top-0 left-0 flex h-svh max-h-svh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none bg-background p-0 text-foreground ring-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[calc(100svh-3rem)] sm:max-w-3xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:ring-1', content.family === 'techdown' && styles.techDown, appearance === 'quiet-luxury' && styles.quietLuxury)}>
        <DialogHeader className='shrink-0 border-b border-foreground/12 px-6 py-6 pr-14 sm:px-8 sm:py-7 sm:pr-14'>
          <p className='font-sans font-semibold text-xs tracking-wide text-primary uppercase'>
            {content.badge}
          </p>
          <DialogTitle className='font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
            Størrelsesguide
          </DialogTitle>
          {content.description && (
            <DialogDescription className='max-w-xl font-sans text-sm leading-6 text-foreground/72 sm:text-base'>
              {content.description}
            </DialogDescription>
          )}
        </DialogHeader>

        {(content.sizeTips.length > 0 || content.rows.length > 0) && <div className='no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6'>
          {content.sizeTips.length > 0 && <ul className={`mb-6 grid gap-3 ${content.sizeTips.length === 2 || content.sizeTips.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
            {content.sizeTips.map(size => (
              <li
                key={size.size}
                className='rounded-xl border border-foreground/12 bg-jungle/40 px-4 py-3'
              >
                <p className='font-sans font-semibold text-base text-foreground'>
                  {size.size}
                </p>
                <p className='mt-1 font-sans text-sm text-foreground/75'>
                  {content.sizeTipLabel ?? 'Høyderåd'}: {size.heightGuide}
                </p>
                <ul className='mt-2 space-y-1'>
                  {size.fitGuidance.map(tip => (
                    <li
                      key={tip}
                      className='font-sans text-xs leading-5 text-foreground/70'
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>}

          {content.rows.length > 0 && <div
            className='overflow-hidden rounded-xl border border-foreground/12'
            role='region'
            aria-label={content.tableAriaLabel}
            tabIndex={0}
          >
            <Table className='bg-background text-foreground'>
              <TableCaption className='sr-only'>
                {content.tableCaption}
              </TableCaption>
              <TableHeader className='bg-jungle'>
                <TableRow className='hover:bg-transparent'>
                  <TableHead
                    scope='col'
                    className='h-12 px-4 font-sans font-semibold text-foreground'
                  >
                    {content.rowHeader}
                  </TableHead>
                  {content.columns.map(column => (
                    <TableHead
                      key={column}
                      scope='col'
                      className='h-12 px-3 text-center font-sans font-semibold text-foreground'
                    >
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {content.rows.map(row => (
                  <TableRow key={row.measurement}>
                    <TableCell className='px-4 py-3 font-sans font-semibold whitespace-normal'>
                      {row.measurement}
                    </TableCell>
                    {row.values.map((value, index) => (
                      <TableCell
                        key={`${row.measurement}-${content.columns[index]}`}
                        className='px-3 py-3 text-center font-sans font-semibold tabular-nums'
                      >
                        {value}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>}
        </div>}

        <DialogFooter className='shrink-0 border-t border-foreground/12 bg-background px-4 py-4 sm:px-8'>
          <DialogClose
            render={
              <Button
                type='button'
                className='min-h-12 w-full rounded-xl bg-primary font-sans font-semibold text-foreground hover:bg-primary/90 sm:w-auto sm:min-w-32'
              />
            }
          >
            Lukk
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
