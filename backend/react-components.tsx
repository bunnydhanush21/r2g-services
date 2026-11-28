/**
 * R2G Services Ltd — Modular React / Next.js Component Architecture
 * Production Admin Suite: Events, Flyer Dimension Validation & Server Actions
 */

import React, { useState, useTransition } from 'react';
import { z } from 'zod';

// ── ZOD SCHEMAS & DIMENSION VALIDATION ──
export const FlyerDimensionSchema = z.object({
  width: z.number().int(),
  height: z.number().int(),
  aspectRatio: z.enum(['SQUARE_1_1', 'PORTRAIT_4_5', 'LANDSCAPE_16_9']),
}).refine((data) => {
  const ratio = (data.width / data.height).toFixed(2);
  if (data.aspectRatio === 'PORTRAIT_4_5') {
    // 1080x1350 is ideal ratio 0.8
    return Math.abs(Number(ratio) - 0.8) <= 0.05;
  }
  if (data.aspectRatio === 'SQUARE_1_1') {
    // 1080x1080 is ratio 1.0
    return Math.abs(Number(ratio) - 1.0) <= 0.02;
  }
  return true;
}, {
  message: "Flyer does not adhere to Instagram standard ratios: 4:5 (1080x1350px) or 1:1 (1080x1080px)."
});

export const EventFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  status: z.enum(['DRAFT', 'CONFIRMED', 'PAST', 'SOLD_OUT']),
  date: z.string().datetime(),
  doorsTime: z.string().regex(/^\d{2}:\d{2}$/, "Format must be HH:MM (e.g. 22:00)"),
  city: z.string().min(2),
  venue: z.string().min(2),
  genre: z.string().min(2),
  flyerUrl: z.string().url("Must be a valid flyer image URL or CDN path"),
  ticketUrl: z.string().url().optional().or(z.literal('')),
  capacity: z.number().min(50).max(50000),
  conceptBrief: z.string().max(2000).optional()
});

export type EventFormData = z.infer<typeof EventFormSchema>;

// ── REACT COMPONENT: FLYER UPLOAD & VALIDATOR ──
interface FlyerValidatorProps {
  value: string;
  onChange: (url: string, ratio: 'PORTRAIT_4_5' | 'SQUARE_1_1' | 'LANDSCAPE_16_9') => void;
}

export function FlyerUploadValidator({ value, onChange }: FlyerValidatorProps) {
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [validationState, setValidationState] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [validationMsg, setValidationMsg] = useState<string>('');

  const checkImage = (url: string) => {
    if (!url) {
      setValidationState('idle');
      return;
    }
    const img = new Image();
    img.onload = () => {
      setDimensions({ width: img.width, height: img.height });
      const ratio = (img.width / img.height).toFixed(2);
      
      if (Math.abs(Number(ratio) - 0.8) <= 0.05) {
        setValidationState('valid');
        setValidationMsg(`✓ Instagram Portrait Verified (${img.width}x${img.height}px · 4:5)`);
        onChange(url, 'PORTRAIT_4_5');
      } else if (Math.abs(Number(ratio) - 1.0) <= 0.02) {
        setValidationState('valid');
        setValidationMsg(`✓ Instagram Square Verified (${img.width}x${img.height}px · 1:1)`);
        onChange(url, 'SQUARE_1_1');
      } else {
        setValidationState('invalid');
        setValidationMsg(`⚠ Non-standard ratio (${img.width}x${img.height}px). Recommended: 1080x1350 (4:5) or 1080x1080 (1:1).`);
      }
    };
    img.onerror = () => {
      setValidationState('invalid');
      setValidationMsg('⚠ Failed to load image at URL.');
    };
    img.src = url;
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
        Instagram-Ready Flyer Asset URL
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value, 'PORTRAIT_4_5');
          checkImage(e.target.value);
        }}
        placeholder="https://cdn.r2gservices.com/flyers/subterrane-4-5.jpg"
        className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-sm text-white focus:outline-none focus:border-[#d4af37]"
      />
      <div className="flex gap-2">
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-sky-400">
          4:5 Vertical (1080&times;1350)
        </span>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-sky-400">
          1:1 Square (1080&times;1080)
        </span>
      </div>
      {validationState !== 'idle' && (
        <p className={`text-xs font-mono mt-1 ${validationState === 'valid' ? 'text-emerald-400' : 'text-rose-400'}`}>
          {validationMsg}
        </p>
      )}
    </div>
  );
}

// ── NEXT.JS SERVER ACTIONS ──
/**
 * Server action to update event status and trigger dynamic routing invalidation
 */
export async function updateEventStatusAction(eventId: string, newStatus: 'DRAFT' | 'CONFIRMED' | 'PAST' | 'SOLD_OUT') {
  'use server';
  
  // In production, instantiate prisma:
  // const event = await prisma.event.update({
  //   where: { id: eventId },
  //   data: { status: newStatus }
  // });
  // revalidatePath('/admin');
  // revalidatePath('/events');
  // return { success: true, event };

  return { success: true, eventId, newStatus, timestamp: new Date().toISOString() };
}

export async function exportInquiriesCsvAction() {
  'use server';
  
  // In production:
  // const leads = await prisma.inquiry.findMany({ orderBy: { createdAt: 'desc' } });
  // return generateCsvBuffer(leads);
}
