/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuantaChatbot } from './components/QuantaChatbot';
import { NAV_ITEMS } from './data/missionData';
import { AboutProjectPage } from './pages/AboutProjectPage';
import { CommunicationsDataPage } from './pages/CommunicationsDataPage';
import { CosmicDistancePage } from './pages/CosmicDistancePage';
import { CostFeasibilityPage } from './pages/CostFeasibilityPage';
import { DevelopmentRoadmapPage } from './pages/DevelopmentRoadmapPage';
import { DocumentationCentrePage } from './pages/DocumentationCentrePage';
import { HomePage } from './pages/HomePage';
import { MissionArchitecturePage } from './pages/MissionArchitecturePage';
import { MissionExplorer3DPage } from './pages/MissionExplorer3DPage';
import { MissionJourneyPage } from './pages/MissionJourneyPage';
import { MissionOperationsPage } from './pages/MissionOperationsPage';
import { MissionOverviewPage } from './pages/MissionOverviewPage';
import { RiskAssessmentPage } from './pages/RiskAssessmentPage';
import { ScientificMotivationPage } from './pages/ScientificMotivationPage';
import { ScientificPayloadPage } from './pages/ScientificPayloadPage';
import { ScientificPhenomenaPage } from './pages/ScientificPhenomenaPage';
import { TrajectoryPropulsionPage } from './pages/TrajectoryPropulsionPage';
import type {
  DistanceContextState,
  ExplorerContextState,
  JourneyContextState,
  PageId,
  PayloadContextState,
  PhenomenaContextState,
} from './types/mission';

const VALID_PAGES = new Set<PageId>(NAV_ITEMS.map((item) => item.id));

function getPageFromLocation(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
  if (hash && VALID_PAGES.has(hash)) {
    return hash;
  }
  const pathSegment = window.location.pathname.replace(/^\/+|\/+$/g, '').trim() as PageId;
  return VALID_PAGES.has(pathSegment) ? pathSegment : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() => getPageFromLocation());
  const [explorerContext, setExplorerContext] = useState<ExplorerContextState>({
    selectedCraft: 'MC-00',
    selectedSubsystemId: 'mc-comms',
    explorationMode: 'full',
  });
  const [phenomenaContext, setPhenomenaContext] = useState<PhenomenaContextState | undefined>(
    undefined
  );
  const [distanceContext, setDistanceContext] = useState<DistanceContextState | undefined>(
    undefined
  );
  const [journeyContext, setJourneyContext] = useState<JourneyContextState | undefined>(
    undefined
  );
  const [payloadContext, setPayloadContext] = useState<PayloadContextState | undefined>(
    undefined
  );
  const [pendingPrompt, setPendingPrompt] = useState<{ id: number; text: string } | null>(null);
  const [quantaOpen, setQuantaOpen] = useState(false);

  useEffect(() => {
    const syncFromLocation = () => {
      setActivePage(getPageFromLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const item = NAV_ITEMS.find((nav) => nav.id === activePage);
    document.title =
      activePage === 'home' || !item
        ? 'Super Voyager - Exploring Beyond the Limits'
        : `${item.label} | Super Voyager`;

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const canonicalUrl =
      activePage === 'home' || !item
        ? 'https://super-voyager-sv001-mss-ssrl.ai.studio/'
        : `https://super-voyager-sv001-mss-ssrl.ai.studio/${activePage}`;
    canonical.setAttribute('href', canonicalUrl);
  }, [activePage]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    const targetPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskQuantaFromExplorer = (prompt: string, ctx: ExplorerContextState) => {
    setExplorerContext(ctx);
    setPendingPrompt({ id: Date.now(), text: prompt });
  };

  const handleAskQuantaFromPhenomena = (prompt: string, ctx: PhenomenaContextState) => {
    setPhenomenaContext(ctx);
    setPendingPrompt({ id: Date.now(), text: prompt });
  };

  const handleAskQuantaFromDistance = (prompt: string, ctx: DistanceContextState) => {
    setDistanceContext(ctx);
    setPendingPrompt({ id: Date.now(), text: prompt });
  };

  const handleAskQuantaFromJourney = (prompt: string, ctx: JourneyContextState) => {
    setJourneyContext(ctx);
    setPendingPrompt({ id: Date.now(), text: prompt });
  };

  const handleAskQuantaFromPayload = (prompt: string, ctx: PayloadContextState) => {
    setPayloadContext(ctx);
    setPendingPrompt({ id: Date.now(), text: prompt });
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'overview':
        return <MissionOverviewPage onNavigate={handleNavigate} />;
      case 'motivation':
        return <ScientificMotivationPage onNavigate={handleNavigate} />;
      case 'architecture':
        return <MissionArchitecturePage onNavigate={handleNavigate} />;
      case 'explorer':
        return (
          <MissionExplorer3DPage
            onNavigate={handleNavigate}
            onUpdateContext={setExplorerContext}
            onAskQuanta={handleAskQuantaFromExplorer}
          />
        );
      case 'phenomena':
        return (
          <ScientificPhenomenaPage
            onNavigate={handleNavigate}
            onUpdateContext={setPhenomenaContext}
            onAskQuanta={handleAskQuantaFromPhenomena}
          />
        );
      case 'distance':
        return (
          <CosmicDistancePage
            onNavigate={handleNavigate}
            onUpdateContext={setDistanceContext}
            onAskQuanta={handleAskQuantaFromDistance}
          />
        );
      case 'journey':
        return (
          <MissionJourneyPage
            onNavigate={handleNavigate}
            onUpdateContext={setJourneyContext}
            onAskQuanta={handleAskQuantaFromJourney}
          />
        );
      case 'payload':
        return (
          <ScientificPayloadPage
            onNavigate={handleNavigate}
            onUpdateContext={setPayloadContext}
            onAskQuanta={handleAskQuantaFromPayload}
          />
        );
      case 'trajectory':
        return <TrajectoryPropulsionPage onNavigate={handleNavigate} />;
      case 'operations':
        return <MissionOperationsPage onNavigate={handleNavigate} />;
      case 'communications':
        return <CommunicationsDataPage onNavigate={handleNavigate} />;
      case 'cost':
        return <CostFeasibilityPage onNavigate={handleNavigate} />;
      case 'roadmap':
        return <DevelopmentRoadmapPage onNavigate={handleNavigate} />;
      case 'risk':
        return <RiskAssessmentPage onNavigate={handleNavigate} />;
      case 'documentation':
        return <DocumentationCentrePage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutProjectPage onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#071525] text-white pb-20 md:pb-0">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={handleNavigate} />
      <QuantaChatbot
        activePage={activePage}
        onNavigate={handleNavigate}
        explorerContext={explorerContext}
        phenomenaContext={phenomenaContext}
        distanceContext={distanceContext}
        journeyContext={journeyContext}
        payloadContext={payloadContext}
        pendingPrompt={pendingPrompt}
        isOpen={quantaOpen}
        onToggleOpen={setQuantaOpen}
      />
      <MobileBottomNav
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenQuanta={() => setQuantaOpen(true)}
      />
      <OfflineIndicator />
    </div>
  );
}
