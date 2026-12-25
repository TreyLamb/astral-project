// Adding a page: the 5 steps are in the root CLAUDE.md ("New page = 5 steps") and docs/WEBSITE-REFERENCE.md.

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import NotesPanel from './components/NotesPanel';
import Home from './pages/Home';
import DailyIdiom from './pages/DailyIdiom';
import DailyIdiomWidget from './pages/DailyIdiomWidget';
import ScheduleWidget from './pages/ScheduleWidget';
import Lexicon from './pages/vocabVault/Lexicon';
import QATracker from './pages/qaTracker/QATracker';
import RSMarket from './pages/RSMarket';
import GooglePhotos from './pages/GooglePhotos';
import MymdbApp from './pages/myMdb/MymdbApp';
import GitmonApp from './pages/gitmon/GitmonApp';
import BashmonApp from './pages/bashmon/BashmonApp';
import SignalLostApp from './pages/signalLost/SignalLostApp';
import PokeredApp from './pages/pokeredPage/PokeredApp';
import TkbApp from './pages/knowledgeBase/TkbApp';
import SiteGate from './components/SiteGate';
import DlabApp from './pages/dlab/DlabApp';
import CodeTrialsApp from './pages/codeTrials/CodeTrialsApp';
import PogoTracker from './pages/pogoTracker/PogoTracker';
import PogoRaidsApp from './pages/pogoRaids/PogoRaidsApp';
import AntiquityQuestApp from './pages/antiquityQuest/AntiquityQuestApp';
import StashMapApp from './pages/stashMap/StashMapApp';
import MedalDexApp from './pages/medalDex/MedalDexApp';
import PogoFiltersApp from './pages/pogoFilters/PogoFiltersApp';
import FitnessTrackerApp from './pages/fitnessTracker/FitnessTrackerApp';
import TimerToolApp from './pages/timerTool/TimerToolApp';
import LeagueBuildApp from './pages/leagueBuild/LeagueBuildApp';
import OrbitApp from './pages/orbit/OrbitApp';
import PlanningSheetApp from './pages/planningSheet/PlanningSheetApp';
import VocabVaultApp from './pages/vocabVault/VocabVaultApp';
import EftShoppingApp from './pages/eftShopping/EftShoppingApp';
import TranscriptToolApp from './pages/transcriptTool/TranscriptToolApp';
import AfrotcApp from './pages/afrotc/AfrotcApp';
import ListenPage from './pages/listen/ListenPage';
import ShelfDbApp from './pages/shelfDb/ShelfDbApp';
import RouteFallback from './pages/RouteFallback';
import CrashTest from './pages/CrashTest';
import Boundary, { RouteBoundary } from './components/errors/Boundary';
import './App.css';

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
          </RouteBoundary>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
