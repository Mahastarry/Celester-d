/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useToast } from './Toast';
import { fetchCuratedHighlightsFromAppwrite } from '../lib/appwrite';
import { 
  Users, 
  Folder, 
  FileText, 
  Trophy, 
  ChevronDown, 
  ArrowRight, 
  Sparkles, 
  PlusCircle, 
  RefreshCw, 
  CheckCircle2, 
  BookOpen, 
  TrendingUp, 
  ExternalLink,
  Cpu,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Award,
  Book,
  Star,
  Search,
  Bookmark,
  Trash2,
  Copy,
  Check
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (view: string) => void;
  onOpenLegal: (page: string) => void;
}

// Module-level in-memory cache to fully eliminate permanent browser storage of user data
const inMemoryBookmarksCache: any[] = [];
const inMemoryAnalyticsCache = new Map<string, any[]>();

// Five highly detailed scenario slides for the interactive loop animation
const COLLAB_SLIDES = [
  {
    id: 1,
    proposalId: "PROPOSAL #409",
    proposalType: "STABLE MATCHING",
    proposalTitle: "Distributed Ledger Consensus",
    proposalDesc: "Verifiable matching for decentralized research verification protocol.",
    matchLabel: "Match quality",
    matchValue: "98.4%",
    matchWidth: "w-[94%]",
    blockId: "VERIFIED BLOCK #849",
    blockTitle: "Validation Completed",
    blockDesc: "Academic merit successfully signed by peer scholars.",
    network: "CELESTÉ NETWORK",
    statusText: "Consensus Achieved",
    theme: "violet",
    avatars: ["AV", "MK", "JS"],
    avatarColors: ["bg-violet-500", "bg-pink-500", "bg-teal-500"],
    gradientFrom: "from-violet-500",
    gradientTo: "to-indigo-600",
    glowColor: "rgba(139, 92, 246, 0.04)",
    laserColor: "#8b5cf6"
  },
  {
    id: 2,
    proposalId: "PROPOSAL #512",
    proposalType: "QUANTUM LOCK",
    proposalTitle: "Quantum Key Distribution Protocols",
    proposalDesc: "Post-quantum cryptographic key exchange models in satellite communications.",
    matchLabel: "Security margin",
    matchValue: "99.1%",
    matchWidth: "w-[99%]",
    blockId: "VERIFIED BLOCK #902",
    blockTitle: "Key Signature Verified",
    blockDesc: "Encryption algorithm proven mathematically sound via zero-knowledge proofs.",
    network: "SECURE SHIELD",
    statusText: "Zero-Knowledge Proof",
    theme: "cyan",
    avatars: ["TR", "LN", "XP"],
    avatarColors: ["bg-cyan-500", "bg-violet-500", "bg-pink-500"],
    gradientFrom: "from-cyan-500",
    gradientTo: "to-blue-600",
    glowColor: "rgba(6, 182, 212, 0.04)",
    laserColor: "#06b6d4"
  },
  {
    id: 3,
    proposalId: "PROPOSAL #308",
    proposalType: "BIO-EDITING",
    proposalTitle: "CRISPR Off-Target Modeling",
    proposalDesc: "Machine learning architectures for ultra-fast genomic sequencing simulation.",
    matchLabel: "Alignment score",
    matchValue: "96.7%",
    matchWidth: "w-[91%]",
    blockId: "VERIFIED BLOCK #711",
    blockTitle: "Peer Audit Succeeded",
    blockDesc: "Genomic safety metrics aligned across three external biological databases.",
    network: "BIO-COMPUTE",
    statusText: "Safety Audited",
    theme: "pink",
    avatars: ["DR", "HS", "YM"],
    avatarColors: ["bg-rose-500", "bg-emerald-500", "bg-amber-500"],
    gradientFrom: "from-pink-500",
    gradientTo: "to-rose-600",
    glowColor: "rgba(244, 63, 94, 0.04)",
    laserColor: "#f43f5e"
  },
  {
    id: 4,
    proposalId: "PROPOSAL #614",
    proposalType: "NEUTRINO DETECT",
    proposalTitle: "Deep Ice Neutrino Flux Models",
    proposalDesc: "Reconstructing interstellar particle origins with high-density sensor arrays.",
    matchLabel: "Signal coherence",
    matchValue: "97.2%",
    matchWidth: "w-[93%]",
    blockId: "VERIFIED BLOCK #439",
    blockTitle: "Sensor Coherence Calibrated",
    blockDesc: "Telemetry streams synchronized with deep-space observation satellites.",
    network: "HELIOS LABS",
    statusText: "Coherence Locked",
    theme: "amber",
    avatars: ["KP", "FL", "GW"],
    avatarColors: ["bg-amber-500", "bg-orange-600", "bg-indigo-500"],
    gradientFrom: "from-amber-500",
    gradientTo: "to-orange-600",
    glowColor: "rgba(245, 158, 11, 0.04)",
    laserColor: "#f59e0b"
  },
  {
    id: 5,
    proposalId: "PROPOSAL #773",
    proposalType: "SYNAPTIC MAP",
    proposalTitle: "Cortical Electrophysiological Mapping",
    proposalDesc: "High-fidelity signal reconstruction algorithms for neuroprosthetic devices.",
    matchLabel: "Decoder accuracy",
    matchValue: "95.8%",
    matchWidth: "w-[89%]",
    blockId: "VERIFIED BLOCK #518",
    blockTitle: "Interface Synchronized",
    blockDesc: "Neural decoder models successfully calibrated to high-frequency brainwaves.",
    network: "MINDLINK HUB",
    statusText: "Neural Lock Achieved",
    theme: "blue",
    avatars: ["SK", "MJ", "RD"],
    avatarColors: ["bg-blue-600", "bg-purple-500", "bg-teal-500"],
    gradientFrom: "from-blue-500",
    gradientTo: "to-indigo-600",
    glowColor: "rgba(59, 130, 246, 0.04)",
    laserColor: "#3b82f6"
  }
];

