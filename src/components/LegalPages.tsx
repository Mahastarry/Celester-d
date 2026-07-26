/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  ShieldCheck, 
  Scale, 
  AlertTriangle, 
  BookOpen, 
  UserCheck, 
  Award, 
  Sparkles,
  ArrowRight,
  Globe,
  Activity,
  Compass
} from 'lucide-react';

interface LegalPagesProps {
  pageId: string;
  onClose: () => void;
  isPage?: boolean;
}

export default function LegalPages({ pageId, onClose, isPage = false }: LegalPagesProps) {
  const isAboutUs = pageId === 'authorship' || pageId === 'authorship_standard';

  
  const content = {
    title: 'Terms, Governance & Policies',
    icon: ShieldCheck,
    accent: 'text-purple-600 bg-purple-50 border-purple-100',
    subtitle: 'Celesté is committed to fostering a safe, transparent, and collaborative ecosystem for researchers, founders, and innovators worldwide. By using the platform, users agree to uphold the principles of integrity, professionalism, and responsible collaboration.',
        sections: [
      {
        heading: 'Terms of Service',
        text: 'Welcome to Celesté R&D. By accessing or using our platform, you agree to comply with these terms. You must be of legal age to form a binding contract. You are responsible for safeguarding your account and any activities or actions under your password.'
      },
      {
        heading: 'Privacy Policy',
        text: 'We respect your privacy and are committed to protecting it. We collect data necessary to provide our services, improve user experience, and ensure security. We do not sell your personal data to third parties.'
      },
      {
        heading: 'Refund Policy',
        text: 'All fees are non-refundable except as required by law. Please verify project commitments carefully prior to locking your deposit in escrow.'
      },
      {
        heading: 'Collaboration Policy',
        text: 'Celesté expects all members to uphold strict professional etiquette. Project Owners and Scholars must communicate transparently, honor pre-agreed timelines, and uphold academic integrity.'
      },
      {
        heading: 'Fraud Prevention Policy',
        text: 'We maintain a zero-tolerance policy for fraudulent activities, including identity misrepresentation, spamming, and financial fraud. Suspicious activity may lead to immediate account suspension and forfeiture of funds.'
      },
      {
        heading: 'Payment Disclaimer',
        text: 'Celesté acts solely as an escrow intermediary for research collaborations. We do not guarantee project outcomes, journal publications, or research success.'
      },
      {
        heading: 'Intellectual Property Policy',
        text: 'Unless otherwise negotiated in the project terms, Intellectual Property (IP) generated during a collaboration is jointly owned by the Project Lead and contributing Scholars, proportional to their contributions.'
      }
    ]
  };
  
  if (isAboutUs) {
    // Premium Editorial Experience Redesign
    return (
      <div className="w-full bg-slate-50/40 rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden min-h-[80vh] flex flex-col font-sans">
        
        {/* Subtle, luxurious Editorial Header */}
        <header className="px-8 py-6 border-b border-slate-200/60 flex items-center justify-between bg-white/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold tracking-[0.2em] text-slate-900 uppercase font-mono">
              CELESTÉ <span className="text-purple-600 font-sans italic font-light lowercase">R&D</span>
            </span>
            <span className="h-4 w-[1px] bg-slate-200"></span>
            <span className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">
              EST. 2026
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg transition-all duration-200 text-xs font-medium cursor-pointer border border-slate-200/40"
          >
            <span>Close Page</span>
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Editorial Body */}
        <div className="flex-1 overflow-y-auto px-6 py-12 md:px-12 md:py-20 lg:px-20 max-w-6xl mx-auto w-full flex flex-col gap-20">
          
          {/* Section 1: Hero */}
          <motion.section 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6"
          >
            <span className="text-xs font-bold tracking-[0.25em] text-purple-600 uppercase font-mono">
              MANIFESTO
            </span>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extralight tracking-tight text-slate-900 leading-[1.05] max-w-4xl">
              Accelerating scientific discovery by <span className="font-serif italic font-normal text-purple-600">decentralizing</span> scholarly collaboration.
            </h1>
            <p className="text-lg sm:text-xl text-slate-500 max-w-3xl font-light leading-relaxed tracking-wide mt-2">
              We believe the distance between a brilliant hypothesis and physical computational validation should be near-zero. Celesté replaces legacy administrative latencies with a secure, meritocratic R&D matching infrastructure.
            </p>
          </motion.section>

          {/* Spacer / Minimalist Divider line */}
          <div className="h-[1px] w-full bg-slate-200/60" />

          {/* Section 2: Narrative Storytelling (2 Columns) */}
          <motion.section 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16 items-start"
          >
            <div className="md:col-span-5">
              <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase font-mono">
                OUR PHILOSOPHY
              </h2>
              <p className="text-2xl font-extralight text-slate-800 tracking-tight leading-snug mt-4">
                "Science flourishes when it is decoupled from traditional institutional friction."
              </p>
            </div>
            <div className="md:col-span-7 flex flex-col gap-6 text-sm text-slate-600 font-light leading-relaxed tracking-wide">
              <p>
                The traditional pathways for securing academic research grants average between nine and fourteen months of bureaucratic delays. By the time computing resources or laboratory materials are green-lit, valuable insights have cooled, and global momentum has dispersed. 
              </p>
              <p>
                Celesté pioneers a high-trust, decentralized alternative. Project Leads structure active study segments into discrete, funded investigator positions. Global scholars (undergraduates, doctoral candidates, and cross-disciplinary researchers) can directly secure these spots, immediately unlocking laboratory simulation access and high-performance computing slots.
              </p>
              <p>
                This ensures that 100% of the research support goes directly to primary scientific components, compute clusters, and investigator stipends, establishing a fluid and merit-based ecosystem.
              </p>
            </div>
          </motion.section>

          {/* Section 3: Core Ethical Foundations (Minimalist Cards) */}
          <section className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase font-mono">
                REGULATORY FRAMEWORK
              </span>
              <h3 className="text-2xl font-light text-slate-900 tracking-tight">
                Ethical Conduct and Compliance Standards
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Card 1: Absolute Integrity */}
              <motion.div 
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="bg-white border border-slate-200/75 rounded-2xl p-8 flex flex-col justify-between gap-8 hover:shadow-xl hover:border-purple-200 transition-all duration-300"
              >
                <div className="flex flex-col gap-4">
                  <div className="p-3 w-fit rounded-xl bg-purple-50 border border-purple-100 text-purple-600">
                    <Award className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-medium text-slate-900 tracking-tight">
                    Earned, Not Purchased
                  </h4>
                  <p className="text-xs text-slate-500 font-light leading-relaxed tracking-wide">
                    Authorship on Celesté cannot be commercially traded, guaranteed, or bought. We enforce rigorous COPE protocols. Collaborators must contribute substantive intellectual capital to earn final citation credit.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <span>COPE ALIGNED</span>
                </div>
              </motion.div>

              {/* Card 2: Substantive Standards */}
              <motion.div 
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="bg-white border border-slate-200/75 rounded-2xl p-8 flex flex-col justify-between gap-8 hover:shadow-xl hover:border-purple-200 transition-all duration-300"
              >
                <div className="flex flex-col gap-4">
                  <div className="p-3 w-fit rounded-xl bg-purple-50 border border-purple-100 text-purple-600">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-medium text-slate-900 tracking-tight">
                    ICMJE Milestones
                  </h4>
                  <p className="text-xs text-slate-500 font-light leading-relaxed tracking-wide">
                    Scholarly credit is mapped strictly to peer-accepted standards: drafting or revising critical elements, compiling raw dataset telemetry, and authorizing the final publishing drafts before submission.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <span>ICMJE COMPLIANT</span>
                </div>
              </motion.div>

              {/* Card 3: Transparency */}
              <motion.div 
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="bg-white border border-slate-200/75 rounded-2xl p-8 flex flex-col justify-between gap-8 hover:shadow-xl hover:border-purple-200 transition-all duration-300"
              >
                <div className="flex flex-col gap-4">
                  <div className="p-3 w-fit rounded-xl bg-purple-50 border border-purple-100 text-purple-600">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-medium text-slate-900 tracking-tight">
                    Escrow Verification
                  </h4>
                  <p className="text-xs text-slate-500 font-light leading-relaxed tracking-wide">
                    All collaboration fees paid to Project Leads are safely escrowed on-chain and disbursed strictly as verification milestones are recorded, guaranteeing project progress.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <span>100% TRANSPARENT</span>
                </div>
              </motion.div>

            </div>
          </section>

          {/* Section 4: Mission / Call to Action */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 lg:p-16 relative overflow-hidden shadow-xl"
          >
            {/* Background geometric flare */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-purple-500/10 blur-[80px] pointer-events-none" />
            
            <div className="relative flex flex-col gap-6 max-w-2xl">
              <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase font-bold">
                JOIN THE LEADERBOARD OF SCIENTIFIC INQUIRY
              </span>
              <h3 className="text-3xl md:text-4xl font-extralight tracking-tight leading-tight">
                Shape high-impact science without borders.
              </h3>
              <p className="text-xs md:text-sm text-slate-400 font-light leading-relaxed tracking-wide">
                Whether you are a tenured Project Lead overseeing computational folding experiments, or a dedicated scholar looking to prove your capabilities on raw research pipelines, Celesté provides the pristine, bias-free environment to collaborate, validate, and publish.
              </p>
              <div className="mt-4">
                <button
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold rounded-xl tracking-wide transition-all duration-200 cursor-pointer shadow-md"
                >
                  <span>Explore Research Projects</span>
                  <ArrowRight className="w-4 h-4 text-purple-600" />
                </button>
              </div>
            </div>
          </motion.section>

        </div>

        {/* Quiet, minimalist footer */}
        <footer className="px-8 py-5 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between bg-white text-[10px] font-mono text-slate-400 tracking-wider uppercase gap-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <UserCheck className="w-3.5 h-3.5 text-purple-500" />
            <span>CELESTÉ SCIENTIFIC GOVERNANCE BOARD</span>
          </div>
          <div>
            <span>© 2026 CELESTÉ R&D. ALL RIGHTS RESERVED.</span>
          </div>
        </footer>

      </div>
    );
  }

  // Conventional modal page content render for Ethics, Terms, Privacy, Conflict
  
  const Icon = content.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200/80 shadow-2xl flex flex-col h-[85vh] max-h-[800px] animate-in zoom-in-95 duration-200 overflow-hidden font-sans">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl border ${content.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-sm md:text-base text-slate-900 tracking-tight">
                  {content.title}
                </h2>
                <p className="text-[11px] text-slate-500 font-light">
                  {content.subtitle}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content Pane */}
          <div className="flex-1 overflow-y-auto p-6 bg-white flex flex-col gap-6">
            <div className="flex flex-col gap-6">
              {content.sections.map((sec, idx) => (
                <div key={idx} className="flex flex-col gap-1.5 animate-in fade-in duration-300" style={{ animationDelay: `${idx * 80}ms` }}>
                  <h3 className="font-semibold text-xs md:text-sm text-slate-800 flex items-center gap-2">
                    <span className="text-purple-600 font-mono text-xs">0{idx + 1}.</span>
                    {sec.heading}
                  </h3>
                  <p className="text-[11px] md:text-xs text-slate-500 leading-relaxed pl-6 font-light tracking-wide">
                    {sec.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer actions */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
            <div className="flex items-center gap-2 text-[9px] text-slate-400 font-mono uppercase tracking-wider">
              <UserCheck className="w-3.5 h-3.5 text-purple-500" />
              <span>Celesté Advisory Governance Board</span>
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              Close View
            </button>
          </div>

      </div>
    </div>
  );
}
