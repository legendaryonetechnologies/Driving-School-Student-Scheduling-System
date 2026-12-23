import type { CourseEnrolment, LessonCreditTransaction } from '@/types/models';

export interface CreditBalanceSummary {
  opening: number;
  purchased: number;
  totalEntitled: number;
  reserved: number;
  consumed: number;
  noShowCharged: number;
  refundedOrExpired: number;
  available: number;
}

/**
 * Deterministic lesson credit ledger calculation.
 * Never returns negative available credits unless there is an explicit data error.
 */
export function computeCreditBalance(
  enrolment: CourseEnrolment,
  transactions: LessonCreditTransaction[],
  creditType: 'practical' | 'theory' | 'assessment' = 'practical'
): CreditBalanceSummary {
  const relevant = transactions.filter(
    (t) => t.enrolmentId === enrolment.id && t.creditType === creditType
  );

  let opening =
    creditType === 'practical'
      ? enrolment.includedPracticalCredits
      : creditType === 'theory'
        ? enrolment.includedTheoryCredits
        : enrolment.includedAssessmentCredits;
  let purchased = creditType === 'practical' ? enrolment.additionalPracticalCredits : 0;
  let reserved = 0;
  let consumed = 0;
  let noShowCharged = 0;
  let refundedOrExpired = 0;

  if (relevant.length > 0) {
    opening = 0;
    purchased = 0;
    for (const tx of relevant) {
      switch (tx.kind) {
        case 'opening':
          opening += tx.quantity;
          break;
        case 'purchased':
          purchased += tx.quantity;
          break;
        case 'reserved':
          reserved += Math.abs(tx.quantity);
          break;
        case 'released':
          reserved = Math.max(0, reserved - Math.abs(tx.quantity));
          break;
        case 'consumed':
          consumed += Math.abs(tx.quantity);
          break;
        case 'no_show_charge':
          noShowCharged += Math.abs(tx.quantity);
          break;
        case 'refunded':
        case 'expired':
          refundedOrExpired += Math.abs(tx.quantity);
          break;
        case 'adjustment':
          purchased += tx.quantity;
          break;
      }
    }
  }

  const totalEntitled = opening + purchased;
  const available = Math.max(0, totalEntitled - reserved - consumed - noShowCharged - refundedOrExpired);

  return {
    opening,
    purchased,
    totalEntitled,
    reserved,
    consumed,
    noShowCharged,
    refundedOrExpired,
    available,
  };
}
