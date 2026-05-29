import { LoanTier, LoanDetails } from './types';

export function formatKES(amount: number): string {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatPhoneNumber(phone: string): string {
  // Normalize to digits
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length >= 9) {
    const last9 = cleaned.slice(-9);
    return `0${last9.slice(0, 3)} ${last9.slice(3, 6)} ${last9.slice(6)}`;
  }
  return phone;
}

export function getTierLimits(tier: LoanTier): { min: number; max: number; default: number; periodDays: number; interestRate: number; lateFee: number } {
  switch (tier) {
    case LoanTier.SMALL:
      return {
        min: 1500,
        max: 4500,
        default: 3000,
        periodDays: 14,
        interestRate: 0.05, // 5% flat fee
        lateFee: 200
      };
    case LoanTier.MEDIUM:
      return {
        min: 5000,
        max: 10000,
        default: 8000,
        periodDays: 30,
        interestRate: 0.08, // 8% flat fee
        lateFee: 500
      };
    case LoanTier.LARGE:
      return {
        min: 11000,
        max: 25000,
        default: 15000,
        periodDays: 45,
        interestRate: 0.12, // 12% flat fee
        lateFee: 1000
      };
  }
}

export function calculateLoanDetails(tier: LoanTier, amount: number): LoanDetails {
  const limits = getTierLimits(tier);
  const principal = Math.max(limits.min, Math.min(limits.max, amount));
  const activationFee = Math.round(principal * 0.10); // Standard 10% activation fee
  const netDisbursed = principal - activationFee;
  
  // Calculate future due date
  const now = new Date();
  now.setDate(now.getDate() + limits.periodDays);
  const options: Intl.DateTimeFormatOptions = { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  };
  const dueDateStr = now.toLocaleDateString('en-KE', options);

  return {
    tier,
    principalAmount: principal,
    activationFee,
    netDisbursed,
    interestRate: limits.interestRate,
    repaymentPeriodDays: limits.periodDays,
    dueDate: dueDateStr,
    lateFee: limits.lateFee
  };
}

export const SAMPLE_MPESA_SMS = [
  {
    id: 'receive_1',
    label: 'M-Pesa Salary Credit',
    text: 'PKO9UIE23K Confirmed. You have received KES 45,000.00 from WAHI SOLUTIONS LTD on 15/5/26 at 9:15 AM. New M-PESA balance is KES 48,250.00. Transaction cost KES 0.00.'
  },
  {
    id: 'receive_2',
    label: 'M-Pesa Peer Deposit',
    text: 'PKM4TRE84A Confirmed. You have received KES 12,000.00 from PETER NDWIGA on 10/5/26 at 5:30 PM. New M-PESA balance is KES 15,120.00. Transaction cost KES 0.00.'
  },
  {
    id: 'pay_utility',
    label: 'Utility Payment Receipt',
    text: 'PKB2YTR65S Confirmed. KES 3,450.00 paid to KPLC LIGHTING. on 8/5/26 at 11:24 AM. New M-PESA balance is KES 3,120.00. Transaction cost KES 23.00.'
  }
];
