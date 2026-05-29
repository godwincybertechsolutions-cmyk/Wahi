export enum AppScreen {
  SPLASH = 'SPLASH',
  ONBOARDING = 'ONBOARDING',
  STATEMENT_UPLOAD = 'STATEMENT_UPLOAD',
  LOAN_OFFER = 'LOAN_OFFER',
  PAYMENT = 'PAYMENT',
  SUCCESS = 'SUCCESS'
}

export enum LoanTier {
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE'
}

export enum StatementStatus {
  NOT_UPLOADED = 'NOT_UPLOADED',
  UPLOADING = 'UPLOADING',
  ANALYZED = 'ANALYZED'
}

export enum PaymentStatus {
  IDLE = 'IDLE',
  WAITING_FOR_PROMPT = 'WAITING_FOR_PROMPT',
  PAID = 'PAID',
  DISBURSING = 'DISBURSING'
}

export interface LoanDetails {
  tier: LoanTier;
  principalAmount: number;
  activationFee: number;
  netDisbursed: number;
  interestRate: number;
  repaymentPeriodDays: number;
  dueDate: string;
  lateFee: number;
}

export interface AppState {
  currentScreen: AppScreen;
  onboardingIndex: number;
  userPhone: string;
  statementStatus: StatementStatus;
  uploadedFileName: string | null;
  pastedSmsText: string;
  loanDetails: LoanDetails;
  paymentStatus: PaymentStatus;
  stkPushSecondsLeft: number;
}
