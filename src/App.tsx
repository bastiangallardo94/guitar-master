import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProviders } from "./lib/app-state";
import { PracticeProvider } from "./lib/practice";
import { UpdateProvider } from "./components/layout/UpdateManager";
import { AppShell } from "./components/layout/AppShell";
import { NotFoundPage } from "./pages/NotFoundPage";

const HomePage = lazy(() =>
  import("./pages/HomePage").then((module) => ({ default: module.HomePage })),
);
const ModulePage = lazy(() =>
  import("./pages/ModulePage").then((module) => ({ default: module.ModulePage })),
);
const IndexPage = lazy(() =>
  import("./pages/IndexPage").then((module) => ({ default: module.IndexPage })),
);
const TrainingPage = lazy(() =>
  import("./pages/TrainingPage").then((module) => ({ default: module.TrainingPage })),
);
const ToolsPage = lazy(() =>
  import("./pages/ToolsPage").then((module) => ({ default: module.ToolsPage })),
);
const SongLabPage = lazy(() =>
  import("./pages/SongLabPage").then((module) => ({ default: module.SongLabPage })),
);
const SongbookPage = lazy(() =>
  import("./pages/SongbookPage").then((module) => ({ default: module.SongbookPage })),
);
const ProgressPage = lazy(() =>
  import("./pages/ProgressPage").then((module) => ({ default: module.ProgressPage })),
);

function PageFallback() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-[1180px] items-center justify-center px-6">
      <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]" />
        Cargando…
      </div>
    </div>
  );
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

  return (
    <AppProviders>
      <PracticeProvider>
        <UpdateProvider>
          <BrowserRouter basename={basename}>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<HomePage />} />
                <Route path="indice" element={<IndexPage />} />
                <Route path="entrenamiento" element={<TrainingPage />} />
                <Route path="herramientas" element={<ToolsPage />} />
                <Route path="canciones" element={<SongLabPage />} />
                <Route path="cancionero" element={<SongbookPage />} />
                <Route path="progreso" element={<ProgressPage />} />
                <Route path=":sectionId" element={<ModulePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
          </BrowserRouter>
        </UpdateProvider>
      </PracticeProvider>
    </AppProviders>
  );
}
