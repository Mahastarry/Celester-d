/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  Clock, 
  HelpCircle, 
  Upload, 
  X, 
  ArrowRight, 
  FileText, 
  PenTool, 
  BarChart2, 
  BookOpen, 
  Sparkles,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { useToast } from './Toast';
import { db, setDoc, doc, collection } from '../lib/firebase';

interface ResearchServicesViewProps {
  user: UserProfile | null;
  onNavigate: (view: string) => void;
}

interface ServicePackage {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  timeline: string;
  inclusions: string[];
  overview: string;
  whoItsFor: string[];
  process: string[];
  researcherProvides: string[];
  deliverables: string[];
}

const WRITING_PACKAGES: ServicePackage[] = [
  {
    id: 'conference-paper-preparation',
    name: 'CONFERENCE PAPER PREPARATION',
    slug: 'conference-paper-preparation',
    description: "Professional support to structure, refine, edit and format the researcher's existing work into a polished conference-ready manuscript.",
    price: '$333',
    timeline: '5 - 7 Business Days',
    inclusions: [
      "Strict formatting compliance with the target conference's template guidelines",
      "Structural editing to align with standard conference presentation style (Abstract, Introduction, Methodology, Results, Discussion)",
      "Academic grammar, syntax, and style correction",
      "Reference checking and correction"
    ],
    overview: "This service offers focused, expert support to help researchers structure, refine, edit, and format their existing research work into a polished, publication-ready conference manuscript that meets the technical and formatting requirements of their targeted conference.",
    whoItsFor: [
      "Researchers with complete draft findings seeking to present at prestigious academic conferences",
      "Authors wanting to ensure their submission strictly complies with conference templates and formatting guidelines",
      "Scholars looking to improve the structural flow, readability, and impact of their presentation paper"
    ],
    process: [
      "Submission: You submit your existing draft manuscript, research notes, and target conference guidelines.",
      "Analysis: Our academic editor evaluates the structure, flow, and formatting requirements of the target venue.",
      "Structural Refinement: We edit the manuscript for structure, logical progression, and professional clarity.",
      "Strict Formatting: The manuscript is fitted precisely to the target conference templates and style.",
      "Delivery: You receive the refined manuscript alongside a summary of adjustments and recommendations."
    ],
    researcherProvides: [
      "The complete original draft of the research paper containing all findings, results, and analysis.",
      "Authentic raw data, methodology documentation, and list of references.",
      "Specific guidelines or official template/style instructions of the target academic conference.",
      "A declaration that the research is original, fully conducted by the author, and contains no fabricated or plagiarized materials."
    ],
    deliverables: [
      "A professionally edited and formatted conference manuscript (Word document/LaTeX matching template requirements).",
      "Editorial summary detailing structural recommendations and modifications made.",
      "Reference validation report."
    ]
  },
  {
    id: 'journal-publication-support',
    name: 'JOURNAL PUBLICATION SUPPORT',
    slug: 'journal-publication-support',
    description: "Comprehensive manuscript development and publication-preparation support for researchers preparing work for journal submission.",
    price: '$3,500',
    timeline: '15 - 20 Business Days',
    inclusions: [
      "Comprehensive developmental editing and content structural organization",
      "Academic style optimization and clarity refinement",
      "Target journal matching and suitability analysis (up to 3 target journals)",
      "Plagiarism screening using professional software with a detailed authenticity report",
      "Cover letter drafting addressed to the journal editor-in-chief",
      "Validation of citations and precise reference formatting"
    ],
    overview: "A comprehensive academic consulting and preparation service designed to support researchers in refining their completed studies for submission to peer-reviewed scholarly journals. We focus on enhancing structural logic, maximizing academic clarity, and ensuring rigorous compliance with journal standards.",
    whoItsFor: [
      "Researchers preparing a completed study or manuscript for high-impact journal submission",
      "Authors who want custom journal matching assistance to find appropriate peer-reviewed venues",
      "Scholars wanting an end-to-end review of their paper's presentation, structure, and reference accuracy"
    ],
    process: [
      "Initial Intake: Researcher provides the fully drafted manuscript, raw data reference points, and field of study.",
      "Suitability Assessment: Analysis of your research scope to suggest up to three compatible peer-reviewed journals.",
      "In-Depth Developmental Edit: Restructuring sections to strengthen logical flow, transition clarity, and academic presentation.",
      "Plagiarism Check & Citation Audit: Cross-referencing references and running a detailed screening report.",
      "Journal Formatting & Cover Letter: Formatting the paper to the selected journal's style guidelines and preparing the editor cover letter.",
      "Final Delivery: Package containing the ready-to-submit manuscript, journal recommendations, plagiarism report, and cover letter."
    ],
    researcherProvides: [
      "Full drafted manuscript with genuine and verified research methodology, data, results, and references.",
      "Clear description of the study's scope, goals, and any previous submission history or reviewer comments.",
      "Signed statement verifying the academic integrity and originality of the submitted research."
    ],
    deliverables: [
      "Submission-ready manuscript formatted perfectly to the target journal's requirements.",
      "Professional cover letter template for journal editors.",
      "Comprehensive journal matching assessment report.",
      "Plagiarism screening report."
    ]
  },
  {
    id: 'manuscript-review',
    name: 'MANUSCRIPT REVIEW',
    slug: 'manuscript-review',
    description: "Focused professional review of an existing manuscript covering structure, clarity, consistency, presentation and areas for improvement.",
    price: '$30',
    timeline: '3 - 5 Business Days',
    inclusions: [
      "Evaluation of structural flow and logical transitions",
      "Assessment of abstract completeness and title effectiveness",
      "Check for consistency in terminology, variables, and units",
      "Actionable critique on figure and table presentation",
      "Detailed feedback report highlighting specific areas for improvement"
    ],
    overview: "A high-value, rapid-response review of your existing manuscript. An experienced academic reviewer will evaluate your paper's overall structure, clarity of arguments, internal consistency, visual presentation, and provide actionable feedback on areas that require improvement prior to submission.",
    whoItsFor: [
      "Authors seeking an independent, objective critique of their paper before submission",
      "Scholars looking for quick, actionable feedback on their manuscript's structural integrity and readability",
      "Researchers wanting to identify potential red flags or weaknesses in their presentation style"
    ],
    process: [
      "Submission: You upload your draft manuscript and indicate your main research goals.",
      "Expert Review: An academic reviewer performs an in-depth reading and analysis of the manuscript.",
      "Report Preparation: The reviewer writes an objective, detailed critique focusing on structure, clarity, and presentation.",
      "Delivery: You receive a comprehensive review report with clear, numbered, actionable recommendations."
    ],
    researcherProvides: [
      "The full or partial draft of the manuscript to be reviewed (Word or PDF).",
      "A list of specific concerns or questions you want the reviewer to address."
    ],
    deliverables: [
      "Comprehensive Manuscript Review Report containing structured, actionable feedback.",
      "Checklist of key improvements to address before submission."
    ]
  },
  {
    id: 'manuscript-editing',
    name: 'PROFESSIONAL MANUSCRIPT EDITING',
    slug: 'manuscript-editing',
    description: "In-depth academic editing to improve language, clarity, consistency, structure, readability and professional presentation.",
    price: '$1,000',
    timeline: '7 - 10 Business Days',
    inclusions: [
      "Line-by-line editing for grammar, spelling, punctuation, and syntax",
      "Enhancement of academic vocabulary, tone, and sentence flow",
      "Elimination of wordiness and jargon for maximum clarity",
      "Ensuring consistency in terminology, formatting, and numbering style",
      "Detailed feedback notes explaining key linguistic changes"
    ],
    overview: "Our premium academic editing service provides an in-depth line-by-line edit of your manuscript. We refine academic language, improve sentence structure, enhance clarity, eliminate ambiguity, and elevate the overall readability and professional presentation while fully preserving your original voice and intellectual meaning.",
    whoItsFor: [
      "Non-native English-speaking researchers seeking to meet high international linguistic standards",
      "Scholars wanting to polish their writing to sound elegant, precise, and authoritative",
      "Authors with complete drafts that require advanced line-editing to improve flow and eliminate redundancy"
    ],
    process: [
      "Submission: You upload your manuscript (preferably in editable format like Word).",
      "Line Editing: A native-level academic editor refines the text sentence by sentence.",
      "Quality Audit: A senior editor reviews the changes to ensure strict academic quality and consistency.",
      "Editor Feedback: Critical comments and suggestions are annotated directly in the document.",
      "Delivery: You receive a tracked-changes copy showing every edit, along with a clean final version."
    ],
    researcherProvides: [
      "Complete draft of the manuscript in an editable file format.",
      "Preferred English dialect (e.g., American vs. British English) and any specific journal style guides."
    ],
    deliverables: [
      "Tracked-Changes Document showing all revisions made by the editor.",
      "Clean copy of the polished, ready-to-use manuscript.",
      "Editor's summary report and general writing suggestions."
    ]
  },
  {
    id: 'manuscript-revision',
    name: 'MANUSCRIPT REVISION & REWRITING',
    slug: 'manuscript-revision',
    description: "Substantial refinement of an existing manuscript through restructuring, rewriting and revision while preserving the author's original research, meaning and intellectual contribution.",
    price: '$1,050',
    timeline: '10 - 14 Business Days',
    inclusions: [
      "Substantial restructuring of sections to build a strong, logical narrative arc",
      "Direct rewriting of weak or repetitive sentences to enhance scientific impact",
      "Assistance incorporating reviewer feedback or major revisions systematically",
      "Optimization of transitions between methodology, results, and discussion",
      "Strict academic editing and formatting check"
    ],
    overview: "A highly intensive, collaborative service for researchers who need to execute major revisions, restructure critical arguments, or substantially rewrite sections of their manuscript. This service preserves your original research findings, experimental methodology, and intellectual contribution, while transforming the presentation into a powerful, clear, and cohesive scientific narrative.",
    whoItsFor: [
      "Researchers responding to major revision requests from journal editors or reviewers",
      "Authors with rich research data and findings that are currently obscured by weak structure or poor narrative flow",
      "Scholars seeking to turn long, unfocused theses or research notes into highly structured, concise journal papers"
    ],
    process: [
      "Consultation: We review your manuscript, raw research inputs, and any reviewer/editor feedback.",
      "Structural Planning: We create a structural blueprint mapping out the necessary revisions.",
      "Rewriting & Revision: Our specialist editor executes major rewrites and section restructuring.",
      "Author Review: A collaborative check ensures all rewritten sections accurately represent your scientific findings.",
      "Final Polish: Comprehensive editing for syntax, grammar, and formatting consistency.",
      "Delivery: Final rewritten manuscript with a detailed transition report."
    ],
    researcherProvides: [
      "The draft manuscript, complete authentic research findings, experimental datasets, and methodology notes.",
      "Original peer-review/editor comments (if responding to a journal revision request).",
      "Strict assurance that the research, data, and experimental outcomes are real, unmanipulated, and authored by you."
    ],
    deliverables: [
      "Substantially revised and rewritten manuscript of publication-ready quality.",
      "Revision matrix detailing how the editor/reviewer comments were addressed (if applicable).",
      "Detailed editorial report on the structural rationale."
    ]
  }
];

