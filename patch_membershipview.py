import re

with open('src/components/MembershipView.tsx', 'w') as f:
    f.write('''/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ArrowUpRight,
  ShieldCheck,
  Star,
  Users,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile, ResearchProject, PaymentTransaction } from '../types';
import { useToast } from './Toast';

interface MembershipViewProps {
  user: UserProfile | null;
  projects: ResearchProject[];
  onUpdateProfile: (updatedFields: Partial<UserProfile>) => Promise<void>;
  onAddTransaction: (tx: PaymentTransaction) => void;
  onNavigate: (view: string) => void;
}

const pricingPlans = [
  {
    id: 'explorer',
    name: 'CELESTÉ EXPLORER',
    price: '₹0',
    period: 'Forever',
    badge: 'FREE',
    badgeStyle: 'bg-slate-100 text-slate-600 border-slate-200',
    isFree: true,
    isPopular: false,
    description: 'Perfect for observing independent studies.',
    features: [
      '30 proposals/month',
      '5 collaborations',
      'Messaging',
      'Research Profile'
    ],
    cardStyle: 'bg-white border-slate-200/60 shadow-sm',
    btnStyle: 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
    ctaText: 'Get Started Free',
    ctaUrl: null
  },
  {
    id: 'scholar',
    name: 'CELESTÉ SCHOLAR',
    price: '₹3,000',
    period: 'month',
    badge: 'MOST POPULAR',
    badgeStyle: 'bg-purple-100 text-purple-700 border-purple-200',
    isFree: false,
    isPopular: true,
    description: 'For active researchers and co-authors.',
    features: [
      '100 proposals/month',
      '25 collaborations',
      'Featured Researcher Profile',
      'Priority Placement in Explore',
      'Advanced Insights',
      'Priority Support'
    ],
    cardStyle: 'bg-slate-900 border-slate-800 text-white shadow-2xl scale-105 z-10',
    btnStyle: 'bg-white text-slate-900 hover:bg-slate-100 border border-transparent',
    ctaText: 'Become a Scholar',
    ctaUrl: 'https://pages.razorpay.com/pl_TDirDvW2YIsgai/view'
  },
  {
    id: 'plus',
    name: 'CELESTÉ PLUS',
    price: '₹6,000',
    period: 'month',
    badge: 'POWER USER',
    badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
    isFree: false,
    isPopular: false,
    description: 'For heavy collaboration networks.',
    features: [
      '1,000 proposals/month',
      '100 collaborations',
      'Verified Badge',
      'Team Invitations',
      'Featured Placement',
      'Advanced Analytics',
      'Priority Support'
    ],
    cardStyle: 'bg-white border-slate-200/60 shadow-lg',
    btnStyle: 'bg-slate-900 text-white hover:bg-slate-800 border border-transparent',
    ctaText: 'Upgrade to Plus',
    ctaUrl: 'https://pages.razorpay.com/pl_TDipN8a91ORK6A/view'
  },
  {
    id: 'luminary',
    name: 'CELESTÉ LUMINARY',
    price: '₹50,000',
    period: 'year',
    badge: 'MOST EXCLUSIVE',
    badgeStyle: 'bg-amber-100 text-amber-700 border-amber-300',
    isFree: false,
    isPopular: false,
    description: 'Ultimate unlimited research pass.',
    features: [
      'Unlimited proposals',
      'Unlimited collaborations',
      'Premium Verification',
      'Dedicated Support',
      'White-Glove Onboarding',
      'Priority Feature Access',
      'Institutional Assistance'
    ],
    cardStyle: 'bg-gradient-to-br from-slate-50 to-amber-50/30 border-amber-200/50 shadow-lg',
    btnStyle: 'bg-amber-500 text-white hover:bg-amber-600 border border-transparent shadow-md',
    ctaText: 'Join Luminary',
    ctaUrl: 'https://pages.razorpay.com/pl_TDirDvW2YIsgai/view'
  }
];

const comparisonFeatures = [
  { name: 'Proposals', explorer: '30/mo', scholar: '100/mo', plus: '1,000/mo', luminary: 'Unlimited' },
  { name: 'Collaborations', explorer: '5', scholar: '25', plus: '100', luminary: 'Unlimited' },
  { name: 'Messaging', explorer: 'Standard', scholar: 'Priority', plus: 'Priority', luminary: 'VIP' },
  { name: 'Notifications', explorer: 'Basic', scholar: 'Advanced', plus: 'Advanced', luminary: 'Custom' },
  { name: 'Verification', explorer: '-', scholar: 'Standard', plus: 'Verified Badge', luminary: 'Premium Badge' },
  { name: 'Analytics', explorer: '-', scholar: 'Basic', plus: 'Advanced', luminary: 'Custom' },
  { name: 'Team Invitations', explorer: '-', scholar: '-', plus: 'Included', luminary: 'Included' },
  { name: 'Priority Support', explorer: '-', scholar: 'Included', plus: 'Included', luminary: 'Dedicated' },
  { name: 'White-Glove Onboarding', explorer: '-', scholar: '-', plus: '-', luminary: 'Included' },
];

export default function MembershipView({
  user,
  projects,
  onUpdateProfile,
  onAddTransaction,
  onNavigate,
}: MembershipViewProps) {
  const toast = useToast();

  const handleSubscribe = async (plan: typeof pricingPlans[0]) => {
    if (plan.isFree) {
      if (!user) {
        onNavigate('dashboard'); // Triggers auth gate
      } else {
        toast.info("You are already on the free Explorer plan!");
      }
      return;
    }
  };

  const getCheckoutUrl = (url: string | null) => {
    if (!url) return undefined;
    if (user && user.email) {
      return `${url}?email=${encodeURIComponent(user.email)}`;
    }
    return url;
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-16 lg:py-24 max-w-[1400px] mx-auto w-full selection:bg-purple-100 selection:text-purple-950 font-sans relative" id="pricing-page-root">
      
      {/* Background Soft Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[40%] right-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Hero Header Area */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="text-center max-w-3xl mx-auto mb-24" 
        id="pricing-header-area"
      >
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 mb-6 font-display">
          Choose Your Research Journey.
        </h1>
        <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto font-medium">
          From first-time researchers to institutions shaping the future, Celesté grows with your ambition.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => onNavigate('dashboard')}
            className="px-8 py-4 bg-slate-900 text-white rounded-full font-semibold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Get Started Free
          </button>
          <button 
            onClick={() => {
              document.getElementById('pricing-comparison-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-semibold hover:bg-slate-50 transition-all shadow-sm"
          >
            Compare Plans
          </button>
        </div>
      </motion.div>

      {/* Pricing Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-32 items-center" id="pricing-plans-grid">
        {pricingPlans.map((plan, index) => {
          const isCurrentPlan = user?.membershipType === plan.name || (!user?.isProMember && plan.isFree);
          
          return (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              key={plan.id}
              id={plan.id}
              className={`flex flex-col h-full justify-between rounded-3xl p-8 transition-all duration-500 relative group/card ${plan.cardStyle}`}
            >
              {/* Highlight ribbon for most popular */}
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-mono text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md shadow-purple-900/30 whitespace-nowrap">
                  {plan.badge}
                </div>
              )}
              
              {/* Top part */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  {!plan.isPopular && (
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider font-mono uppercase border ${plan.badgeStyle}`}>
                      {plan.badge}
                    </span>
                  )}
                  {isCurrentPlan && (
                    <span className="text-[10px] font-bold font-mono text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full ml-auto">
                      Current Plan
                    </span>
                  )}
                </div>
                
                <h3 className={`text-lg font-bold tracking-tight mb-3 font-display ${plan.isPopular ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
                <p className={`text-sm mb-8 leading-relaxed h-10 ${plan.isPopular ? 'text-slate-300' : 'text-slate-500'}`}>
                  {plan.description}
                </p>
                
                {/* Price */}
                <div className="flex items-baseline gap-1.5 mb-10">
                  <span className={`text-5xl font-black tracking-tight ${plan.isPopular ? 'text-white' : 'text-slate-900'}`}>{plan.price}</span>
                  {plan.period !== 'Forever' && (
                    <span className={`text-sm font-medium ${plan.isPopular ? 'text-slate-400' : 'text-slate-500'}`}>
                      / {plan.period}
                    </span>
                  )}
                </div>
                
                {/* Features List */}
                <ul className="flex flex-col gap-4 border-t border-slate-200/20 pt-8 mb-10">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm">
                      <div className="mt-0.5 flex-shrink-0">
                        {plan.isPopular ? (
                          <CheckCircle2 className="w-5 h-5 text-purple-400" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <span className={`font-medium ${plan.isPopular ? 'text-slate-200' : 'text-slate-700'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom CTA Actions */}
              <div className="mt-auto pt-4">
                {plan.isFree ? (
                  <button
                    id={`${plan.id}-btn`}
                    onClick={() => handleSubscribe(plan)}
                    className={`w-full py-4 text-center text-sm font-bold rounded-2xl transition-all duration-300 ${plan.btnStyle}`}
                  >
                    {plan.ctaText}
                  </button>
                ) : (
                  <a
                    id={`${plan.id}-payment-link`}
                    href={getCheckoutUrl(plan.ctaUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-4 text-center text-sm font-bold rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 ${plan.btnStyle}`}
                  >
                    {plan.ctaText}
                    <ArrowUpRight className="w-4 h-4 opacity-70" />
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Trust Section */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-20 border-y border-slate-200/50 mb-32"
      >
        <div className="text-center mb-12">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest font-mono">
            Trusted by researchers, founders, and innovators building the future.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto text-center">
          <div>
            <div className="text-4xl font-black text-slate-900 mb-2 font-display">10k+</div>
            <div className="text-sm text-slate-500 font-medium">Total Users</div>
          </div>
          <div>
            <div className="text-4xl font-black text-slate-900 mb-2 font-display">25k+</div>
            <div className="text-sm text-slate-500 font-medium">Total Projects</div>
          </div>
          <div>
            <div className="text-4xl font-black text-slate-900 mb-2 font-display">50k+</div>
            <div className="text-sm text-slate-500 font-medium">Collaborations</div>
          </div>
          <div>
            <div className="text-4xl font-black text-slate-900 mb-2 font-display">8k+</div>
            <div className="text-sm text-slate-500 font-medium">Active Researchers</div>
          </div>
        </div>
      </motion.div>

      {/* Comparison Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-32" 
        id="pricing-comparison-section"
      >
        <div className="text-center mb-16">
          <h3 className="text-3xl font-black text-slate-900 mb-4 font-display">Compare all features</h3>
          <p className="text-slate-500 font-medium">Find the perfect plan for your research needs.</p>
        </div>
        
        <div className="overflow-x-auto rounded-3xl border border-slate-200/60 shadow-sm bg-white">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr>
                <th className="py-6 px-8 border-b border-slate-200/60 bg-slate-50/50 font-semibold text-slate-900 w-1/4">Features</th>
                <th className="py-6 px-8 border-b border-slate-200/60 bg-slate-50/50 font-semibold text-slate-900 text-center">Explorer</th>
                <th className="py-6 px-8 border-b border-slate-200/60 bg-purple-50/30 font-bold text-purple-900 text-center">Scholar</th>
                <th className="py-6 px-8 border-b border-slate-200/60 bg-slate-50/50 font-semibold text-slate-900 text-center">Plus</th>
                <th className="py-6 px-8 border-b border-slate-200/60 bg-slate-50/50 font-semibold text-slate-900 text-center">Luminary</th>
              </tr>
            </thead>
            <tbody>
              {comparisonFeatures.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-5 px-8 border-b border-slate-200/40 text-sm font-medium text-slate-700">{row.name}</td>
                  <td className="py-5 px-8 border-b border-slate-200/40 text-sm text-slate-500 text-center">{row.explorer}</td>
                  <td className="py-5 px-8 border-b border-slate-200/40 text-sm font-medium text-purple-700 bg-purple-50/10 text-center">{row.scholar}</td>
                  <td className="py-5 px-8 border-b border-slate-200/40 text-sm text-slate-500 text-center">{row.plus}</td>
                  <td className="py-5 px-8 border-b border-slate-200/40 text-sm text-slate-500 text-center">{row.luminary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* FAQ Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto mb-32"
      >
        <div className="text-center mb-16">
          <h3 className="text-3xl font-black text-slate-900 mb-4 font-display">Frequently Asked Questions</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Why are subscriptions paid?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Celesté charges a subscription to maintain high-quality infrastructure, premium support, and advanced features for serious researchers. We do not sell your data or show ads.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Can I upgrade anytime?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Yes, you can upgrade your plan at any time. Your new limits and features will be unlocked immediately upon successful payment.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Do subscriptions renew automatically?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Subscriptions are currently one-time passes for the stated duration (month or year). You will need to renew manually unless you set up auto-pay with Razorpay.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">What happens when my subscription expires?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Your account will gracefully downgrade to the free Explorer plan. You won't lose any data, but your limits will be restricted to the free tier amounts.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Are subscriptions refundable?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">We offer a 7-day money-back guarantee if you are not satisfied with your premium membership. Contact support to request a refund.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Can I switch plans?</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Yes. Upgrading to a higher tier will prorate your existing subscription. Downgrading takes effect at the end of your current billing cycle.</p>
          </div>
        </div>
      </motion.div>

      {/* Footer CTA Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="text-center py-24 bg-slate-900 rounded-3xl max-w-5xl mx-auto px-6 relative overflow-hidden shadow-2xl" 
        id="pricing-footer-cta"
      >
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500/20 to-blue-500/10 pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-3xl md:text-5xl font-black text-white mb-6 font-display tracking-tight">
            Ready to build something extraordinary?
          </h2>
          <p className="text-slate-300 mb-10 max-w-2xl mx-auto text-lg">
            Join thousands of researchers pushing the boundaries of human knowledge on Celesté.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-8 py-4 bg-white text-slate-900 rounded-full font-bold hover:bg-slate-50 transition-all shadow-lg hover:-translate-y-0.5"
            >
              Start for Free
            </button>
            <button
              onClick={() => onNavigate('explore')}
              className="px-8 py-4 bg-slate-800 text-white rounded-full font-bold hover:bg-slate-700 transition-all border border-slate-700"
            >
              Explore Celesté
            </button>
          </div>
        </div>
      </motion.div>

    </div>
  );
}
''')