// Seeded pseudo-random generator to ensure stable, realistic organic growth without flickering on refresh
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateDailyData(year: number, month: number, day: number, previousDayValue?: number) {
  const seed = year * 1000 + month * 32 + day;
  const rand1 = seededRandom(seed);
  const rand2 = seededRandom(seed + 1);
  const rand3 = seededRandom(seed + 2);

  const monthDiff = (year - 2026) * 12 + (month - 1); // 0 for Jan 2026
  const baseLine = 14200 + monthDiff * 850; 

  let dailyValue = baseLine + Math.floor(rand1 * 1800) - 900;

  if (previousDayValue !== undefined) {
    dailyValue = Math.floor((previousDayValue * 0.4) + (dailyValue * 0.6));
  }

  let event: string | null = null;
  if (rand2 < 0.12) {
    const spikeType = Math.floor(rand3 * 4);
    if (spikeType === 0) {
      dailyValue += Math.floor(2500 + rand1 * 1800);
      event = "New Publication";
    } else if (spikeType === 1) {
      dailyValue += Math.floor(3200 + rand1 * 2200);
      event = "Featured Project";
    } else if (spikeType === 2) {
      dailyValue += Math.floor(2200 + rand1 * 1500);
      event = "Collaboration Request";
    } else {
      dailyValue += Math.floor(2400 + rand1 * 1600);
      event = "Profile Activity Spike";
    }
  }

  return {
    day,
    value: Math.max(1000, dailyValue),
    event
  };
}

const RESEARCH_HIGHLIGHTS = {
  journals: [],
  books: [],
  papers: []
};