function ServiceDetail({ pkg, onSelect, onBack }: { pkg: ServicePackage, onSelect: () => void, onBack: () => void }) {
  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-10 md:gap-14 animate-in fade-in duration-300">
      
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer bg-transparent border-0 p-0"
        >
          <X className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span>Back to All Research Services</span>
        </button>
      </div>

      {/* Header section with pricing */}
      <div className="bg-[#faf5f5] rounded-[32px] border border-slate-200/60 p-8 md:p-12 relative overflow-hidden shadow-2xs">
        <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-purple-200/20 blur-[80px] pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex-1 flex flex-col gap-4">
            <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-150 text-[10px] font-bold font-mono tracking-widest px-3 py-1 rounded-full uppercase w-fit">
              <Sparkles className="w-3 h-3" />
              <span>Celesté Premium Service</span>
            </div>
            
            <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight text-slate-900 leading-tight uppercase">
              {pkg.name}
            </h1>
            
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {pkg.description}
            </p>

            <div className="flex flex-col gap-2 mt-3 max-w-xl">
              <div className="flex items-center gap-1.5 bg-white text-slate-700 border border-slate-200/80 px-3 py-1.5 rounded-full text-[10px] font-bold font-mono w-fit">
                <Clock className="w-3.5 h-3.5 text-purple-600" />
                <span>TIMELINE: Determined after review</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-normal">
                Timelines vary based on the manuscript, scope of work, target journal or conference, and applicable submission requirements. A timeline will be confirmed after the request is reviewed.
              </p>
            </div>
          </div>

          {/* Pricing & CTA box */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 md:p-8 flex flex-col gap-5 min-w-[260px] shadow-sm">
            <div>
              <span className="text-[10px] font-bold font-mono text-[#333] uppercase tracking-wider block mb-1">Professional Fee</span>
              <span className="font-display font-black text-3xl text-slate-900 tracking-tight">{pkg.price}</span>
            </div>
            
            <button
              onClick={onSelect}
              className="w-full py-3 bg-slate-900 hover:bg-purple-950 text-white font-bold rounded-xl text-xs tracking-wide transition-all shadow-sm hover:shadow-md cursor-pointer text-center"
            >
              Select Service
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Overview / Who it's for */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {/* Service Overview */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-600" />
            <span>Service Overview</span>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {pkg.overview}
          </p>
        </div>

        {/* Who it's for */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <span>Who it's for</span>
          </h3>
          <ul className="flex flex-col gap-3">
            {pkg.whoItsFor.map((item, i) => (
              <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Grid: What's Included / Deliverables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {/* What's Included */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>What's Included</span>
          </h3>
          <ul className="flex flex-col gap-2.5">
            {pkg.inclusions.map((item, i) => (
              <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                <span className="w-4.5 h-4.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3 h-3 stroke-[3px]" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Deliverables */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            <span>Deliverables</span>
          </h3>
          <ul className="flex flex-col gap-3">
            {pkg.deliverables.map((item, i) => (
              <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                <span className="text-purple-600 font-bold font-mono text-[10px] mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Grid: Process / What Researcher Provides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {/* Process */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-purple-600" />
            <span>Process</span>
          </h3>
          <ul className="flex flex-col gap-3">
            {pkg.process.map((item, i) => (
              <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center text-[10px] font-bold font-mono flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* What the Researcher Provides */}
        <div className="bg-white border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-4 shadow-3xs">
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight flex items-center gap-2">
            <PenTool className="w-5 h-5 text-purple-600" />
            <span>What the Researcher Provides</span>
          </h3>
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2 bg-slate-50 border border-slate-200/60 rounded px-2.5 py-1 w-fit">
            Research Guidelines
          </div>
          <ul className="flex flex-col gap-3">
            {pkg.researcherProvides.map((item, i) => (
              <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                <span className="text-slate-400 font-bold font-mono text-[10px] mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Research Integrity Section */}
      <div className="bg-slate-50/50 border border-slate-200/60 rounded-[24px] p-8 flex flex-col gap-5 shadow-3xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <h3 className="font-display font-bold text-xs tracking-wider text-slate-800 uppercase">
            Research Integrity
          </h3>
        </div>
        
        <div className="flex flex-col gap-4 text-xs text-slate-600 leading-relaxed max-w-4xl">
          <p>
            Celesté provides professional manuscript preparation, editing,
            revision, formatting, and submission support based on research
            and intellectual contributions supplied by the author.
          </p>
          <p>
            Authors retain ownership of their work and responsibility for its
            accuracy and integrity.
          </p>
          <p>
            Publication and acceptance decisions remain with the relevant
            conference, journal, or publisher.
          </p>
        </div>
      </div>

    </div>
  );
}

export default function ResearchServicesView({ user, onNavigate }: ResearchServicesViewProps) {
  const formRef = useRef<HTMLDivElement>(null);

  // States
  const [activeDetailSlug, setActiveDetailSlug] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');

  // Google Form Pre-fill Entry IDs Configuration
  // These are set up to match typical pre-fill parameter conventions on Google Forms.
  const GOOGLE_FORM_CONFIG = {
    baseUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSe3XwkBmfG-7GG_b5e03OMEVI-FQtY7-QukJRIB3IXmpYMGlw/viewform',
    entryServiceId: 'entry.1098451842', // Pre-fill Selected Service
    entryNameId: 'entry.1834749201',    // Pre-fill Name
    entryEmailId: 'entry.1485903920',   // Pre-fill Email
  };

  const getGoogleFormIframeUrl = () => {
    const matchedPkg = WRITING_PACKAGES.find(p => p.id === selectedServiceId);
    const serviceText = matchedPkg 
      ? `${matchedPkg.name} — ${matchedPkg.price}` 
      : '';

    const params = new URLSearchParams();
    params.set('embedded', 'true');
    params.set('usp', 'sharing');
    params.set('ouid', '117519827416170165641');
    
    if (serviceText) {
      params.set(GOOGLE_FORM_CONFIG.entryServiceId, serviceText);
    }
    
    if (user) {
      params.set(GOOGLE_FORM_CONFIG.entryNameId, user.name || '');
      params.set(GOOGLE_FORM_CONFIG.entryEmailId, user.email || '');
    }

    return `${GOOGLE_FORM_CONFIG.baseUrl}?${params.toString()}`;
  };

  const getGoogleFormDirectUrl = () => {
    const matchedPkg = WRITING_PACKAGES.find(p => p.id === selectedServiceId);
    const serviceText = matchedPkg 
      ? `${matchedPkg.name} — ${matchedPkg.price}` 
      : '';

    const params = new URLSearchParams();
    params.set('usp', 'sharing');
    params.set('ouid', '117519827416170165641');
    if (serviceText) {
      params.set(GOOGLE_FORM_CONFIG.entryServiceId, serviceText);
    }
    
    if (user) {
      params.set(GOOGLE_FORM_CONFIG.entryNameId, user.name || '');
      params.set(GOOGLE_FORM_CONFIG.entryEmailId, user.email || '');
    }

    return `${GOOGLE_FORM_CONFIG.baseUrl}?${params.toString()}`;
  };

  // Listen to path changes for detail page routing
  useEffect(() => {
    const checkPath = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/research-services\/([^/]+)/);
      if (match) {
        setActiveDetailSlug(match[1]);
      } else {
        setActiveDetailSlug(null);
      }
    };

    checkPath();
    window.addEventListener('popstate', checkPath);
    return () => window.removeEventListener('popstate', checkPath);
  }, []);

  // Sync selectedServiceId with activeDetailSlug if direct hit or view details clicked
  useEffect(() => {
    if (activeDetailSlug) {
      const matched = WRITING_PACKAGES.find(p => p.slug === activeDetailSlug);
      if (matched) {
        setSelectedServiceId(matched.id);
      }
    }
  }, [activeDetailSlug]);

  const handleBackToList = () => {
    window.history.pushState(null, '', '/research-services');
    setActiveDetailSlug(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDetails = (pkg: ServicePackage) => {
    window.history.pushState(null, '', `/research-services/${pkg.slug}`);
    setActiveDetailSlug(pkg.slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectService = (pkg: ServicePackage) => {
    setSelectedServiceId(pkg.id);
    
    // Smoothly scroll down to the request form
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectFromDetail = (pkg: ServicePackage) => {
    setSelectedServiceId(pkg.id);
    
    // Smoothly scroll down to the request form
    setTimeout(() => {
      if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const currentPackages = WRITING_PACKAGES;
  const activePkg = WRITING_PACKAGES.find(p => p.slug === activeDetailSlug);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col gap-12 md:gap-20 text-slate-800 animate-in fade-in duration-300">
      
      {activePkg ? (
        <ServiceDetail 
          pkg={activePkg} 
          onBack={handleBackToList} 
          onSelect={() => handleSelectFromDetail(activePkg)} 
        />
      ) : (
        <>
          {/* 1. HEADER / INTRO */}
          <section className="text-center max-w-3xl mx-auto flex flex-col items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="inline-flex items-center gap-2 bg-purple-50/80 border border-purple-100/60 text-purple-950 font-mono text-[10px] font-bold tracking-widest px-3 py-1.5 rounded-full uppercase">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Celesté Workspace Support</span>
            </div>
            
            <h1 className="font-display font-black text-4xl md:text-5xl tracking-tight text-slate-900 leading-none">
              RESEARCH SERVICES
            </h1>
            
            <p className="font-display text-lg md:text-xl font-bold text-slate-700 max-w-2xl">
              Specialist support for ambitious research.
            </p>
            
            <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
              Professional writing and publication support, structured around your research needs.
            </p>

            <div className="flex flex-wrap gap-4 justify-center mt-2">
              <button
                onClick={() => {
                  const el = document.getElementById('categories-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                id="btn_explore_services"
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-2xl text-xs tracking-wide shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                Explore Services
              </button>
              
              <button
                onClick={() => {
                  if (formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                id="btn_request_service_hero"
                className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold rounded-2xl text-xs tracking-wide shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                Request a Service
              </button>
            </div>
          </section>

          {/* 2. CATEGORY TABS */}
          <section id="categories-section" className="flex flex-col gap-8 items-center scroll-mt-24">
            <div className="flex flex-col items-center gap-2 py-4">
              <h2 className="font-display font-black text-xl md:text-2xl tracking-tight text-slate-950 uppercase flex items-center gap-2.5">
                <PenTool className="w-5 h-5 text-purple-600" />
                <span>Writing & Publication Support</span>
              </h2>
              <div className="h-1 w-12 bg-purple-600 rounded-full" />
            </div>

            {/* 3 & 4. SERVICE CARDS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full items-stretch animate-in fade-in duration-300">
              {currentPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  id={`service_card_${pkg.id}`}
                  className="bg-white border border-slate-200/80 rounded-[24px] shadow-sm hover:shadow-xl hover:border-purple-300 hover:translate-y-[-4px] transition-all duration-200 p-8 flex flex-col justify-between group relative"
                >
                  {/* Subtle Violet Glow Hover Accent */}
                  <div className="absolute inset-0 rounded-[24px] bg-purple-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                  
                  <div>
                    {/* Package Icon Header */}
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700 mb-6 border border-purple-100">
                      <BookOpen className="w-5 h-5" />
                    </div>

                    {/* Package Name */}
                    <h3 className="font-display font-black text-lg text-slate-900 tracking-tight leading-tight uppercase mb-3">
                      {pkg.name}
                    </h3>

                    {/* Package Description */}
                    <p className="text-xs text-slate-500 leading-relaxed mb-6 line-clamp-3">
                      {pkg.description}
                    </p>

                    {/* Inclusions summary */}
                    <div className="border-t border-slate-100 pt-5 mb-8">
                      <h4 className="font-display text-[10px] font-extrabold tracking-wider uppercase text-slate-400 mb-3.5">
                        Key Inclusions
                      </h4>
                      <ul className="flex flex-col gap-2.5">
                        {pkg.inclusions.slice(0, 3).map((inc, i) => (
                          <li key={i} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
                            <span className="w-4.5 h-4.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <Check className="w-3 h-3 stroke-[3px]" />
                            </span>
                            <span className="truncate">{inc}</span>
                          </li>
                        ))}
                        {pkg.inclusions.length > 3 && (
                          <li className="text-[10px] text-purple-600 font-bold pl-7">
                            + {pkg.inclusions.length - 3} more features included
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Bottom Details Section (Aligned horizontally across all cards) */}
                  <div className="mt-auto border-t border-slate-100 pt-5 flex flex-col gap-5">
                    <div className="flex items-center justify-between gap-4">
                      {/* Price Prominently Displayed */}
                      <div className="flex flex-col">
                        <span className="text-[10px] text-[#333] font-mono uppercase tracking-wider block mb-0.5">Professional Fee</span>
                        <span className="font-display font-black text-lg text-slate-900 tracking-tight">{pkg.price}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleViewDetails(pkg)}
                        id={`btn_view_details_${pkg.id}`}
                        className="w-full py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold rounded-xl text-xs tracking-wide transition-all shadow-sm cursor-pointer text-center"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleSelectService(pkg)}
                        id={`btn_select_service_${pkg.id}`}
                        className="w-full py-2.5 bg-slate-900 hover:bg-purple-950 text-white font-bold rounded-xl text-xs tracking-wide transition-all shadow-sm cursor-pointer text-center"
                      >
                        Select Service
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* 8. REQUEST FORM */}
      <section
        id="request-form-section"
        ref={formRef}
        className="scroll-mt-24 max-w-4xl mx-auto w-full bg-slate-50/50 border border-slate-200/60 rounded-[32px] shadow-sm p-8 md:p-12 flex flex-col gap-8"
      >
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
          <div className="mx-auto w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="font-display font-black text-2xl md:text-3xl tracking-tight text-slate-900">
            Submit Your Research Request
          </h2>
          <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
            Share your research requirements and supporting materials with the Celesté Services team.
          </p>
        </div>

        {/* Unified Request Form Launchpad */}
        <div className="max-w-2xl mx-auto w-full mt-2">
          {/* Right Panel: Launch Action Portal */}
          <div className="w-full bg-slate-900 text-white rounded-[24px] p-6 md:p-8 flex flex-col justify-between gap-6 shadow-sm relative overflow-hidden">
            {/* Absolute decorative accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-extrabold text-purple-400 tracking-wider uppercase">Celesté Portal</span>
                <h3 className="font-display font-black text-lg tracking-tight">Access the Request Form</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Due to browser sandbox security settings, embedded Google Forms are restricted inside the application preview window. To ensure a seamless, secure experience with manuscript uploads, please open the official form directly in a new tab.
                </p>
              </div>

              {/* Autocomplete / pre-fill feedback */}
              <div className="bg-slate-800/80 border border-slate-700/50 rounded-xl p-4 flex flex-col gap-2.5">
                <span className="text-[9px] font-bold font-mono text-purple-400 uppercase tracking-wider">
                  Automatic Pre-fill Settings
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">Name: {user?.name || 'Anonymous Guest'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">Email: {user?.email || 'Guest Email'}</span>
                  </div>
                  <div className="col-span-1 md:col-span-2 flex items-center gap-2 border-t border-slate-700/60 pt-2 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">
                      Package: {selectedServiceId ? WRITING_PACKAGES.find(p => p.id === selectedServiceId)?.name : 'None selected'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={getGoogleFormDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded-xl text-xs tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer text-center"
              >
                <span>Open Request Form in New Tab</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="text-[10px] text-center text-slate-400 font-mono leading-relaxed">
                Your data is securely transmitted directly to Google's servers.
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
