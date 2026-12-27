// Adding a page: the 5 steps are in the root CLAUDE.md ("New page = 5 steps") and docs/WEBSITE-REFERENCE.md.

import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import NotesPanel from './components/NotesPanel';
import Home from './pages/Home';
import SiteGate from './components/SiteGate';
import RouteFallback from './pages/RouteFallback';
import Boundary, { RouteBoundary } from './components/errors/Boundary';
import './App.css';

// Every page but Home loads on demand, so a first visit downloads Home and the nav, not every tool on the site.
// A chunk that fails after a deploy reaches RouteBoundary, whose notifier reloads once
// (components/errors/chunkReload.js).
const DailyIdiom = lazy(() => import('./pages/DailyIdiom'));
const DailyIdiomWidget = lazy(() => import('./pages/DailyIdiomWidget'));
const ScheduleWidget = lazy(() => import('./pages/ScheduleWidget'));
const Lexicon = lazy(() => import('./pages/vocabVault/Lexicon'));
const QATracker = lazy(() => import('./pages/qaTracker/QATracker'));
const RSMarket = lazy(() => import('./pages/RSMarket'));
const GooglePhotos = lazy(() => import('./pages/GooglePhotos'));
const MymdbApp = lazy(() => import('./pages/myMdb/MymdbApp'));
const GitmonApp = lazy(() => import('./pages/gitmon/GitmonApp'));
const BashmonApp = lazy(() => import('./pages/bashmon/BashmonApp'));
const SignalLostApp = lazy(() => import('./pages/signalLost/SignalLostApp'));
const PokeredApp = lazy(() => import('./pages/pokeredPage/PokeredApp'));
const TkbApp = lazy(() => import('./pages/knowledgeBase/TkbApp'));
const DlabApp = lazy(() => import('./pages/dlab/DlabApp'));
const CodeTrialsApp = lazy(() => import('./pages/codeTrials/CodeTrialsApp'));
const PogoTracker = lazy(() => import('./pages/pogoTracker/PogoTracker'));
const PogoRaidsApp = lazy(() => import('./pages/pogoRaids/PogoRaidsApp'));
const AntiquityQuestApp = lazy(() => import('./pages/antiquityQuest/AntiquityQuestApp'));
const StashMapApp = lazy(() => import('./pages/stashMap/StashMapApp'));
const MedalDexApp = lazy(() => import('./pages/medalDex/MedalDexApp'));
const PogoFiltersApp = lazy(() => import('./pages/pogoFilters/PogoFiltersApp'));
const FitnessTrackerApp = lazy(() => import('./pages/fitnessTracker/FitnessTrackerApp'));
const TimerToolApp = lazy(() => import('./pages/timerTool/TimerToolApp'));
const LeagueBuildApp = lazy(() => import('./pages/leagueBuild/LeagueBuildApp'));
const OrbitApp = lazy(() => import('./pages/orbit/OrbitApp'));
const PlanningSheetApp = lazy(() => import('./pages/planningSheet/PlanningSheetApp'));
const VocabVaultApp = lazy(() => import('./pages/vocabVault/VocabVaultApp'));
const EftShoppingApp = lazy(() => import('./pages/eftShopping/EftShoppingApp'));
const TranscriptToolApp = lazy(() => import('./pages/transcriptTool/TranscriptToolApp'));
const AfrotcApp = lazy(() => import('./pages/afrotc/AfrotcApp'));
const ListenPage = lazy(() => import('./pages/listen/ListenPage'));
const ShelfDbApp = lazy(() => import('./pages/shelfDb/ShelfDbApp'));
const CrashTest = lazy(() => import('./pages/CrashTest'));

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          {/* The nav and the page fail independently: a broken dropdown must
              not take the page down, and a broken page must not take away the
              way out. */}
          <Boundary scope="nav" title="The site nav stopped working." resetId="nav">
            <Navbar />
          </Boundary>
          <Boundary scope="notes" title="Notes stopped working." resetId="notes">
            <NotesPanel />
          </Boundary>
          <RouteBoundary>
          <Suspense fallback={<div style={{ padding: '80px 24px', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/daily-idiom" element={<DailyIdiom />} />
            <Route path="/daily-idiom-widget" element={<DailyIdiomWidget />} />
            <Route path="/schedule-widget" element={<ScheduleWidget />} />
            <Route path="/google-photos" element={<GooglePhotos />} />
            <Route path="/mymdb/*"       element={<MymdbApp />} />
            <Route path="/gitmon/*"     element={<GitmonApp />} />
            <Route path="/bashmon/*"    element={<BashmonApp />} />
            <Route path="/signal-lost/*" element={<SignalLostApp />} />
            <Route path="/pokered/*"    element={<PokeredApp />} />
            <Route path="/code-trials/*" element={<CodeTrialsApp />} />
            <Route path="/antiquityquest/*" element={<AntiquityQuestApp />} />
            <Route path="/stashmap/*" element={<StashMapApp />} />
            <Route path="/medaldex/*" element={<MedalDexApp />} />
            <Route path="/pogo-filters/*" element={<PogoFiltersApp />} />
            <Route path="/timer-tool/*" element={<TimerToolApp />} />
            <Route path="/league-build/*" element={<LeagueBuildApp />} />
            <Route path="/orbit/*" element={<OrbitApp />} />
            <Route path="/planning-sheet" element={<PlanningSheetApp />} />
            <Route path="/listen" element={<ListenPage />} />
            <Route path="/shelfdb/*" element={<ShelfDbApp />} />

            {/* Abbreviated tools use their abbreviation as the URL. Old paths
                and any casing still resolve — see routeAliases.js + the
                RouteFallback catch-all below. */}
            {/* caseSensitive so /mft does NOT quietly match here — React Router
                matches case-insensitively by default, which would leave the
                address bar showing whatever casing was typed. Falling through
                to RouteFallback instead redirects to the canonical /MFT. */}
            <Route path="/MFT/*" caseSensitive element={<FitnessTrackerApp />} />
            {/* The Lexicon word sort is part of Vocab Vault but keeps its own full-screen page. */}
            <Route path="/VV/lexicon" caseSensitive element={<Lexicon />} />
            <Route path="/VV/*" caseSensitive element={<VocabVaultApp />} />
            <Route path="/TKB/*" caseSensitive element={<SiteGate><TkbApp /></SiteGate>} />
            <Route path="/DLAB/*" caseSensitive element={<DlabApp />} />
            <Route path="/QA" caseSensitive element={<QATracker />} />
            <Route path="/RS" caseSensitive element={<RSMarket />} />
            <Route path="/POGO" caseSensitive element={<PogoTracker />} />
            <Route path="/POGO-RAIDS/*" caseSensitive element={<PogoRaidsApp />} />
            <Route path="/EFTsh/*" caseSensitive element={<EftShoppingApp />} />
            <Route path="/AFROTC/*" caseSensitive element={<AfrotcApp />} />
            {/* Deliberately absent from SITE_LINKS — this one is reached by
                typing the URL, not from the nav or Home. Its HubLink is the
                only tie back to the rest of the site. */}
            <Route path="/TT/*" caseSensitive element={<TranscriptToolApp />} />

            {/* Dev only. Throws four different ways so each layer of the error
                system can be seen catching (or correctly not catching) one.
                Vite drops the whole branch from the production bundle. */}
            {import.meta.env.DEV && <Route path="/crash-test" element={<CrashTest />} />}

            <Route path="*" element={<RouteFallback />} />
          </Routes>
          </Suspense>
          </RouteBoundary>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
