import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Layout } from './components/layout/Layout';
import { NellyAvatar } from './components/nelly/NellyAvatar';
import { PrivacyHandshake } from './assets/Privacy-Shield/PrivacyHandshake';
import { CognitiveHandshake } from './components/AI-Coach/CognitiveHandshake';
import { TenantLogin } from './components/auth/TenantLogin';
import { useTenantStore } from './store/tenantStore';
import { useNellyStore } from './store/nellyStore';
import { AnimatePresence, motion } from 'framer-motion';

import { TourManager } from './components/agent/TourManager';
import { GEAROverlay } from './components/ui/GEAROverlay';
import { BBSCorrectiveActionOverlay } from './components/agent/BBSCorrectiveActionOverlay';
import { ErgoMicroPrompt } from './components/callcenter/ErgoMicroPrompt';
import { DemoVideoModal } from './components/demo/DemoVideoModal';

// Dynamic React.lazy Code-Splitting for all feature pages
const LivePostureTelemetry = lazy(() => import('./features/posture/LivePostureTelemetry').then(m => ({ default: m.LivePostureTelemetry })));
const ExecutiveBriefing = lazy(() => import('./features/dashboard/ExecutiveBriefing').then(m => ({ default: m.ExecutiveBriefing })));
const GEARDashboardPage = lazy(() => import('./features/dashboard/GEARDashboardPage').then(m => ({ default: m.GEARDashboardPage })));
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const TrainingPage = lazy(() => import('./features/training/TrainingPage').then(m => ({ default: m.TrainingPage })));
const ChecklistPage = lazy(() => import('./features/checklist/ChecklistPage').then(m => ({ default: m.ChecklistPage })));
const RiskPage = lazy(() => import('./features/risk/RiskPage').then(m => ({ default: m.RiskPage })));
const TeamPage = lazy(() => import('./features/team/TeamPage').then(m => ({ default: m.TeamPage })));
const SelfAssessmentPage = lazy(() => import('./features/assessment/SelfAssessmentPage').then(m => ({ default: m.SelfAssessmentPage })));
const RiskyBehaviorsPage = lazy(() => import('./features/risk/RiskyBehaviorsPage').then(m => ({ default: m.RiskyBehaviorsPage })));
const AdminPortal = lazy(() => import('./features/admin/AdminPortal').then(m => ({ default: m.AdminPortal })));
const MasterAdminPortal = lazy(() => import('./features/admin/MasterAdminPortal').then(m => ({ default: m.MasterAdminPortal })));
const HRDashboard = lazy(() => import('./features/hr/HRDashboard').then(m => ({ default: m.HRDashboard })));
const HQTechnicalDemo = lazy(() => import('./features/demo/HQTechnicalDemo').then(m => ({ default: m.HQTechnicalDemo })));
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const ReportsPage = lazy(() => import('./features/reports/ReportsPage').then(m => ({ default: m.ReportsPage })));
const InvoicePage = lazy(() => import('./features/invoices/InvoicePage').then(m => ({ default: m.InvoicePage })));
const CompanionHub = lazy(() => import('./components/CompanionHub').then(m => ({ default: m.CompanionHub })));
const SmartBreakTimer = lazy(() => import('./components/SmartBreakTimer').then(m => ({ default: m.SmartBreakTimer })));
const SOPGenerator = lazy(() => import('./components/SOPGenerator').then(m => ({ default: m.SOPGenerator })));
const StatutoryErgonomicsModule = lazy(() => import('./features/compliance/StatutoryErgonomicsModule').then(m => ({ default: m.StatutoryErgonomicsModule })));
const EnterpriseTrustCenter = lazy(() => import('./features/trust/EnterpriseTrustCenter').then(m => ({ default: m.EnterpriseTrustCenter })));
const GovernanceAssurancePage = lazy(() => import('./features/governance/GovernanceAssurancePage').then(m => ({ default: m.GovernanceAssurancePage })));
import { VoiceGovernanceTour } from './components/governance/VoiceGovernanceTour';

