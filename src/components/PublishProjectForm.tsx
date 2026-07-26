/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Percent, CheckCircle2, Award, BookOpen, AlertTriangle, HelpCircle, ArrowRight, Trash2 } from 'lucide-react';
import { ResearchProject } from '../types';
import { useToast } from './Toast';

interface PublishProjectFormProps {
  onPublish: (project: Omit<ResearchProject, 'id' | 'ownerId' | 'ownerName' | 'ownerAvatar' | 'isOwnerVerified' | 'rating' | 'files' | 'reviews'>) => void;
  onNavigate: (view: string) => void;
}

const TEST_MODE = true;

export default function PublishProjectForm({ onPublish, onNavigate }: PublishProjectFormProps) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [researchArea, setResearchArea] = useState('Artificial Intelligence');
  const [contentType, setContentType] = useState<'Research Papers' | 'Books' | 'Patents' | 'Conference Papers' | 'Journals'>('Research Papers');
  const [duration, setDuration] = useState('6 Months');
  const [compensationType, setCompensationType] = useState<'Volunteer' | 'Paid Opportunity' | 'Revenue Share' | 'Equity' | 'Academic Credit' | 'Negotiable'>('Volunteer');
  const [costAmount, setCostAmount] = useState<string>('');
  const [feeStructure, setFeeStructure] = useState<'Fixed' | 'Range' | 'Hourly' | 'Negotiable' | 'Unpaid'>('Fixed');
  const [fixedFeeAmount, setFixedFeeAmount] = useState<string>('25000');
  const [minFeeAmount, setMinFeeAmount] = useState<string>('10000');
  const [maxFeeAmount, setMaxFeeAmount] = useState<string>('25000');
  const [hourlyRateAmount, setHourlyRateAmount] = useState<string>('1500');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Bank Transfer' | 'Negotiable'>('UPI');
  const [sharePaymentDetails, setSharePaymentDetails] = useState<boolean>(true);
  const [ownerUpiId, setOwnerUpiId] = useState('researcher@upi');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [accountNo, setAccountNo] = useState('50100234567890');
  const [ifscCode, setIfscCode] = useState('HDFC0001234');
  const [openSlots, setOpenSlots] = useState<number>(3);
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=800');
  const [skillsRequired, setSkillsRequired] = useState<string>('Python, PyTorch, Linear Algebra');
  const [publicationGoal, setPublicationGoal] = useState('IEEE Transactions on Neural Networks');
  const [allowedPaymentMethods, setAllowedPaymentMethods] = useState<string[]>(['UPI', 'Razorpay.me', 'Bank Transfer']);

  const [slotsList, setSlotsList] = useState<{title: string; fee?: string}[]>([
    { title: 'Artificial Intelligence Associate #1', fee: '₹2,500' },
    { title: 'Artificial Intelligence Associate #2', fee: '₹2,500' },
    { title: 'Artificial Intelligence Associate #3', fee: '₹2,500' },
  ]);

  const [milestone1Title, setMilestone1Title] = useState('Literature Review & Math formulation');
  const [milestone1Desc, setMilestone1Desc] = useState('Review foundational coordinate proofs.');
  const [milestone1Dur, setMilestone1Dur] = useState('Weeks 1-4');

  const [milestone2Title, setMilestone2Title] = useState('Model Training & Param Simulation');
  const [milestone2Desc, setMilestone2Desc] = useState('Tune layers and validate simulated arrays.');
  const [milestone2Dur, setMilestone2Dur] = useState('Weeks 5-14');

  const [showSuccess, setShowSuccess] = useState(false);

  const isDev = import.meta.env.DEV;
  const isTestModeActive = TEST_MODE && isDev;
  

  
  
  

  const handleResearchAreaChange = (val: string) => {
    setResearchArea(val);
    setSlotsList(prev => prev.map((s, idx) => {
      if (s.title.includes('Associate #')) {
        return { ...s, title: `${val} Associate #${idx + 1}` };
      }
      return s;
    }));
  };

  const handleOpenSlotsChange = (num: number) => {
    const val = Math.max(1, num);
    setOpenSlots(val);
    setSlotsList(prev => {
      const next = [...prev];
      if (val > prev.length) {
        for (let i = prev.length; i < val; i++) {
          next.push({
            title: `${researchArea} Associate #${i + 1}`,
            fee: costAmount || '₹2,500',
          });
        }
      } else if (val < prev.length) {
        next.splice(val);
      }
      return next;
    });
  };

  const handleAddSlot = () => {
    setSlotsList(prev => {
      const nextCount = prev.length + 1;
      const updated = [
        ...prev,
        {
          title: `${researchArea} Associate #${nextCount}`,
          fee: costAmount || '₹2,500',
        }
      ];
      setOpenSlots(updated.length);
      return updated;
    });
  };

  const handleRemoveSlot = (index: number) => {
    setSlotsList(prev => {
      if (prev.length <= 1) return prev;
      const updated = prev.filter((_, idx) => idx !== index);
      setOpenSlots(updated.length);
      return updated;
    });
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    // Validate fees
    if (feeStructure === 'Fixed') {
      const val = parseFloat(fixedFeeAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(val) || fixedFeeAmount.trim() === '') {
        toast.error('Please enter a valid Fixed Fee amount');
        return;
      }
      if (val < 0) {
        toast.error('Fixed Fee amount cannot be negative');
        return;
      }
    } else if (feeStructure === 'Range') {
      const minVal = parseFloat(minFeeAmount.replace(/[^\d.-]/g, ''));
      const maxVal = parseFloat(maxFeeAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(minVal) || minFeeAmount.trim() === '') {
        toast.error('Please enter a valid Minimum Fee amount');
        return;
      }
      if (isNaN(maxVal) || maxFeeAmount.trim() === '') {
        toast.error('Please enter a valid Maximum Fee amount');
        return;
      }
      if (minVal < 0 || maxVal < 0) {
        toast.error('Fee amounts cannot be negative');
        return;
      }
      if (maxVal < minVal) {
        toast.error('Maximum Fee cannot be lower than Minimum Fee');
        return;
      }
    } else if (feeStructure === 'Hourly') {
      const val = parseFloat(hourlyRateAmount.replace(/[^\d.-]/g, ''));
      if (isNaN(val) || hourlyRateAmount.trim() === '') {
        toast.error('Please enter a valid Hourly Rate amount');
        return;
      }
      if (val < 0) {
        toast.error('Hourly Rate amount cannot be negative');
        return;
      }
    }

    const calculatedCompensationType = feeStructure === 'Unpaid' ? 'Volunteer' : (feeStructure === 'Negotiable' ? 'Negotiable' : 'Paid Opportunity');
    let calculatedCostAmount: string | undefined = undefined;
    if (feeStructure === 'Fixed') {
      calculatedCostAmount = fixedFeeAmount.trim();
    } else if (feeStructure === 'Range') {
      calculatedCostAmount = `${minFeeAmount.trim()} - ${maxFeeAmount.trim()}`;
    } else if (feeStructure === 'Hourly') {
      calculatedCostAmount = `${hourlyRateAmount.trim()}/hour`;
    }

    const skillsArray = skillsRequired.split(',').map((s) => s.trim()).filter(Boolean);

    onPublish({
      title,
      description,
      researchArea,
      duration,
      compensationType: calculatedCompensationType,
      costAmount: calculatedCostAmount,
      feeStructure,
      fixedFeeAmount,
      minFeeAmount,
      maxFeeAmount,
      hourlyRateAmount,
      paymentMethod: paymentMethod || 'UPI',
      sharePaymentDetails,
      ownerUpiId: ownerUpiId || undefined,
      ownerBankDetails: (bankName || accountNo || ifscCode) ? { bankName, accountNo, ifscCode } : undefined,
      
      openSlots: Number(openSlots),
      coverImage,
      requiredSkills: skillsArray,
      publicationGoal,
      allowedPaymentMethods,
      contentType,
      viewsCount: 0,
      bookmarkCount: 0,
      applicationsCount: 0,
      discussionsCount: 0,
      createdAt: new Date().toISOString(),
      slotsDetails: slotsList.map((s, idx) => ({
        id: `proj_slot_${Date.now()}_${idx + 1}`,
        title: s.title || `${researchArea} Associate #${idx + 1}`,
        fee: s.fee || calculatedCostAmount || 'Free',
        status: 'Open' as const,
      })),
      objectives: [
        'Complete high-fidelity dataset validation routines.',
        'Benchmark simulated threshold models against base guidelines.',
        'Co-author manuscript sections for peer submission.'
      ],
      datasets: [
        'Reference simulation parameters folder',
        'Verification telemetry code log'
      ],
      timeline: [
        { phase: 'Phase 1', title: milestone1Title, description: milestone1Desc, status: 'In Progress', duration: milestone1Dur },
        { phase: 'Phase 2', title: milestone2Title, description: milestone2Desc, status: 'Upcoming', duration: milestone2Dur },
        { phase: 'Phase 3', title: 'Manuscript Draft & Peer Revision', description: 'Co-author paper layouts for journals.', status: 'Upcoming', duration: 'Weeks 15-20' },
      ],
      faqs: [
        { question: 'What compute assets are provided?', answer: 'We coordinate remote VM resources and supply pre-configured docker setups for all calculations.' }
      ]
    });

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onNavigate('dashboard');
    }, 2500);
  };

  const researchAreasList = [
    'Artificial Intelligence',
    'Machine Learning',
    'Healthcare',
    'Computer Vision',
    'Cybersecurity',
    'Blockchain',
    'Quantum Computing',
    'Robotics',
    'Biotechnology',
    'Physics',
    'Mathematics'
  ];

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <span className="text-xs font-bold font-mono text-purple-600 uppercase tracking-widest block mb-1">PUBLICATION DESK</span>
        <h1 className="font-display font-bold text-2xl tracking-tight text-slate-900">Publish Research Proposal</h1>
        <p className="text-xs text-slate-500 mt-1">Host study slots, secure expert assistance, and distribute laboratory mentoring tasks.</p>
      </div>

      {showSuccess ? (
        <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-xl text-center flex flex-col items-center gap-4 animate-in zoom-in-95 duration-200">
          <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200 text-emerald-600">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">Proposal Submitted Successfully</h2>
            <p className="text-xs text-slate-500 mt-1">Your research proposal has been listed on Celesté R&D.</p>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
            <span>REDIRECTING TO EXPLORE</span>
            <span className="animate-ping h-1.5 w-1.5 bg-purple-500 rounded-full" />
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-3xl mx-auto">
          {/* Main Fields Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4">
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Research Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Deep Convolutional Classifiers for Astronomical Telemetry"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                />
              </div>

              {/* Scholarly Classification */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Scholarly Classification (Content Type)</label>
                <select
                  value={contentType}
                  onChange={(e: any) => setContentType(e.target.value)}
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                >
                  <option value="Research Papers">Research Papers</option>
                  <option value="Books">Books</option>
                  <option value="Patents">Patents</option>
                  <option value="Conference Papers">Conference Papers</option>
                  <option value="Journals">Journals</option>
                </select>
              </div>

              {/* Research Field & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Research Area</label>
                  <select
                    value={researchArea}
                    onChange={(e) => handleResearchAreaChange(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  >
                    {researchAreasList.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Expected Duration</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 6 Months"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Fee Structure</label>
                  <select
                    value={feeStructure}
                    onChange={(e) => setFeeStructure(e.target.value as any)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  >
                    <option value="Fixed">Fixed Fee</option>
                    <option value="Range">Fee Range</option>
                    <option value="Hourly">Hourly</option>
                    <option value="Negotiable">Negotiable</option>
                    <option value="Unpaid">Unpaid</option>
                  </select>
                </div>

                {feeStructure === 'Fixed' && (
                  <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                    <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">
                      Fee (₹)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 25,000"
                      value={fixedFeeAmount}
                      onChange={(e) => setFixedFeeAmount(e.target.value)}
                      className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 font-medium"
                    />
                  </div>
                )}

                {feeStructure === 'Range' && (
                  <div className="grid grid-cols-2 gap-2 animate-in fade-in duration-200">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">
                        Min Fee (₹)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 10,000"
                        value={minFeeAmount}
                        onChange={(e) => setMinFeeAmount(e.target.value)}
                        className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 font-medium"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">
                        Max Fee (₹)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 25,000"
                        value={maxFeeAmount}
                        onChange={(e) => setMaxFeeAmount(e.target.value)}
                        className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 font-medium"
                      />
                    </div>
                  </div>
                )}

                {feeStructure === 'Hourly' && (
                  <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                    <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">
                      Hourly Rate (₹/hour)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1,500"
                      value={hourlyRateAmount}
                      onChange={(e) => setHourlyRateAmount(e.target.value)}
                      className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 font-medium"
                    />
                  </div>
                )}

                {feeStructure === 'Negotiable' && (
                  <div className="flex flex-col justify-end pb-1 animate-in fade-in duration-200">
                    <span className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl py-2 px-3 font-medium">
                      🤝 Terms are negotiable upon candidate selection.
                    </span>
                  </div>
                )}

                {feeStructure === 'Unpaid' && (
                  <div className="flex flex-col justify-end pb-1 animate-in fade-in duration-200">
                    <span className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 font-medium">
                      🛡️ Unpaid Collaboration / Academic Research.
                    </span>
                  </div>
                )}
              </div>

              {feeStructure !== 'Unpaid' && feeStructure !== 'Negotiable' && (
                <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-100 flex flex-col gap-3.5 animate-in fade-in duration-200">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold font-mono text-slate-800 uppercase tracking-wider">Payment Method</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['UPI', 'Bank Transfer', 'Negotiable'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer ${
                            paymentMethod === method
                              ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'UPI' && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Project Owner UPI ID (Private / Payment Processing Only)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. username@upi"
                        value={ownerUpiId}
                        onChange={(e) => setOwnerUpiId(e.target.value)}
                        className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                      />
                      <p className="text-[10px] text-slate-500">Your UPI ID is kept secure and encrypted for verified transaction processing.</p>
                    </div>
                  )}

                  {paymentMethod === 'Bank Transfer' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Bank Name</label>
                        <input
                          type="text"
                          required
                          placeholder="HDFC Bank"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">Account Number</label>
                        <input
                          type="text"
                          required
                          placeholder="Account No."
                          value={accountNo}
                          onChange={(e) => setAccountNo(e.target.value)}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold font-mono text-slate-600 uppercase">IFSC Code</label>
                        <input
                          type="text"
                          required
                          placeholder="IFSC"
                          value={ifscCode}
                          onChange={(e) => setIfscCode(e.target.value)}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono uppercase"
                        />
                      </div>
                      <p className="sm:col-span-3 text-[10px] text-slate-500">Bank transfer details will be revealed only after the applicant is accepted.</p>
                    </div>
                  )}

                  {paymentMethod === 'Negotiable' && (
                    <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-amber-800 text-xs font-medium">
                      Payment details will be shared after acceptance.
                    </div>
                  )}

                  <div className="flex items-center gap-2 p-3 bg-purple-50/60 rounded-xl border border-purple-100">
                    <input
                      type="checkbox"
                      id="sharePaymentDetailsCheck"
                      checked={sharePaymentDetails}
                      onChange={(e) => setSharePaymentDetails(e.target.checked)}
                      className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500 cursor-pointer"
                    />
                    <label htmlFor="sharePaymentDetailsCheck" className="text-xs font-semibold text-slate-800 cursor-pointer">
                      Share payment information (UPI/Bank info) with accepted applicants
                    </label>
                  </div>

                  {/* Mandatory Policy Disclaimer */}
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-slate-200 text-[11px] leading-relaxed font-sans">
                    <span className="font-bold text-amber-400 block mb-0.5 uppercase text-[10px] font-mono">Platform Policy Notice</span>
                    "Celesté facilitates collaboration between users and is not responsible for private payment arrangements or disputes arising from them."
                  </div>
                </div>
              )}
              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Research Objectives & Abstract</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide a detailed outline of your scholarly study, scientific objectives, data validation targets, and how collaborators will earn co-authorship."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 resize-none"
                />
              </div>

              {/* Skills & Publication Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Skills Required (Comma separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="Python, PyTorch, Bioinformatics"
                    value={skillsRequired}
                    onChange={(e) => setSkillsRequired(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Target Publication Venue</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Nature Biotechnology"
                    value={publicationGoal}
                    onChange={(e) => setPublicationGoal(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  />
                </div>
              </div>

              {/* Open Slots Count & Fee Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Open Slots (Advisors/Collaborators)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      required
                      value={openSlots}
                      onChange={(e) => handleOpenSlotsChange(Number(e.target.value))}
                      className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150 flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleAddSlot}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold font-mono transition-all shadow-xs cursor-pointer flex-shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Slot</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider">Collaboration Support Fee (INR)</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹5,000 or Free"
                    value={costAmount}
                    onChange={(e) => setCostAmount(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all duration-150"
                  />
                </div>
              </div>

              {/* Custom Slots Configurations */}
              <div className="border-t border-slate-100 pt-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider block">
                      Custom Slot Titles & Individual Fees ({slotsList.length} Slots)
                    </label>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed font-sans">
                      Set specific titles and distinct collaboration fees for each active slot.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold font-mono transition-all shadow-xs cursor-pointer flex-shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slot</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  {slotsList.map((slot, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-slate-50/50 p-3 rounded-xl border border-slate-200/80">
                      <div className="flex items-center gap-1.5 min-w-[70px]">
                        <span className="text-[10px] font-mono font-bold text-purple-600 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-full uppercase">Slot #{idx + 1}</span>
                      </div>
                      <div className="flex-1 w-full flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-slate-500 font-mono uppercase tracking-wider">Custom Title</span>
                        <input
                          type="text"
                          required
                          value={slot.title}
                          placeholder={`Slot #${idx + 1} Title`}
                          onChange={(e) => {
                            const newSlots = [...slotsList];
                            newSlots[idx].title = e.target.value;
                            setSlotsList(newSlots);
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all"
                        />
                      </div>
                      <div className="w-full sm:w-36 flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-slate-500 font-mono uppercase tracking-wider">Custom Fee (INR)</span>
                        <input
                          type="text"
                          value={slot.fee || ''}
                          placeholder="e.g. ₹2,500"
                          onChange={(e) => {
                            const newSlots = [...slotsList];
                            newSlots[idx].fee = e.target.value;
                            setSlotsList(newSlots);
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all"
                        />
                      </div>
                      {slotsList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(idx)}
                          title="Delete slot"
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer self-end sm:self-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Preferred  Direct Payment Methods Configuration */}
              <div className="border-t border-slate-100 pt-4 flex flex-col gap-2.5">
                <div>
                  <label className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider block">
                    Preferred Payout Methods for Remaining  Payment
                  </label>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed font-sans">
                    Select the payment channels you support for receiving the  researcher seat balance directly from collaborators. Only checked methods will be shown to applicants.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-1">
                  {['UPI', 'Razorpay.me', 'Apple Pay', 'Bank Transfer', 'PayPal'].map((method) => {
                    const isSelected = allowedPaymentMethods.includes(method);
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            if (allowedPaymentMethods.length > 1) {
                              setAllowedPaymentMethods(allowedPaymentMethods.filter((m) => m !== method));
                            } else {
                              toast.info("Please select at least one preferred payment method.");
                            }
                          } else {
                            setAllowedPaymentMethods([...allowedPaymentMethods, method]);
                          }
                        }}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 border rounded-xl font-mono text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-purple-50 border-purple-200 text-purple-700 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-purple-600' : 'bg-slate-300'}`} />
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Milestones */}
              <div className="border-t border-slate-100 pt-4">
                <span className="text-[11px] font-bold font-mono text-slate-700 uppercase tracking-wider block mb-2.5">
                  Project Milestones Layout
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 flex flex-col gap-2">
                    <span className="text-[10px] font-bold font-mono text-purple-500">PHASE 1 (LITERATURE REVIEW)</span>
                    <input
                      type="text"
                      required
                      placeholder="Milestone 1 Title"
                      value={milestone1Title}
                      onChange={(e) => setMilestone1Title(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Milestone 1 Duration (e.g. Weeks 1-4)"
                      value={milestone1Dur}
                      onChange={(e) => setMilestone1Dur(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-mono"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 flex flex-col gap-2">
                    <span className="text-[10px] font-bold font-mono text-purple-500">PHASE 2 (MODEL SEEDING)</span>
                    <input
                      type="text"
                      required
                      placeholder="Milestone 2 Title"
                      value={milestone2Title}
                      onChange={(e) => setMilestone2Title(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Milestone 2 Duration"
                      value={milestone2Dur}
                      onChange={(e) => setMilestone2Dur(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Action */}
              <div className="border-t border-slate-100 pt-5 flex items-center justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono rounded-xl shadow-md shadow-purple-500/10 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>Confirm & Submit Proposal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