export default function LandingPage({ onNavigate, onOpenLegal }: LandingPageProps) {
  const toast = useToast();
  // Chart interaction states
  const [hoveredIndex, setHoveredIndex] = useState<number>(3); // Default is Apr 22 (index 3)
  const [activeCategory, setActiveCategory] = useState<'journals' | 'books' | 'papers'>('journals');

  const [curatedHighlights, setCuratedHighlights] = useState<{
    journals: any[];
    books: any[];
    papers: any[];
  }>({ journals: [], books: [], papers: [] });
  const [isLoadingCurated, setIsLoadingCurated] = useState(true);

  useEffect(() => {
    async function loadCurated() {
      try {
        setIsLoadingCurated(true);
        const data = await fetchCuratedHighlightsFromAppwrite();
        if (data && data.length > 0) {
          const journals = data.filter(item => item.category === 'journals');
          const books = data.filter(item => item.category === 'books');
          const papers = data.filter(item => item.category === 'papers');
          setCuratedHighlights({ journals, books, papers });
        } else {
          setCuratedHighlights({ journals: [], books: [], papers: [] });
        }
      } catch (err) {
        console.warn("Failed to load curated highlights from Appwrite", err);
      } finally {
        setIsLoadingCurated(false);
      }
    }
    loadCurated();
  }, []);

  // Discovery Interactive Hub states
  const [hubTab, setHubTab] = useState<'curated' | 'search' | 'bookmarks'>('curated');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<'journals' | 'books' | 'papers' | 'all'>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<any | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [bookmarkedItems, setBookmarkedItems] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [collabSlideIndex, setCollabSlideIndex] = useState(0);
  const [isHoveringCollabSlide, setIsHoveringCollabSlide] = useState(false);

  // Initialize bookmarks from in-memory cache
  useEffect(() => {
    if (inMemoryBookmarksCache.length > 0) {
      setBookmarkedItems([...inMemoryBookmarksCache]);
    }
  }, []);

  // Auto-advance slide loop with clear interval support
  useEffect(() => {
    if (isHoveringCollabSlide) return;
    const interval = setInterval(() => {
      setCollabSlideIndex((prev) => (prev + 1) % COLLAB_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isHoveringCollabSlide]);

  // Save bookmarks helper
  const saveBookmarks = (items: any[]) => {
    setBookmarkedItems(items);
    inMemoryBookmarksCache.length = 0;
    items.forEach(item => inMemoryBookmarksCache.push(item));
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setSearchResult(null);

    try {
      const response = await fetch('/api/discovery/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, category: searchCategory }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to fetch academic metadata.');
      }

      const data = await response.json();
      setSearchResult(data);
    } catch (err: any) {
      setSearchError(err.message || 'An error occurred while fetching metadata.');
    } finally {
      setIsSearching(false);
    }
  };

  const toggleBookmark = (item: any) => {
    // Generate a unique ID if it doesn't have one
    const itemWithId = {
      ...item,
      id: item.id || `fetched-${Date.now()}`
    };
    const exists = bookmarkedItems.some((b) => b.title === itemWithId.title);
    if (exists) {
      const updated = bookmarkedItems.filter((b) => b.title !== itemWithId.title);
      saveBookmarks(updated);
    } else {
      const updated = [...bookmarkedItems, itemWithId];
      saveBookmarks(updated);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const carouselRef = React.useRef<HTMLDivElement>(null);
  const scroll = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth } = carouselRef.current;
      const scrollAmount = clientWidth * 0.75;
      carouselRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Determine current local timezone date
  const currentDate = React.useMemo(() => new Date(), []);
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // 1-indexed
  const currentDay = currentDate.getDate();

  const monthNames = React.useMemo(() => [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ], []);

  // Dynamic Month List Selection
  const availableMonths = React.useMemo(() => {
    const list: { year: number; month: number; key: string; label: string }[] = [];
    let yr = 2026;
    let mo = 1;
    while (yr < currentYear || (yr === currentYear && mo <= currentMonth)) {
      const isCurrent = (yr === currentYear && mo === currentMonth);
      list.push({
        year: yr,
        month: mo,
        key: `${yr}-${String(mo).padStart(2, '0')}`,
        label: isCurrent ? "This Month" : `${monthNames[mo - 1]} ${yr}`
      });
      mo++;
      if (mo > 12) {
        mo = 1;
        yr++;
      }
    }
    // Reverse list so newest is first in dropdown
    return list.reverse();
  }, [currentYear, currentMonth, monthNames]);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(() => {
    return `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  });

  const chartDataPoints = React.useMemo(() => {
    const matched = availableMonths.find(m => m.key === selectedMonthKey);
    if (!matched) return [];

    const { year, month } = matched;
    const key = `celeste_analytics_${year}-${String(month).padStart(2, '0')}`;
    const cached = inMemoryAnalyticsCache.get(key);

    const isCurrentMonth = (year === currentYear && month === currentMonth);
    const daysInMonth = new Date(year, month, 0).getDate();
    const limitDays = isCurrentMonth ? currentDay : daysInMonth;

    let parsed: any[] = [];
    if (cached) {
      parsed = cached;
    }

    // Generate or backfill
    if (parsed.length < limitDays) {
      const startDay = parsed.length + 1;
      let prevVal = parsed[parsed.length - 1]?.value;
      for (let d = startDay; d <= limitDays; d++) {
        const result = generateDailyData(year, month, d, prevVal);
        prevVal = result.value;
        parsed.push({
          day: d,
          dateLabel: `${monthNames[month - 1].substring(0, 3)} ${d}`,
          value: result.value,
          event: result.event
        });
      }
      inMemoryAnalyticsCache.set(key, parsed);
    }

    return parsed;
  }, [selectedMonthKey, currentYear, currentMonth, currentDay, availableMonths, monthNames]);

  // Map to SVG Coordinates
  const svgWidth = 620;
  const svgHeight = 160;
  const paddingLeft = 50;
  const paddingRight = 10;
  const chartWidth = svgWidth - paddingLeft - paddingRight;

  const maxVal = React.useMemo(() => {
    if (chartDataPoints.length === 0) return 1000;
    return Math.max(...chartDataPoints.map(d => d.value), 1000);
  }, [chartDataPoints]);

  const points = React.useMemo(() => {
    if (chartDataPoints.length === 0) return [];
    return chartDataPoints.map((item, idx) => {
      const x = paddingLeft + (idx / (chartDataPoints.length - 1)) * chartWidth;
      const y = svgHeight - (item.value / maxVal) * (svgHeight - 30);
      return {
        x,
        y,
        date: item.dateLabel,
        value: item.value,
        label: `${item.value.toLocaleString()} Interactions`,
        event: item.event
      };
    });
  }, [chartDataPoints, maxVal, chartWidth]);

  // Set default hovered index to the last point when chart loads or changes
  useEffect(() => {
    if (points.length > 0) {
      setHoveredIndex(points.length - 1);
    }
  }, [points.length]);

  const safeHoveredIndex = hoveredIndex >= 0 && hoveredIndex < points.length ? hoveredIndex : points.length - 1;
  const activePoint = points[safeHoveredIndex] || { x: 50, y: 160, date: '', value: 0, label: '', event: null };

  const linePath = React.useMemo(() => {
    return points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }, [points]);

  const areaPath = React.useMemo(() => {
    if (points.length === 0) return '';
    return `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${svgHeight} L ${points[0].x.toFixed(1)} ${svgHeight} Z`;
  }, [points, linePath]);

  const yLabels = React.useMemo(() => {
    return [
      Math.round(maxVal),
      Math.round(maxVal * 0.75),
      Math.round(maxVal * 0.5),
      Math.round(maxVal * 0.25),
      0
    ];
  }, [maxVal]);

  const totalMonthlyInteractions = React.useMemo(() => {
    return chartDataPoints.reduce((sum, d) => sum + d.value, 0);
  }, [chartDataPoints]);



  return (
    <div className="flex-1 flex flex-col relative bg-[#fcfbfe] -mx-6 md:-mx-8 lg:-mx-10 -my-6 md:-my-8 lg:-my-10 p-6 md:p-8 lg:p-10 overflow-y-auto scrollbar-thin">
      {/* Background Decorative Mesh Gradients / Glows */}
      <div className="absolute top-10 right-10 w-[500px] h-[500px] bg-purple-200/15 rounded-full filter blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-20 left-10 w-[400px] h-[400px] bg-indigo-100/20 rounded-full filter blur-[120px] pointer-events-none -z-10" />

      {/* ==================== HERO CARD ==================== */}
      <section className="w-full bg-gradient-to-br from-[#FAF9FD] via-[#F4F1FF] to-[#FAF9FD] border border-purple-100/60 rounded-[32px] p-8 md:p-12 lg:p-16 relative overflow-hidden shadow-xs mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-8 md:gap-4">
        {/* Visual Showcase: Research Collaboration Canvas */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 right-4 lg:right-10 w-[300px] sm:w-[360px] lg:w-[420px] h-[300px] sm:h-[360px] lg:h-[420px] bg-slate-50/50 rounded-[40px] border border-slate-100/80 shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)] hidden md:flex flex-col items-center justify-center p-6 overflow-hidden z-0 select-none group/canvas"
          onMouseEnter={() => setIsHoveringCollabSlide(true)}
          onMouseLeave={() => setIsHoveringCollabSlide(false)}
        >
          {/* Tech Grid Background with circular vignette */}
          <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#8b5cf6_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(244,241,255,0.8)_100%)] pointer-events-none" />

          {/* Interactive Live Collaboration Simulation */}
          <div 
            key={collabSlideIndex} 
            className="relative w-full h-full flex flex-col justify-between py-6 animate-slide-fade-in"
          >
            {/* Top Card: Active Proposal */}
            <div 
              style={{ boxShadow: `0 8px 30px ${COLLAB_SLIDES[collabSlideIndex].glowColor}` }}
              className="bg-white/95 backdrop-blur-md border border-slate-200/50 rounded-2xl p-4 transform hover:scale-[1.02] transition-transform duration-300 animate-float-card-1 relative z-10 w-[88%] self-start"
            >
              <style dangerouslySetInnerHTML={{__html: `
                @keyframes floatCard1 {
                  0%, 100% { transform: translateY(0px) rotate(0.5deg); }
                  50% { transform: translateY(-6px) rotate(-0.5deg); }
                }
                @keyframes floatCard2 {
                  0%, 100% { transform: translateY(0px) rotate(-0.5deg); }
                  50% { transform: translateY(6px) rotate(0.5deg); }
                }
                @keyframes laserTravel {
                  0% { stroke-dashoffset: 240; }
                  100% { stroke-dashoffset: 0; }
                }
                @keyframes slideFadeIn {
                  from { opacity: 0; transform: scale(0.96) translateY(5px); filter: blur(2px); }
                  to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
                }
                .animate-float-card-1 {
                  animation: floatCard1 6s ease-in-out infinite;
                }
                .animate-float-card-2 {
                  animation: floatCard2 7s ease-in-out infinite;
                }
                .animate-laser-travel {
                  animation: laserTravel 4s linear infinite;
                }
                .animate-slide-fade-in {
                  animation: slideFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
              `}} />
              
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-mono font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">
                  {COLLAB_SLIDES[collabSlideIndex].proposalId}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[9px] font-mono text-slate-400 font-bold">
                    {COLLAB_SLIDES[collabSlideIndex].proposalType}
                  </span>
                </span>
              </div>
              
              <h3 className="text-xs font-bold text-slate-800 tracking-tight font-sans truncate">
                {COLLAB_SLIDES[collabSlideIndex].proposalTitle}
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 mb-2 leading-normal h-8 overflow-hidden text-ellipsis line-clamp-2">
                {COLLAB_SLIDES[collabSlideIndex].proposalDesc}
              </p>
              
              {/* Review status bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-slate-400">{COLLAB_SLIDES[collabSlideIndex].matchLabel}</span>
                  <span className="text-violet-600 font-bold">{COLLAB_SLIDES[collabSlideIndex].matchValue}</span>
                </div>
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div className={`bg-gradient-to-r ${COLLAB_SLIDES[collabSlideIndex].gradientFrom} ${COLLAB_SLIDES[collabSlideIndex].gradientTo} h-full ${COLLAB_SLIDES[collabSlideIndex].matchWidth} rounded-full animate-pulse`} />
                </div>
              </div>
            </div>

            {/* Connecting Dynamic Energy Stream/Flow */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 400 400">
                <defs>
                  <linearGradient id={`laserGrad-${collabSlideIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={COLLAB_SLIDES[collabSlideIndex].laserColor} stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#ec4899" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                {/* Beautiful smooth bezier curve representing communication / research bridge */}
                <path d="M 120,130 C 180,210 220,190 280,270" fill="none" stroke="#f1f5f9" strokeWidth="3" strokeLinecap="round" />
                <path d="M 120,130 C 180,210 220,190 280,270" fill="none" stroke={`url(#laserGrad-${collabSlideIndex})`} strokeWidth="2.5" strokeDasharray="18 54" className="animate-laser-travel" strokeLinecap="round" />
              </svg>
            </div>

            {/* Bottom Card: Verification Ledger Node */}
            <div 
              style={{ boxShadow: `0 8px 30px ${COLLAB_SLIDES[collabSlideIndex].glowColor}` }}
              className="bg-white/95 backdrop-blur-md border border-slate-200/50 rounded-2xl p-4 transform hover:scale-[1.02] transition-transform duration-300 animate-float-card-2 relative z-10 w-[88%] self-end"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {COLLAB_SLIDES[collabSlideIndex].blockId}
                </span>
                <span className="text-[9px] font-mono text-slate-400 font-bold">
                  {COLLAB_SLIDES[collabSlideIndex].network}
                </span>
              </div>

              <h3 className="text-xs font-bold text-slate-800 tracking-tight font-sans truncate">
                {COLLAB_SLIDES[collabSlideIndex].blockTitle}
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 mb-2.5 leading-normal h-8 overflow-hidden text-ellipsis line-clamp-2">
                {COLLAB_SLIDES[collabSlideIndex].blockDesc}
              </p>
              
              {/* Collaboration avatars & checkmark */}
              <div className="flex items-center justify-between">
                <div className="flex -space-x-1.5 overflow-hidden">
                  {COLLAB_SLIDES[collabSlideIndex].avatars.map((av, idx) => (
                    <div 
                      key={idx} 
                      className={`w-5 h-5 rounded-full ${COLLAB_SLIDES[collabSlideIndex].avatarColors[idx]} border border-white flex items-center justify-center text-[8px] font-bold text-white`}
                    >
                      {av}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                  <svg className="w-3 h-3 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  {COLLAB_SLIDES[collabSlideIndex].statusText}
                </div>
              </div>
            </div>
          </div>

          {/* Manual Left/Right Controls on Hover */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setCollabSlideIndex((prev) => (prev - 1 + COLLAB_SLIDES.length) % COLLAB_SLIDES.length);
            }}
            className="absolute left-2 w-8 h-8 rounded-full bg-white/90 shadow-md border border-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 opacity-0 group-hover/canvas:opacity-100 transition-opacity duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 z-30 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setCollabSlideIndex((prev) => (prev + 1) % COLLAB_SLIDES.length);
            }}
            className="absolute right-2 w-8 h-8 rounded-full bg-white/90 shadow-md border border-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 opacity-0 group-hover/canvas:opacity-100 transition-opacity duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 z-30 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Slideshow Pagination Indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {COLLAB_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCollabSlideIndex(idx);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  collabSlideIndex === idx 
                    ? 'bg-violet-600 w-4 shadow-[0_1px_3px_rgba(139,92,246,0.3)]' 
                    : 'bg-slate-300 hover:bg-slate-400'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Content Side */}
        <div className="max-w-[100%] md:max-w-[55%] flex flex-col gap-6 relative z-10 text-left">
          {/* Tech badge/tag */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-white/75 backdrop-blur-md border border-purple-100/80 text-purple-700/90 text-[10.5px] sm:text-[11px] font-mono font-bold tracking-wider rounded-full w-fit">
            <svg className="w-3.5 h-3.5 text-purple-500 fill-purple-100 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span>CELESTÉ R&D COLLABORATION HUB v2.0</span>
          </div>

          {/* Large Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-[52px] tracking-tight text-slate-900 leading-[1.1] font-normal" style={{ fontFamily: '"Playfair Display", "Times New Roman", Georgia, serif' }}>
            Build. <span className="text-violet-600 font-medium italic">Collaborate.</span> <br />
            Publish.
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-base text-slate-500 leading-relaxed max-w-lg">
            Join world-class research collaborations, recruit peer evaluators, securely complete studies, and host legitimate, high-impact scientific publications.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mt-2">
            <button
              onClick={() => onNavigate('explore')}
              className="px-6 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/15 hover:shadow-indigo-500/25 active:scale-[0.98] transition-all duration-300 flex items-center gap-2 cursor-pointer group"
            >
              Explore Projects
              <ArrowRight className="w-4 h-4 text-violet-100 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('publish')}
              className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200/85 shadow-xs hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 flex items-center gap-2.5 cursor-pointer group"
            >
              <svg className="w-4.5 h-4.5 text-slate-500 group-hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 16 16 16 16 12" />
                <line x1="8" y1="8" x2="16" y2="16" />
              </svg>
              Publish Proposal
            </button>
          </div>
        </div>
      </section>

      {/* ==================== LEDGER & METRICS CONSOLE ==================== */}
      <section className="w-full bg-white rounded-3xl border border-slate-200/50 p-6 md:p-8 shadow-xs mb-8 relative overflow-hidden">
        {/* Background micro-dots pattern */}
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#3b82f6_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row gap-8 items-stretch relative z-10">
          
          {/* Left Column: 4 Stats Cards grouped in an elegant, dense grid */}
          <div className="flex-1 flex flex-col justify-between gap-6 min-w-0">
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] tracking-widest font-extrabold uppercase text-slate-400 font-mono">
                  NETWORK REAL-TIME PULSE
                </span>
              </div>
              <h3 className="font-sans font-extrabold text-xl text-slate-900 tracking-tight">Celesté Global Ledger Analytics</h3>
              <p className="text-xs text-slate-400 mt-1">Decentralized network coordinate and activity metrics synchronized in local time.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Stat 1 */}
              <div className="p-4 rounded-2xl bg-slate-50/40 border border-slate-100/80 hover:bg-slate-50/80 hover:border-slate-200/50 transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                    <Users className="w-4.5 h-4.5 text-purple-600" />
                  </div>
                  <span className="text-xs text-slate-400 font-bold font-mono">RESEARCHERS</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">12,482</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1">↑ 18.6% <span className="text-slate-400 font-normal">this month</span></span>
                </div>
              </div>

              {/* Stat 2 */}
              <div className="p-4 rounded-2xl bg-slate-50/40 border border-slate-100/80 hover:bg-slate-50/80 hover:border-slate-200/50 transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <Folder className="w-4.5 h-4.5 text-emerald-600" />
                  </div>
                  <span className="text-xs text-slate-400 font-bold font-mono">PROJECTS</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">3,240</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1">↑ 21.3% <span className="text-slate-400 font-normal">this month</span></span>
                </div>
              </div>

              {/* Stat 3 */}
              <div className="p-4 rounded-2xl bg-slate-50/40 border border-slate-100/80 hover:bg-slate-50/80 hover:border-slate-200/50 transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                    <FileText className="w-4.5 h-4.5 text-blue-600" />
                  </div>
                  <span className="text-xs text-slate-400 font-bold font-mono">PUBLICATIONS</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">1,894</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1">↑ 16.9% <span className="text-slate-400 font-normal">this month</span></span>
                </div>
              </div>

              {/* Stat 4 */}
              <div className="p-4 rounded-2xl bg-slate-50/40 border border-slate-100/80 hover:bg-slate-50/80 hover:border-slate-200/50 transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                    <Trophy className="w-4.5 h-4.5 text-amber-600" />
                  </div>
                  <span className="text-xs text-slate-400 font-bold font-mono">SUCCESS RATE</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">98.7%</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1">↑ 12.4% <span className="text-slate-400 font-normal">this month</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic SVG Activity Ledger Chart */}
          <div className="lg:w-[54%] xl:w-[58%] rounded-2xl border border-slate-100/80 bg-slate-50/30 p-5 flex flex-col justify-between relative min-w-0">
            
            {/* Chart Header Info */}
            <div className="flex items-center justify-between gap-4 mb-4 border-b border-slate-100/80 pb-3 flex-wrap">
              <div>
                <span className="text-[9px] font-mono font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  Real-time activity ledger
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-lg font-extrabold text-slate-900 font-sans tracking-tight">
                    {totalMonthlyInteractions.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">total interactions</span>
                </div>
              </div>

              {/* Month Selector Dropdown */}
              <div className="relative">
                <select
                  value={selectedMonthKey}
                  onChange={(e) => setSelectedMonthKey(e.target.value)}
                  className="bg-white border border-slate-200 hover:border-slate-300 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-purple-500/20 cursor-pointer pr-8 appearance-none transition-all"
                >
                  {availableMonths.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Interactive SVG Chart Stage */}
            <div className="relative w-full overflow-x-auto scrollbar-none py-1 flex items-center justify-center">
              <svg 
                className="overflow-visible min-w-[580px] w-full" 
                viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
                height={svgHeight}
              >
                <defs>
                  {/* Glowing Chart Gradient */}
                  <linearGradient id="chartGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </linearGradient>
                  
                  {/* Line Stroke Gradient */}
                  <linearGradient id="chartLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>

                {/* Y-Axis Horizontal Gridlines */}
                {yLabels.slice(0, 4).map((label, i) => {
                  const y = 30 + (i / 3) * (svgHeight - 60);
                  return (
                    <g key={i} className="opacity-40">
                      <line 
                        x1={paddingLeft} 
                        y1={y} 
                        x2={svgWidth - paddingRight} 
                        y2={y} 
                        stroke="#e2e8f0" 
                        strokeWidth="1" 
                        strokeDasharray="4 4" 
                      />
                      <text 
                        x={paddingLeft - 10} 
                        y={y + 3} 
                        textAnchor="end" 
                        className="text-[9px] font-mono font-bold fill-slate-400"
                      >
                        {label >= 1000 ? `${(label / 1000).toFixed(1)}k` : label}
                      </text>
                    </g>
                  );
                })}

                {/* Area under the path */}
                {points.length > 0 && (
                  <path 
                    d={areaPath} 
                    fill="url(#chartGlowGrad)" 
                    className="transition-all duration-300"
                  />
                )}

                {/* Beautiful smooth line */}
                {points.length > 0 && (
                  <path 
                    d={linePath} 
                    fill="none" 
                    stroke="url(#chartLineGrad)" 
                    strokeWidth="2.5" 
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-all duration-300"
                  />
                )}

                {/* Hover Interaction Guide Line */}
                {points[safeHoveredIndex] && (
                  <line 
                    x1={points[safeHoveredIndex].x} 
                    y1={30} 
                    x2={points[safeHoveredIndex].x} 
                    y2={svgHeight} 
                    stroke="#8b5cf6" 
                    strokeWidth="1" 
                    strokeDasharray="2 2"
                    className="opacity-60 transition-all duration-200"
                  />
                )}

                {/* Interactive coordinate points */}
                {points.map((p, idx) => (
                  <g 
                    key={idx}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(idx)}
                  >
                    {/* Wider invisible touch/hover target */}
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="12" 
                      fill="transparent" 
                    />
                    
                    {/* Visible outer circle on hover */}
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r={idx === safeHoveredIndex ? "6.5" : "3.5"} 
                      fill={idx === safeHoveredIndex ? "rgba(139, 92, 246, 0.25)" : "rgba(139, 92, 246, 0.1)"}
                      className="transition-all duration-200"
                    />

                    {/* Core solid center dot */}
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r={idx === safeHoveredIndex ? "3.5" : "2"} 
                      fill={idx === safeHoveredIndex ? "#6366f1" : "#8b5cf6"}
                      className="transition-all duration-200"
                    />
                  </g>
                ))}
              </svg>
            </div>

            {/* Interactive Point Metadata Panel */}
            <div className="mt-4 bg-white/95 backdrop-blur-md rounded-xl border border-slate-100 p-3.5 flex items-center justify-between gap-4 shadow-sm min-h-[58px] transition-all duration-300">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-full bg-violet-50 flex items-center justify-center flex-shrink-0 border border-violet-100">
                  <TrendingUp className="w-4.5 h-4.5 text-violet-600 animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    {activePoint.date || "Network status"}
                  </span>
                  <span className="text-xs font-extrabold text-slate-800 font-sans mt-0.5">
                    {activePoint.label || "0 Interactions"}
                  </span>
                </div>
              </div>
              
              {/* Event Milestone Tag */}
              {activePoint.event ? (
                <span className="text-[9.5px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 animate-fade-in flex items-center gap-1.5 shrink-0 max-w-[200px] sm:max-w-none truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-current" />
                  <span className="truncate">{activePoint.event}</span>
                </span>
              ) : (
                <span className="text-[9.5px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 shrink-0">
                  Stable Ledger Synchronized
                </span>
              )}
            </div>

          </div>
        </div>
      </section>




      {/* ==================== RECENT COLLABORATIONS ==================== */}
      <section className="bg-white rounded-3xl border border-slate-200/60 p-6 md:p-8 flex flex-col shadow-xs mb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-sans font-extrabold text-base text-slate-900 tracking-tight">Popular Collaborations</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Active workspace sync and coordination logs</p>
          </div>
          <button
            onClick={() => onNavigate('explore')}
            className="text-xs font-bold font-mono text-purple-600 hover:text-purple-800 transition-colors cursor-pointer bg-purple-50 hover:bg-purple-100/50 px-3 py-1.5 rounded-xl border border-purple-100/50"
          >
            View All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Collaboration Row 1 */}
          <div 
            onClick={() => onNavigate('dashboard')}
            className="p-4 bg-slate-50/50 hover:bg-emerald-50/10 border border-slate-200/50 hover:border-emerald-200/50 rounded-2xl cursor-pointer transition-all duration-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1 pr-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0">
                <Cpu className="w-5 h-5 text-emerald-600 animate-pulse" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="font-sans font-extrabold text-xs sm:text-sm text-slate-800 leading-tight group-hover:text-emerald-900 transition-colors">
                  AI in Healthcare Diagnostics
                </h4>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono mt-1.5">
                  <span>Lead: Dr. Evelyn Vance</span>
                  <span>•</span>
                  <span>Active Milestones: 3/4</span>
                </div>
              </div>
            </div>
            <span className="text-[9px] font-bold font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100 flex-shrink-0">
              In Progress
            </span>
          </div>

          {/* Collaboration Row 2 */}
          <div 
            onClick={() => onNavigate('dashboard')}
            className="p-4 bg-slate-50/50 hover:bg-purple-50/10 border border-slate-200/50 hover:border-purple-200/50 rounded-2xl cursor-pointer transition-all duration-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1 pr-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="font-sans font-extrabold text-xs sm:text-sm text-slate-800 leading-tight group-hover:text-purple-900 transition-colors">
                  Astrophysics Multi-Spectral Simulation
                </h4>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono mt-1.5">
                  <span>Lead: Prof. James Finch</span>
                  <span>•</span>
                  <span>Dataset Active Access Slot: Open</span>
                </div>
              </div>
            </div>
            <span className="text-[9px] font-bold font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded border border-purple-100 flex-shrink-0">
              Awaiting Data
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