// Architectural alias components
export const Spinal3D = RiskyBehaviorsPage;
export const RiskyBehaviors = RiskPage;
export const TrainingModule = TrainingPage;
export const SelfAssessment = SelfAssessmentPage;

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ModuleErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Module rendering caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400 max-w-md">
              <h3 className="text-base font-bold text-white mb-1">Module Rendering Notice</h3>
              <p className="text-xs text-gray-300">
                The requested view encountered a rendering issue. Returning to the Safety Command Centre.
              </p>
            </div>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                this.props.onReset?.();
              }}
              className="px-4 py-2 bg-ohs-orange hover:bg-ohs-orange/90 text-ohs-navy font-black text-xs rounded-xl shadow-md cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

const VALID_TAB_IDS = new Set([
  'dashboard',
  'executive', 'stewardship', 'executive-briefing',
  '3d-spinal', '3d spinal', 'spinal3d', '3d-spine', '3d spine', 'spinal-3d', 'spinal', 'spine', '3d', 'spine-viewer', 'spine-simulation', 'posture', 'nelly',
  'risks', 'risk', 'risky-behaviours', 'risky behaviours', 'risky-behaviors', 'risky behaviors', 'riskybehaviours', 'riskybehaviors', 'risky-behaviour', 'risky-behavior', 'behaviours', 'behaviors',
  'training', 'trainings', 'training-module', 'training module', 'trainingmodule', 'certification', 'curriculum',
  'assessment', 'assessments', 'self-assessment', 'self assessment', 'self-assessments', 'self assessments', 'selfassessment', 'selfassessments', 'workspaces', 'statutory-assessment', 'wfh-assessment',
  'calculators', 'calculator', 'biomechanical-calculators', 'reba', 'rula', 'niosh', 'wbgt',
  'companion-hub', 'ground-zero', 'companion',
  'smart-breaks', 'smart-break', 'mobility-engine', 'breaks',
  'sop-generator', 'sop', 'iso-45001',
  'checklist', 'kiosk', 'daily-checklist',
  'cognitive-handshake', 'handshake', 'ergonomics-handshake',
  'fatigue', 'telemetry', 'gear', 'prizm', 'driver-telemetry',
  'hr', 'hr-dashboard', 'hr-compliance', 'compliance',
  'invoices', 'invoice', 'billing',
  'reports', 'analytics', 'audit-logs', 'regulatory-logs',
  'trust-center', 'trust', 'enterprise-licensing',
  'statutory-governance', 'statutory-ergonomics', 'gn-r1589',
  'governance', 'governance-assurance', 'assurance',
  'settings', 'team', 'admin', 'master-admin', 'demo', 'tenant-portal',
]);

export function normalizeTabId(id: string): string {
  const norm = (id || '').toLowerCase().trim();
  return VALID_TAB_IDS.has(norm) ? norm : 'executive';
}

