import { useState } from "react";
import { Home } from "./pages/Home";
import { Training } from "./pages/Training";
import { Analysis } from "./pages/Analysis";
import { useStats } from "./hooks/useStats";
import { useTheme } from "./hooks/useTheme";

type View =
  | { name: "home" }
  | { name: "training"; mode: string }
  | { name: "analysis" };

export default function App() {
  const [view, setView] = useState<View>({ name: "home" });
  const { stats, log, examHistory, record, saveExam, reset } = useStats();
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
      {view.name === "home" && (
        <Home
          stats={stats}
          theme={theme}
          onToggleTheme={toggle}
          onSelectMode={(mode) => setView({ name: "training", mode })}
          onOpenAnalysis={() => setView({ name: "analysis" })}
          onResetStats={reset}
        />
      )}
      {view.name === "training" && (
        <Training
          mode={view.mode}
          byMode={stats.byMode}
          log={log}
          onBack={() => setView({ name: "home" })}
          onRecord={record}
          onSaveExam={saveExam}
        />
      )}
      {view.name === "analysis" && (
        <Analysis
          stats={stats}
          log={log}
          examHistory={examHistory}
          onBack={() => setView({ name: "home" })}
        />
      )}
    </div>
  );
}
