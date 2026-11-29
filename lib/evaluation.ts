import type { SeasonEvent } from "@/data/events";
import { getEventEndDateTime } from "./datetime";

/**
 * نافذة التقييم لكل البرامج (قرار المشرفة 2026-10-31 — توقيت الرياض):
 * تفتح قبل نهاية البرنامج بـ15 دقيقة، ومحسوبة من وقت نهاية كل برنامج الفعلي
 * في data/events.ts (لا من ساعة جهاز الزائرة).
 * — تعديل بقرار المشرفة 2026-11-29: بعد الفتح لا تُغلق النافذة أبدًا — زر التقييم فعال دائمًا
 *   (لا تظهر نافذة «انتهت فترة تقييم هذا البرنامج» لأي برنامج)، وكان حد الإغلاق القديم
 *   (نهاية+60 دقيقة) مُلغى؛ وقيمة `end` صارت `Infinity` تعبيرًا عن ذلك.
 */

/** يفتح التقييم قبل نهاية البرنامج بـ15 دقيقة (نفس لحظة إغلاق التسجيل اعتمادًا). */
export const EVALUATION_OPEN_BEFORE_END_MS = 15 * 60 * 1000;

export function getEvaluationWindowBounds(event: SeasonEvent): { start: number; end: number } {
  const end = getEventEndDateTime(event);
  return {
    start: end - EVALUATION_OPEN_BEFORE_END_MS,
    end: Infinity, // لا نهاية للإغلاق — قرار المشرفة 2026-11-29 (كان: +60 دقيقة)
  };
}

export type EvaluationPhase = "before_window" | "open";

/**
 * الحالة الزمنية لنافذة التقييم — قبل (نهاية−15د) = قبل_النافذة، ومنها فما بعد = مفتوحة دائمًا
 * (لا حالة «انتهت» بعد قرار 2026-11-29).
 * لا تعتمد على وجود الرابط (غياب الرابط يعالجه التوقيع بنافذة «التقييم غير متاح حاليًا» في أي وقت).
 */
export function getEvaluationPhase(event: SeasonEvent, now: number): EvaluationPhase {
  const w = getEvaluationWindowBounds(event);
  if (now < w.start) return "before_window";
  return "open";
}