function renderTabContent(activeTab: string, setActiveTab: (id: string) => void) {
  const tab = normalizeTabId(activeTab);

  switch (tab) {
    case 'dashboard':
      return <DashboardPage />;

    case 'executive':
    case 'stewardship':
    case 'executive-briefing':
      return <ExecutiveBriefing onNavigate={setActiveTab} />;

    // 3D Spinal & Posture Telemetry
    case '3d-spinal':
    case '3d spinal':
    case 'spinal3d':
    case '3d-spine':
    case '3d spine':
    case 'spinal-3d':
    case 'spinal':
    case 'spine':
    case '3d':
    case 'spine-viewer':
    case 'spine-simulation':
    case 'posture':
    case 'nelly':
      return <RiskyBehaviorsPage />;

    // Risky Behaviours Monitoring
    case 'risks':
    case 'risk':
    case 'risky-behaviours':
    case 'risky behaviours':
    case 'risky-behaviors':
    case 'risky behaviors':
    case 'riskybehaviours':
    case 'riskybehaviors':
    case 'risky-behaviour':
    case 'risky-behavior':
    case 'behaviours':
    case 'behaviors':
      return <RiskPage />;

    // Ergonomics Training & Certification / Modules
    case 'training':
    case 'trainings':
    case 'training-module':
    case 'training module':
    case 'trainingmodule':
    case 'certification':
    case 'curriculum':
      return <TrainingPage />;

    // Self-Risk Assessments & Statutory Workspaces
    case 'assessment':
    case 'assessments':
    case 'self-assessment':
    case 'self assessment':
    case 'self-assessments':
    case 'self assessments':
    case 'selfassessment':
    case 'selfassessments':
    case 'workspaces':
    case 'statutory-assessment':
    case 'wfh-assessment':
      return <SelfAssessmentPage key="assessment" initialView="workspaces" />;

    // Biomechanical Calculators (REBA/RULA/NIOSH/WBGT)
    case 'calculators':
    case 'calculator':
    case 'biomechanical-calculators':
    case 'reba':
    case 'rula':
    case 'niosh':
    case 'wbgt':
      return <SelfAssessmentPage key="calculators" initialView="calculators" />;

    // Ground-Zero Human Co-Pilot Companion
    case 'companion-hub':
    case 'ground-zero':
    case 'companion':
      return <CompanionHub />;

    // Smart Break & Mobility Engine
    case 'smart-breaks':
    case 'smart-break':
    case 'mobility-engine':
    case 'breaks':
      return <SmartBreakTimer />;

    // Organic SOP & ISO 45001 Generator
    case 'sop-generator':
    case 'sop':
    case 'iso-45001':
      return <SOPGenerator />;

    // Daily Workstation Safety Checklist
    case 'checklist':
    case 'kiosk':
    case 'daily-checklist':
      return <ChecklistPage />;

    // Ergonomics Cognitive Handshake
    case 'cognitive-handshake':
    case 'handshake':
    case 'ergonomics-handshake':
      return <CognitiveHandshake isInlinePage={true} />;

    // Driver & Shift Fatigue Telemetry
    case 'fatigue':
    case 'telemetry':
    case 'gear':
    case 'prizm':
    case 'driver-telemetry':
      return <GEARDashboardPage />;

    // HR & Compliance Dashboard
    case 'hr':
    case 'hr-dashboard':
    case 'hr-compliance':
    case 'compliance':
      return <HRDashboard />;

    // Assessment PDF Invoices & Billing
    case 'invoices':
    case 'invoice':
    case 'billing':
      return <InvoicePage />;

    // Analytics & Regulatory Audit Logs
    case 'reports':
    case 'analytics':
    case 'audit-logs':
    case 'regulatory-logs':
      return <ReportsPage />;

    // Trust Center & Enterprise Licensing
    case 'trust-center':
    case 'trust':
    case 'enterprise-licensing':
      return <EnterpriseTrustCenter />;

    // Unified OHS & AI Governance Assurance Console
    case 'governance':
    case 'governance-assurance':
    case 'assurance':
      return <GovernanceAssurancePage />;

    // Statutory Ergonomics Governance (GN R1589 + ISO 45001)
    case 'statutory-governance':
    case 'statutory-ergonomics':
    case 'gn-r1589':
      return <StatutoryErgonomicsModule />;

    // Settings & Portal
    case 'settings':
      return <SettingsPage />;
    case 'team':
      return <TeamPage />;
    case 'admin':
      return <AdminPortal />;
    case 'master-admin':
      return <MasterAdminPortal />;

    // Default route: Executive Briefing fallback instead of blank DOM
    default:
      return <ExecutiveBriefing onNavigate={setActiveTab} />;
  }
}

