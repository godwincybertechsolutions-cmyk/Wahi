const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
dotenv.config();

// Initialize Supabase Client
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
const isRealSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL');

const supabase = isRealSupabase ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Safaricom Daraja API Setup
const mpesaEnv = process.env.MPESA_ENV || 'sandbox';
const consumerKey = process.env.MPESA_CONSUMER_KEY;
const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
const shortCode = process.env.MPESA_SHORTCODE || '174379';
const passKey = process.env.MPESA_PASSKEY || 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919';
const callbackUrl = process.env.MPESA_CALLBACK_URL || 'https://your-domain.ngrok-free.app/api/mpesa-callback';

const b2cShortcode = process.env.MPESA_B2C_SHORTCODE || '600000';
const initiatorName = process.env.MPESA_INITIATOR_NAME || 'testapi';
const securityCredential = process.env.MPESA_SECURITY_CREDENTIAL || 'YOUR_B2C_SECURITY_CREDENTIAL';

const darajaBaseUrl = mpesaEnv === 'production' 
  ? 'https://api.safaricom.co.ke' 
  : 'https://sandbox.safaricom.co.ke';

const isRealMpesa = !!(consumerKey && consumerSecret && consumerKey !== 'YOUR_CONSUMER_KEY');

if (supabase) {
  console.log('Server: Connected to Supabase Cloud Database');
} else {
  console.log('Server: Running in Local Simulation Mode for database');
}

if (isRealMpesa) {
  console.log(`Server: Safaricom Daraja API Connected (${mpesaEnv.toUpperCase()} Mode)`);
} else {
  console.log('Server: Running in Local Simulation Mode for M-Pesa transactions');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'dist')));

// -------------------------------------------------------------
// HELPER FUNCTIONS FOR SAFARICOM DARAJA API
// -------------------------------------------------------------

// Format phone number to 2547XXXXXXXX or 2541XXXXXXXX
function formatMpesaPhoneNumber(phone) {
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '254' + cleaned.substring(1);
  } else if (cleaned.startsWith('7') || cleaned.startsWith('1')) {
    cleaned = '254' + cleaned;
  } else if (cleaned.length === 9) {
    cleaned = '254' + cleaned;
  }
  return cleaned;
}

// Generate M-Pesa Access Token
async function getMpesaAccessToken() {
  if (!isRealMpesa) return 'mock_access_token_123';
  
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  try {
    const response = await fetch(`${darajaBaseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Daraja Auth token retrieval failed: ${errorText}`);
    }

    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error('M-Pesa Access Token error:', error);
    throw error;
  }
}

// -------------------------------------------------------------
// Express API Routes
// -------------------------------------------------------------

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    database: supabase ? 'SUPABASE_CONNECTED' : 'LOCAL_SIMULATOR',
    mpesa: isRealMpesa ? `DARAJA_${mpesaEnv.toUpperCase()}_CONNECTED` : 'LOCAL_SIMULATOR',
    timestamp: new Date().toISOString() 
  });
});

