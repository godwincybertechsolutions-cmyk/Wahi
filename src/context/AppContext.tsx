import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppScreen, LoanTier, StatementStatus, PaymentStatus, LoanDetails } from '../types';
import { calculateLoanDetails } from '../utils';
import { supabase } from '../supabaseClient';

interface AppContextType {
  // States
  userPhone: string;
  onboardingIndex: number;
  statementStatus: StatementStatus;
  uploadedFileName: string | null;
  pastedSmsText: string;
  loanDetails: LoanDetails;
  paymentStatus: PaymentStatus;
  stkPushSecondsLeft: number;
  systemTime: string;
  activeLoanId: string | null;
  activeProfileId: string | null;
  isLoading: boolean;

  // Actions
  setUserPhone: (phone: string) => void;
  setOnboardingIndex: (index: number) => void;
  setStatementStatus: (status: StatementStatus) => void;
  setUploadedFileName: (name: string | null) => void;
  setPastedSmsText: (text: string) => void;
  setLoanDetails: (details: LoanDetails) => void;
  setPaymentStatus: (status: PaymentStatus) => void;
  setStkPushSecondsLeft: (seconds: number) => void;
  
  // Database Interactions
  initializeSession: (phone: string) => Promise<void>;
  analyzeAndAppraise: (type: 'sms' | 'file', content: string, suggestedLimit: number) => Promise<void>;
  confirmLoanOffer: () => Promise<void>;
  submitPaymentPin: (mpesaPin: string) => Promise<void>;
  resetAllState: () => void;
  forceAppState: (changes: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Core Loanee Profile states
  const [userPhone, setPhoneState] = useState<string>(() => {
    return localStorage.getItem('wahi_user_phone') || '0722 890 123';
  });
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    return localStorage.getItem('wahi_profile_id') || null;
  });
  const [activeLoanId, setActiveLoanId] = useState<string | null>(() => {
    return localStorage.getItem('wahi_loan_id') || null;
  });

  // App Interface states
  const [onboardingIndex, setOnboardingIndex] = useState<number>(0);
  const [statementStatus, setStatementStatus] = useState<StatementStatus>(StatementStatus.NOT_UPLOADED);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [pastedSmsText, setPastedSmsText] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(PaymentStatus.IDLE);
  const [stkPushSecondsLeft, setStkPushSecondsLeft] = useState<number>(3);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [loanDetails, setLoanDetailsState] = useState<LoanDetails>(() => {
    const cachedDetails = localStorage.getItem('wahi_loan_details');
    return cachedDetails 
      ? JSON.parse(cachedDetails) 
      : calculateLoanDetails(LoanTier.MEDIUM, 8000);
  });

  const [systemTime, setSystemTime] = useState<string>('21:11');

  // Real-time status bar clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setSystemTime(`${hours}:${minutes}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 10000);
    return () => clearInterval(timer);
  }, []);

  // Save specific parameters to localStorage for reload safety
  useEffect(() => {
    localStorage.setItem('wahi_user_phone', userPhone);
  }, [userPhone]);

  useEffect(() => {
    if (activeProfileId) localStorage.setItem('wahi_profile_id', activeProfileId);
    else localStorage.removeItem('wahi_profile_id');
  }, [activeProfileId]);

  useEffect(() => {
    if (activeLoanId) localStorage.setItem('wahi_loan_id', activeLoanId);
    else localStorage.removeItem('wahi_loan_id');
  }, [activeLoanId]);

  useEffect(() => {
    localStorage.setItem('wahi_loan_details', JSON.stringify(loanDetails));
  }, [loanDetails]);

  // Set loan details wrapper
  const setLoanDetails = (details: LoanDetails) => {
    setLoanDetailsState(details);
  };

  const setUserPhone = (phone: string) => {
    setPhoneState(phone);
  };

  // 1. Fetch or create a profile in Supabase based on phone number
  const initializeSession = async (phone: string) => {
    setIsLoading(true);
    try {
      const cleanPhone = phone.trim();
      
      // Look up profile
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('phone_number', cleanPhone)
        .maybeSingle();

      let profileId = '';
      let approvedLimit = 8000;

      if (profile) {
        profileId = profile.id;
        approvedLimit = Number(profile.credit_limit);
        console.log('Session initialized: existing profile loaded.', profile);
      } else {
        // Create a new profile
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({ phone_number: cleanPhone, credit_limit: 8000 })
          .select()
          .single();

        if (newProfile) {
          profileId = newProfile.id;
          approvedLimit = Number(newProfile.credit_limit);
          console.log('Session initialized: new profile created.', newProfile);
        } else {
          console.error('Failed to create profile', createError);
        }
      }

      setActiveProfileId(profileId);
      
      // Update local limits in app state based on database limit
      let tier = LoanTier.MEDIUM;
      if (approvedLimit <= 4500) {
        tier = LoanTier.SMALL;
      } else if (approvedLimit >= 11000) {
        tier = LoanTier.LARGE;
      }
      setLoanDetails(calculateLoanDetails(tier, approvedLimit));

      // Fetch if they have any active loan
      if (profileId) {
        const { data: activeLoans } = await supabase
          .from('loans')
          .select('*')
          .eq('profile_id', profileId)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(1);

        if (activeLoans && activeLoans.length > 0) {
          const l = activeLoans[0];
          setActiveLoanId(l.id);
          setLoanDetails({
            tier: l.tier as LoanTier,
            principalAmount: Number(l.principal_amount),
            activationFee: Number(l.activation_fee),
            netDisbursed: Number(l.net_disbursed),
            interestRate: Number(l.interest_rate),
            repaymentPeriodDays: Number(l.repayment_period_days),
            dueDate: l.due_date,
            lateFee: Number(l.late_fee),
          });
          // Redirect straight to success if loan is already active
          navigate('/success');
        }
      }

    } catch (err) {
      console.error('Database Session error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Appraisal/Analysis statement upload
  const analyzeAndAppraise = async (type: 'sms' | 'file', content: string, suggestedLimit: number) => {
    setIsLoading(true);
    try {
      // Lazy load profile session if not already initialized
      let profileId = activeProfileId;
      if (!profileId) {
        const cleanPhone = userPhone.trim();
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('phone_number', cleanPhone)
          .maybeSingle();

        if (profile) {
          profileId = profile.id;
          setActiveProfileId(profileId);
        } else {
          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({ phone_number: cleanPhone, credit_limit: suggestedLimit })
            .select()
            .single();
          if (newProfile) {
            profileId = newProfile.id;
            setActiveProfileId(profileId);
          }
        }
      }

      if (!profileId) throw new Error('Loanee Profile session could not be established.');

      // Calculate details
      let tier = LoanTier.MEDIUM;
      if (suggestedLimit <= 4500) {
        tier = LoanTier.SMALL;
      } else if (suggestedLimit >= 11000) {
        tier = LoanTier.LARGE;
      }
      const details = calculateLoanDetails(tier, suggestedLimit);
      setLoanDetails(details);

      // Update credit limit in profile table
      await supabase
        .from('profiles')
        .update({ credit_limit: suggestedLimit })
        .eq('id', profileId);

      // Save appraisal statement to Supabase
      const reasons = [
        `Amount detected: KES ${suggestedLimit.toLocaleString()}`,
        `Transaction type: ${type === 'sms' ? 'Pasted SMS statement text' : 'Uploaded PDF file statement'}`,
        `Risk assessment score: ${suggestedLimit >= 11000 ? '92%' : suggestedLimit >= 5000 ? '84%' : '78%'}`
      ];

      await supabase
        .from('statements')
        .insert({
          profile_id: profileId,
          statement_type: type,
          content: content,
          suggested_limit: suggestedLimit,
          tier: tier,
          confidence: suggestedLimit >= 11000 ? 0.92 : suggestedLimit >= 5000 ? 0.84 : 0.78,
          reasons: reasons
        });

      console.log('Appraisal saved to database.');
    } catch (err) {
      console.error('Database Appraisal error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Confirm loan offer and create database record
  const confirmLoanOffer = async () => {
    setIsLoading(true);
    try {
      let profileId = activeProfileId;
      if (!profileId) throw new Error('Active profile not initialized.');

      // Mark any prior pending_activation loans as defaulted/cancelled
      await supabase
        .from('loans')
        .delete()
        .eq('profile_id', profileId)
        .eq('status', 'pending_activation');

      // Create a new loan record
      const { data: newLoan, error } = await supabase
        .from('loans')
        .insert({
          profile_id: profileId,
          tier: loanDetails.tier,
          principal_amount: loanDetails.principalAmount,
          activation_fee: loanDetails.activationFee,
          net_disbursed: loanDetails.netDisbursed,
          interest_rate: loanDetails.interestRate,
          repayment_period_days: loanDetails.repaymentPeriodDays,
          due_date: loanDetails.dueDate,
          late_fee: loanDetails.lateFee,
          status: 'pending_activation'
        })
        .select()
        .single();

      if (newLoan) {
        setActiveLoanId(newLoan.id);
        console.log('Pending Loan created in database:', newLoan);
      } else {
        console.error('Failed to create pending loan', error);
      }
    } catch (err) {
      console.error('Database Loan offer creation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to poll Supabase for payment success webhook callback
  const startPollingActiveLoan = (targetLoanId: string) => {
    if (!targetLoanId) return;
    
    console.log('Polling started for loan:', targetLoanId);
    setPaymentStatus(PaymentStatus.WAITING_FOR_PROMPT);

    const interval = setInterval(async () => {
      try {
        const { data: loan } = await supabase
          .from('loans')
          .select('status')
          .eq('id', targetLoanId)
          .maybeSingle();

        if (loan && loan.status === 'active') {
          clearInterval(interval);
          console.log('Payment confirmation webhook callback resolved! Loan status set to active.');
          setPaymentStatus(PaymentStatus.PAID);
          
          setTimeout(() => {
            setPaymentStatus(PaymentStatus.DISBURSING);
            setTimeout(() => {
              navigate('/success');
            }, 2000);
          }, 1500);
        }
      } catch (err) {
        console.error('Error polling loan status:', err);
      }
    }, 2000);

    // Stop polling after 90 seconds (timeout fallback to prevent leaks)
    setTimeout(() => {
      clearInterval(interval);
    }, 90000);
  };

  // 4. Submit Payment Pin (M-Pesa STK Simulator)
  const submitPaymentPin = async (mpesaPin: string) => {
    setIsLoading(true);
    try {
      if (!activeLoanId) throw new Error('Active Loan ID is required.');
      
      const response = await fetch('/api/simulate-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phoneNumber: userPhone,
          loanId: activeLoanId
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Failed to trigger payment: ${errText}`);
      }

      const resData = await response.json();
      console.log('Payment process initiated:', resData);

      // Start polling the DB for Safaricom Callback update
      startPollingActiveLoan(activeLoanId);

      // If we are in simulated mode, auto-simulate the webhook callback after 2 seconds
      if (resData.message && resData.message.includes('Simulation')) {
        setTimeout(async () => {
          try {
            await fetch('/api/simulate-callback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                loanId: activeLoanId,
                phoneNumber: userPhone,
                amount: loanDetails.activationFee
              })
            });
            console.log('Sandbox auto-callback simulated.');
          } catch (callbackErr) {
            console.error('Could not simulate webhook callback:', callbackErr);
          }
        }, 2000);
      }

    } catch (err) {
      console.error('STK push trigger error:', err);
      setPaymentStatus(PaymentStatus.IDLE);
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Reset whole state
  const resetAllState = () => {
    setStatementStatus(StatementStatus.NOT_UPLOADED);
    setUploadedFileName(null);
    setPastedSmsText('');
    setPaymentStatus(PaymentStatus.IDLE);
    setStkPushSecondsLeft(3);
    setLoanDetails(calculateLoanDetails(LoanTier.MEDIUM, 8000));
    setActiveLoanId(null);
    localStorage.removeItem('wahi_loan_id');
    localStorage.removeItem('wahi_loan_details');
    navigate('/');
  };

  // 6. Force applet sandbox states
  const forceAppState = (changes: any) => {
    if (changes.paymentStatus !== undefined) setPaymentStatus(changes.paymentStatus);
    if (changes.statementStatus !== undefined) setStatementStatus(changes.statementStatus);
    if (changes.pastedSmsText !== undefined) setPastedSmsText(changes.pastedSmsText);
    if (changes.stkPushSecondsLeft !== undefined) setStkPushSecondsLeft(changes.stkPushSecondsLeft);
    if (changes.loanDetails !== undefined) setLoanDetails(changes.loanDetails);
  };

  return (
    <AppContext.Provider
      value={{
        userPhone,
        onboardingIndex,
        statementStatus,
        uploadedFileName,
        pastedSmsText,
        loanDetails,
        paymentStatus,
        stkPushSecondsLeft,
        systemTime,
        activeLoanId,
        activeProfileId,
        isLoading,
        setUserPhone,
        setOnboardingIndex,
        setStatementStatus,
        setUploadedFileName,
        setPastedSmsText,
        setLoanDetails,
        setPaymentStatus,
        setStkPushSecondsLeft,
        initializeSession,
        analyzeAndAppraise,
        confirmLoanOffer,
        submitPaymentPin,
        resetAllState,
        forceAppState
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