function App() {
  const { companyId, isAdmin, userId } = useTenantStore();
  const [activeTab, setActiveTabRaw] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname === '/governance' ? 'governance' : 'executive',
  );
  const setActiveTab = (id: string) => {
    const next = normalizeTabId(id);
    setActiveTabRaw(next);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const targetPath = next === 'governance' ? '/governance' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.replaceState({}, '', targetPath);
      }
    }
  };
  const normalizedTab = normalizeTabId(activeTab);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === '/governance') {
        setActiveTabRaw('governance');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const {
    isLiveTelemetryOpen,
    setIsLiveTelemetryOpen,
    isDemoModalOpen,
    setIsDemoModalOpen,
    isWorkspaceModalOpen,
    setIsWorkspaceModalOpen,
  } = useNellyStore();
  const hasBootstrappedDemoRef = useRef(false);

  // Auto-initialize into Sovereign Health Ltd (COMP-001) demo workspace on initial load (zero login wall)
  useEffect(() => {
    if (hasBootstrappedDemoRef.current) return;
    hasBootstrappedDemoRef.current = true;
    const state = useTenantStore.getState();
    if (!state.companyId && !state.isAdmin) {
      state.login('COMP-001', 'usr-sarah', false);
    }
  }, []);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isLiveTelemetryOpen) {
        setIsLiveTelemetryOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLiveTelemetryOpen, setIsLiveTelemetryOpen]);

  if (activeTab === 'demo') {
    return (
      <Suspense fallback={<div className="p-8 text-center text-ohs-orange font-mono">Loading Demo...</div>}>
        <HQTechnicalDemo onExit={() => setActiveTab('executive')} />
      </Suspense>
    );
  }

  return (
    <div className="w-full max-w-full min-h-screen overflow-x-hidden bg-[#030712] text-white font-sans flex flex-col box-border">
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        <PrivacyHandshake />
        <CognitiveHandshake />
        <TourManager setActiveTab={setActiveTab} />

        <NellyAvatar />
        <VoiceGovernanceTour onOpenGovernance={() => setActiveTab('governance')} />
        <GEAROverlay />
        <BBSCorrectiveActionOverlay />
        <DemoVideoModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} />
        {(isWorkspaceModalOpen || activeTab === 'tenant-portal') && (
          <TenantLogin
            onClose={() => {
              setIsWorkspaceModalOpen(false);
              if (activeTab === 'tenant-portal') setActiveTab('executive');
            }}
            onSuccess={() => {
              setIsWorkspaceModalOpen(false);
              setActiveTab('executive');
            }}
          />
        )}
        
        {/* Isolated to ErgoSafe Call-Centre Pilot Tenant; never loads hardcoded across other tenants */}
        {companyId === 'COMP-ODX-01' && (
          <ErgoMicroPrompt currentUser={userId || 'ODX-AGT-01'} />
        )}

        {/* Global Live Posture Telemetry Modal (Instant 1-Click Launch from Any Screen) */}
        <AnimatePresence>
          {isLiveTelemetryOpen && (
            <div 
              className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
              onClick={() => setIsLiveTelemetryOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-slate-950/95 border-2 border-emerald-500/50 rounded-3xl shadow-[0_0_80px_rgba(16,185,129,0.3)] overflow-hidden"
              >
                {/* Modal Top Bar */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10 bg-slate-900/95 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center w-3.5 h-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base md:text-lg font-black text-white tracking-wide uppercase flex items-center gap-2">
                        AI Posture Wingman <span className="text-emerald-400">— Live Edge Telemetry</span>
                      </h2>
                      <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
                        Real-Time MediaPipe Vision • GN R1589 & POPIA Compliant • Zero Cloud Uploads
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsLiveTelemetryOpen(false)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/10 hover:bg-red-500/20 text-white hover:text-red-300 border border-white/20 hover:border-red-500/40 rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer"
                    title="Exit Live Posture Monitor"
                  >
                    <span>✕ Exit Monitor</span>
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-3 sm:p-6 overflow-y-auto flex-1 min-h-0">
                  <Suspense fallback={
                    <div className="p-12 text-center text-emerald-400 font-mono text-sm flex items-center justify-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>Initializing Edge Vision Engine...</span>
                    </div>
                  }>
                    <LivePostureTelemetry
                      autoStart={true}
                      onClose={() => setIsLiveTelemetryOpen(false)}
                      onNavigateToStatutory={() => {
                        setIsLiveTelemetryOpen(false);
                        setActiveTab('statutory-governance');
                      }}
                    />
                  </Suspense>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="w-full max-w-full min-h-screen flex flex-col flex-1 min-h-0 overflow-x-hidden">
          <ModuleErrorBoundary key={normalizedTab} onReset={() => setActiveTab('executive')}>
            <Suspense fallback={
              <div className="flex-1 flex items-center justify-center p-12 text-slate-400 font-mono text-xs min-h-[240px]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-ohs-orange animate-ping" />
                  <span>Loading Module...</span>
                </div>
              </div>
            }>
              <motion.div
                key={normalizedTab}
                initial={{ opacity: 0.92, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.14 }}
                data-testid="active-tab-content"
                data-active-tab={normalizedTab}
                className="w-full max-w-full flex-1 min-h-0 flex flex-col overflow-x-hidden"
              >
                {renderTabContent(normalizedTab, setActiveTab)}
              </motion.div>
            </Suspense>
          </ModuleErrorBoundary>
        </div>
      </Layout>
    </div>
  );
}

export default App;