// Loan Analysis Endpoint
app.post('/api/analyze-loan', async (req, res) => {
  try {
    const { smsText, phoneNumber } = req.body;

    if (!smsText) {
      return res.status(400).json({ error: 'SMS text is required' });
    }

    const analysisResult = analyzeLoanFromSMS(smsText);

    // Save to Supabase if connected
    if (supabase) {
      try {
        const phone = phoneNumber || '0722 890 123';
        let profileId;
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('phone_number', phone)
          .maybeSingle();

        if (profile) {
          profileId = profile.id;
          await supabase
            .from('profiles')
            .update({ credit_limit: analysisResult.suggestedLimit })
            .eq('id', profileId);
        } else {
          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({ phone_number: phone, credit_limit: analysisResult.suggestedLimit })
            .select()
            .single();
          if (newProfile) profileId = newProfile.id;
        }

        if (profileId) {
          await supabase
            .from('statements')
            .insert({
              profile_id: profileId,
              statement_type: 'sms',
              content: smsText,
              suggested_limit: analysisResult.suggestedLimit,
              tier: analysisResult.tier,
              confidence: analysisResult.confidence,
              reasons: analysisResult.reasons
            });
        }
      } catch (dbErr) {
        console.error('Database log error in /api/analyze-loan:', dbErr);
      }
    }

    res.json({
      success: true,
      data: analysisResult
    });
  } catch (error) {
    console.error('Loan analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Loan Creation Endpoint
app.post('/api/create-loan', async (req, res) => {
  try {
    const { tier, amount, phoneNumber } = req.body;

    if (!tier || !amount) {
      return res.status(400).json({ error: 'Tier and amount are required' });
    }

    const validTiers = ['SMALL', 'MEDIUM', 'LARGE'];
    if (!validTiers.includes(tier)) {
      return res.status(400).json({ error: 'Invalid loan tier' });
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'Invalid loan amount' });
    }

    const loanDetails = createLoanDetails(tier, amount);

    // Save to Supabase if connected
    if (supabase && phoneNumber) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('phone_number', phoneNumber)
          .maybeSingle();

        if (profile) {
          await supabase
            .from('loans')
            .delete()
            .eq('profile_id', profile.id)
            .eq('status', 'pending_activation');

          await supabase
            .from('loans')
            .insert({
              profile_id: profile.id,
              tier: loanDetails.tier,
              principal_amount: loanDetails.principalAmount,
              activation_fee: loanDetails.activationFee,
              net_disbursed: loanDetails.netDisbursed,
              interest_rate: loanDetails.interestRate,
              repayment_period_days: loanDetails.repaymentPeriodDays,
              due_date: loanDetails.dueDate,
              late_fee: loanDetails.lateFee,
              status: 'pending_activation'
            });
        }
      } catch (dbErr) {
        console.error('Database log error in /api/create-loan:', dbErr);
      }
    }

    res.json({
      success: true,
      data: loanDetails
    });
  } catch (error) {
    console.error('Loan creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Payment Initiation (STK Push trigger)
app.post('/api/simulate-payment', async (req, res) => {
  try {
    const { phoneNumber, loanId } = req.body;

    if (!phoneNumber || !loanId) {
      return res.status(400).json({ error: 'Phone number and loan ID are required' });
    }

    const mpesaPhone = formatMpesaPhoneNumber(phoneNumber);

    let dbLoan = null;
    if (supabase) {
      const { data: loan } = await supabase.from('loans').select('*').eq('id', loanId).single();
      dbLoan = loan;
    }

    // Default Activation Fee if no DB available
    const activationFee = dbLoan ? Number(dbLoan.activation_fee) : 800;

    console.log(`Payment Initiation requested for ${mpesaPhone}, loan ${loanId}, fee ${activationFee}`);

    if (isRealMpesa) {
      try {
        const accessToken = await getMpesaAccessToken();
        const now = new Date();
        const timestamp = now.getFullYear() +
          String(now.getMonth() + 1).padStart(2, '0') +
          String(now.getDate()).padStart(2, '0') +
          String(now.getHours()).padStart(2, '0') +
          String(now.getMinutes()).padStart(2, '0') +
          String(now.getSeconds()).padStart(2, '0');

        const password = Buffer.from(shortCode + passKey + timestamp).toString('base64');

        const stkPayload = {
          BusinessShortCode: shortCode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: 'CustomerPayBillOnline',
          Amount: activationFee,
          PartyA: mpesaPhone,
          PartyB: shortCode,
          PhoneNumber: mpesaPhone,
          CallBackURL: callbackUrl,
          AccountReference: loanId.substring(0, 12), // Keep reference identifier brief
          TransactionDesc: 'Wahi Loan Activation Fee'
        };

        const response = await fetch(`${darajaBaseUrl}/mpesa/stkpush/v1/processrequest`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(stkPayload)
        });

        if (!response.ok) {
          const errorMsg = await response.text();
          throw new Error(`STK Push process request failed: ${errorMsg}`);
        }

        const data = await response.json();
        console.log('Safaricom STK response:', data);

        return res.json({
          success: true,
          message: 'STK Push triggered successfully. Enter PIN on your phone.',
          darajaResponse: data
        });
      } catch (err) {
        console.error('Safaricom Daraja API STK push error:', err);
        return res.status(500).json({ error: `Daraja API Error: ${err.message}` });
      }
    } else {
      // In Mock Mode, return success immediately and tell the user they can simulate PIN locally
      return res.json({
        success: true,
        message: 'Simulation: STK push triggered successfully (Local sandbox mode)',
        mockTransaction: {
          transactionId: `MP${Date.now()}${Math.floor(Math.random() * 1000)}`,
          phoneNumber: phoneNumber,
          amount: activationFee,
          status: 'SUCCESS'
        }
      });
    }
  } catch (error) {
    console.error('Payment simulation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// -------------------------------------------------------------
// DARAJA WEBHOOK CALLBAK RECEIVER
// -------------------------------------------------------------
app.post('/api/mpesa-callback', async (req, res) => {
  try {
    const callbackData = req.body.Body.stkCallback;
    console.log('M-Pesa Webhook Callback received:', JSON.stringify(callbackData, null, 2));

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } = callbackData;

    if (ResultCode === 0) {
      // Payment Successful!
      const metadata = callbackData.CallbackMetadata.Item;
      const amount = metadata.find(item => item.Name === 'Amount')?.Value;
      const mpesaReceiptNumber = metadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
      const phoneNumber = metadata.find(item => item.Name === 'PhoneNumber')?.Value;

      console.log(`Payment confirmed: Receipt ${mpesaReceiptNumber}, Amount ${amount}, Phone ${phoneNumber}`);

      if (supabase) {
        // Find profile matching phone
        const formattedPhone = '0' + String(phoneNumber).substring(3);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('phone_number', formattedPhone)
          .maybeSingle();

        if (profile) {
          // Find the latest pending activation loan
          const { data: activeLoans } = await supabase
            .from('loans')
            .select('*')
            .eq('profile_id', profile.id)
            .eq('status', 'pending_activation')
            .order('created_at', { ascending: false })
            .limit(1);

          if (activeLoans && activeLoans.length > 0) {
            const dbLoan = activeLoans[0];

            // Insert payment receipt log
            await supabase
              .from('payments')
              .insert({
                loan_id: dbLoan.id,
                profile_id: profile.id,
                transaction_id: mpesaReceiptNumber,
                amount: amount,
                phone_number: formattedPhone,
                payment_type: 'activation_fee',
                status: 'SUCCESS'
              });

            // Update loan status to active (Meaning it's fully activated and ready!)
            await supabase
              .from('loans')
              .update({ status: 'active' })
              .eq('id', dbLoan.id);

            console.log(`Loan ${dbLoan.id} activated in DB.`);

            // Trigger actual M-Pesa B2C disbursement now!
            await disburseNetLoanB2C(dbLoan.id, profile.id, formattedPhone, Number(dbLoan.net_disbursed));
          }
        }
      }
    } else {
      console.warn(`Payment failed or cancelled by user. ResultCode: ${ResultCode}, Description: ${ResultDesc}`);
    }

    res.json({ ResultCode: 0, ResultDesc: 'Callback processed successfully' });
  } catch (err) {
    console.error('Error handling mpesa callback webhook:', err);
    res.status(500).json({ ResultCode: 1, ResultDesc: 'Internal callback processing error' });
  }
});

// Helper B2C Disbursement Request
async function disburseNetLoanB2C(loanId, profileId, phoneNumber, amount) {
  const mpesaPhone = formatMpesaPhoneNumber(phoneNumber);
  console.log(`Triggering Safaricom B2C Disbursement for Loan ${loanId} to ${mpesaPhone} for KES ${amount}`);

  if (isRealMpesa) {
    try {
      const accessToken = await getMpesaAccessToken();
      const b2cPayload = {
        InitiatorName: initiatorName,
        SecurityCredential: securityCredential,
        CommandID: 'BusinessPayment', // standard peer business disburse CommandID
        Amount: amount,
        PartyA: b2cShortcode,
        PartyB: mpesaPhone,
        Remarks: `Wahi Loan Disbursement ID ${loanId.substring(0, 8)}`,
        QueueTimeOutURL: callbackUrl,
        ResultURL: callbackUrl,
        Occasion: 'LoanDisbursement'
      };

      const response = await fetch(`${darajaBaseUrl}/mpesa/b2c/v1/paymentrequest`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(b2cPayload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Safaricom B2C request failed: ${errorText}`);
      }

      const data = await response.json();
      console.log('Safaricom B2C response:', data);
    } catch (err) {
      console.error('B2C Safaricom API transfer failed:', err);
    }
  } else {
    console.log('M-Pesa B2C Simulation: Loan disbursements verified locally.');
  }
}

// Webhook simulation sandbox endpoint for testing callbacks without public IPs
app.post('/api/simulate-callback', async (req, res) => {
  try {
    const { loanId, phoneNumber, amount } = req.body;
    if (!loanId || !phoneNumber) {
      return res.status(400).json({ error: 'loanId and phoneNumber are required' });
    }

    const payAmount = amount || 800;
    const mockMpesaReceipt = `MP${Date.now()}${Math.floor(Math.random() * 100)}`;
    const formatPhone = formatMpesaPhoneNumber(phoneNumber);

    const mockCallbackPayload = {
      Body: {
        stkCallback: {
          MerchantRequestID: `MR_${Date.now()}`,
          CheckoutRequestID: `WS_${Date.now()}`,
          ResultCode: 0,
          ResultDesc: 'The service request is processed successfully.',
          CallbackMetadata: {
            Item: [
              { Name: 'Amount', Value: payAmount },
              { Name: 'MpesaReceiptNumber', Value: mockMpesaReceipt },
              { Name: 'Balance', Value: 0 },
              { Name: 'TransactionDate', Value: Date.now() },
              { Name: 'PhoneNumber', Value: Number(formatPhone) }
            ]
          }
        }
      }
    };

    // Forward to callback url internally
    const callbackResponse = await fetch(`http://localhost:${PORT}/api/mpesa-callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(mockCallbackPayload)
    });

    const data = await callbackResponse.json();
    res.json({
      success: true,
      message: 'Sandbox callback simulation triggered.',
      response: data
    });
  } catch (error) {
    console.error('Simulator callback trigger failed:', error);
    res.status(500).json({ error: 'Simulator endpoint error' });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Helper functions
function analyzeLoanFromSMS(smsText) {
  const lowerText = smsText.toLowerCase();
  const amountMatch = smsText.match(/KES\s*([\d,]+\.?\d*)/i);
  let amount = 8000; // default

  if (amountMatch) {
    amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  }

  let tier = 'MEDIUM';
  let confidence = 0.7;

  if (amount <= 4500) {
    tier = 'SMALL';
    confidence = 0.8;
  } else if (amount >= 11000) {
    tier = 'LARGE';
    confidence = 0.85;
  }

  if (lowerText.includes('salary') || lowerText.includes('credit')) {
    confidence = Math.min(0.95, confidence + 0.1);
  }

  if (lowerText.includes('loan') || lowerText.includes('borrow')) {
    confidence = Math.min(0.9, confidence + 0.05);
  }

  return {
    suggestedLimit: amount,
    tier: tier,
    confidence: confidence,
    reasons: [
      `Amount detected: KES ${amount.toLocaleString()}`,
      `Transaction type: ${lowerText.includes('salary') ? 'Salary credit' : lowerText.includes('deposit') ? 'Peer deposit' : 'Other transaction'}`,
      `Risk assessment: ${confidence >= 0.8 ? 'Low' : confidence >= 0.6 ? 'Medium' : 'High'}`
    ]
  };
}

function createLoanDetails(tier, amount) {
  const limits = getTierLimits(tier);
  const principal = Math.max(limits.min, Math.min(limits.max, amount));
  const activationFee = Math.round(principal * 0.10); // Standard 10% activation fee
  const netDisbursed = principal - activationFee;

  const now = new Date();
  now.setDate(now.getDate() + limits.periodDays);
  const options = {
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

function getTierLimits(tier) {
  switch (tier) {
    case 'SMALL':
      return {
        min: 1500,
        max: 4500,
        default: 3000,
        periodDays: 14,
        interestRate: 0.05,
        lateFee: 200
      };
    case 'MEDIUM':
      return {
        min: 5000,
        max: 10000,
        default: 8000,
        periodDays: 30,
        interestRate: 0.08,
        lateFee: 500
      };
    case 'LARGE':
      return {
        min: 11000,
        max: 25000,
        default: 15000,
        periodDays: 45,
        interestRate: 0.12,
        lateFee: 1000
      };
    default:
      throw new Error('Invalid tier');
  }
}

function simulateMpesaPayment(phoneNumber, loanId) {
  return {
    transactionId: `MP${Date.now()}${Math.floor(Math.random() * 1000)}`,
    phoneNumber: phoneNumber,
    amount: Math.floor(Math.random() * 10000) + 1000,
    status: 'SUCCESS',
    timestamp: new Date().toISOString(),
    message: 'Payment simulated successfully'
  };
}