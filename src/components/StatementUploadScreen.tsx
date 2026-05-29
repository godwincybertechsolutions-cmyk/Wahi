import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, MessageSquareCode, FileText, CheckCircle2, Copy, Check, FileUp, Shield, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatementStatus } from '../types';
import { SAMPLE_MPESA_SMS } from '../utils';
import { useApp } from '../context/AppContext';

export default function StatementUploadScreen() {
  const navigate = useNavigate();
  const {
    pastedSmsText,
    setPastedSmsText,
    statementStatus,
    setStatementStatus,
    uploadedFileName,
    setUploadedFileName,
    analyzeAndAppraise
  } = useApp();

  const [activeTab, setActiveTab] = useState<'sms' | 'file'>('sms');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopyShortcode = () => {
    navigator.clipboard.writeText('22444');
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const simulateFileUpload = (fileName: string) => {
    setStatementStatus(StatementStatus.UPLOADING);
    setUploadedFileName(fileName);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setStatementStatus(StatementStatus.ANALYZED);
          }, 450);
          return 100;
        }
        return prev + 10;
      });
    }, 120);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateFileUpload(e.target.files[0].name);
    }
  };

  const handleOnDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleOnDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateFileUpload(e.dataTransfer.files[0].name);
    }
  };

  const handleQuickPasteSms = (smsText: string) => {
    setPastedSmsText(smsText);
    setStatementStatus(StatementStatus.ANALYZED);
    setUploadedFileName(null);
  };

  const triggerAnalysis = () => {
    setStatementStatus(StatementStatus.UPLOADING);
    setUploadProgress(0);

    // Simulate short deep analysis
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(async () => {
            setStatementStatus(StatementStatus.ANALYZED);
            
            // Determine a dynamic suggested loan limit based on paste keywords
            let finalLimit = 8000; // default
            const lowKeyWords = ['KPLC', 'cost KES 23', 'balance is KES 3,120'];
            const highKeywords = ['KES 45,000', 'WAHI SOLUTIONS', 'balance is KES 48,250'];
            
            const textToTest = pastedSmsText || (uploadedFileName || '');
            if (highKeywords.some(kw => textToTest.includes(kw))) {
              finalLimit = 22000; // High limit
            } else if (lowKeyWords.some(kw => textToTest.includes(kw))) {
              finalLimit = 3500; // Low limit
            } else if (textToTest.includes('12,000')) {
              finalLimit = 12000;
            }
            
            const type = activeTab;
            const content = type === 'sms' ? pastedSmsText : (uploadedFileName || 'simulated_file.pdf');
            
            await analyzeAndAppraise(type, content, finalLimit);
            navigate('/offer');
          }, 300);
          return 100;
        }
        return prev + 20;
      });
    }, 100);
  };

  return (
    <div className="flex flex-col justify-between w-full h-full bg-slate-50 overflow-y-auto no-scrollbar font-sans">
      <div className="p-6 space-y-6">
        {/* Title Header */}
        <div className="space-y-1.5 text-center mt-2">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Upload M-Pesa statement
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Analyze last 3–6 months for high loan limits. Fully encrypted & secured.
          </p>
        </div>

        {/* Dynamic Security Badge */}
        <div className="flex items-center space-x-2.5 p-3 rounded-2xl bg-teal-50 border border-teal-100/70 text-teal-800">
          <Shield className="w-5 h-5 text-[#006853] shrink-0" />
          <span className="text-[11px] font-medium leading-tight">
            Bank-grade SSL encryption. Wahi deletes temporary statement logs immediately after appraisal.
          </span>
        </div>

        {/* Options Tab Container */}
        <div className="flex p-1 bg-slate-200/70 rounded-xl space-x-1">
          <button
            onClick={() => {
              setActiveTab('sms');
              setStatementStatus(StatementStatus.NOT_UPLOADED);
            }}
            id="tab-sms-btn"
            className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
              activeTab === 'sms'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Forward M-Pesa SMS
          </button>
          <button
            onClick={() => {
              setActiveTab('file');
              setStatementStatus(StatementStatus.NOT_UPLOADED);
            }}
            id="tab-file-btn"
            className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
              activeTab === 'file'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'image-dropzone-tab text-slate-600 hover:text-slate-950'
            }`}
          >
            Upload PDF/Screenshot
          </button>
        </div>

        {/* Tab Detail Contents */}
        <AnimatePresence mode="wait">
          {activeTab === 'sms' ? (
            <motion.div
              key="sms-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Shortcode auto-copy section */}
              <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                      STEP 1: AUTO-COPY NUMBER
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 mt-0.5">
                      Forward M-Pesa logs to 22444
                    </h3>
                  </div>
                  <button
                    onClick={handleCopyShortcode}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedNumber ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-500 font-normal leading-relaxed">
                  You can forward your latest salary credit or purchase notifications to our shortcode, or paste below to fast-track evaluation.
                </p>
              </div>

              {/* Textarea for pasting SMS */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Paste copied SMS text:
                </label>
                <div className="relative">
                  <textarea
                    value={pastedSmsText}
                    onChange={(e) => {
                      setPastedSmsText(e.target.value);
                      setStatementStatus(
                        e.target.value.length > 20
                          ? StatementStatus.ANALYZED
                          : StatementStatus.NOT_UPLOADED
                      );
                    }}
                    placeholder="E.g. PKB2YTR65S Confirmed. You received KES 12,000.00..."
                    rows={4}
                    className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-xs font-mono shadow-inner focus:outline-none focus:ring-2 focus:ring-[#006853] text-slate-700"
                  />
                  {pastedSmsText && (
                    <button
                      onClick={() => {
                        setPastedSmsText('');
                        setStatementStatus(StatementStatus.NOT_UPLOADED);
                      }}
                      className="absolute bottom-3 right-3 text-[10px] font-bold text-red-600 hover:text-red-700 px-2 py-1 rounded bg-red-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Sample simulation buttons */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  💡 Use instant SMS templates below:
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {SAMPLE_MPESA_SMS.map((sms) => (
                    <button
                      key={sms.id}
                      onClick={() => handleQuickPasteSms(sms.text)}
                      className="flex items-center justify-between p-2.5 bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-150 rounded-xl text-left transition-all group"
                    >
                      <div className="flex items-center space-x-2">
                        <MessageSquareCode className="w-4 h-4 text-[#006853] group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-bold text-slate-800">{sms.label}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 group-hover:text-[#006853]">
                        Paste SMS
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="file-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* File uploading dropzone */}
              <div
                onDragOver={handleOnDragOver}
                onDrop={handleOnDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  uploadedFileName
                    ? 'border-emerald-500 bg-emerald-50/20'
                    : 'border-slate-300 hover:border-[#006853] bg-white '
                }`}
              >
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-500 mb-3 group-hover:bg-slate-200">
                  {uploadedFileName ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <FileUp className="w-6 h-6 text-slate-500" />
                  )}
                </div>

                {uploadedFileName ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-800">{uploadedFileName}</p>
                    <p className="text-[10px] text-slate-500">File attached successfully</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800">Tap to upload or drag & drop</p>
                    <p className="text-[10px] text-slate-400">PDF, JPG, or PNG containing M-Pesa logs</p>
                  </div>
                )}
              </div>

              {/* Small fast simulation pills */}
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => simulateFileUpload('M_PESA_Statement_May.pdf')}
                  className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-[11px] font-bold text-slate-700 shadow-sm"
                >
                  Simulate May_PDF 📄
                </button>
                <button
                  type="button"
                  onClick={() => simulateFileUpload('Screenshot_statement.jpg')}
                  className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-[11px] font-bold text-slate-700 shadow-sm"
                >
                  Simulate Screenshot 📷
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Realtime progress tracker */}
        <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Appraisal status</span>
            <span
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                statementStatus === StatementStatus.NOT_UPLOADED
                  ? 'bg-slate-100 text-slate-500'
                  : statementStatus === StatementStatus.UPLOADING
                  ? 'bg-amber-100 text-amber-700 animate-pulse'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {statementStatus === StatementStatus.NOT_UPLOADED
                ? 'Not uploaded'
                : statementStatus === StatementStatus.UPLOADING
                ? 'Analyzing...'
                : 'Analyzed & Appraised ✅'}
            </span>
          </div>

          {statementStatus === StatementStatus.UPLOADING && (
            <div className="space-y-1.5 animate-pulse">
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${uploadProgress}%` }} />
              </div>
              <div className="flex justify-between text-[9px] text-[#006853] font-mono">
                <span>PARSING M-PESA LOGS...</span>
                <span>{uploadProgress}%</span>
              </div>
            </div>
          )}

          {statementStatus === StatementStatus.ANALYZED && (
            <div className="flex items-center space-x-2 text-[#006853]">
              <Sparkles className="w-4 h-4 text-emerald-500 fill-emerald-500 shrink-0" />
              <span className="text-[11px] font-medium leading-tight">
                M-Pesa cash flows successfully analyzed! Wahi has pre-approved your account limit.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Button footer */}
      <div className="p-6 bg-white border-t border-slate-100 shadow-xl space-y-2">
        <button
          onClick={triggerAnalysis}
          disabled={statementStatus === StatementStatus.NOT_UPLOADED}
          id="analyze-limit-btn"
          className={`w-full py-4 rounded-2xl text-white font-bold transition-all flex items-center justify-center space-x-2 shadow-md cursor-pointer ${
            statementStatus === StatementStatus.NOT_UPLOADED
              ? 'bg-slate-300 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-[#006853] hover:bg-[#005240] active:scale-[0.98]'
          }`}
        >
          <span>Analyze my limit</span>
        </button>
      </div>
    </div>
  );
}
