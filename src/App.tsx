import React, { useState } from "react";
import { PhaseId } from "./types";
import { Header } from "./components/Header";
import { PhaseNav } from "./components/PhaseNav";
import { DatasetExplorer } from "./components/DatasetExplorer";
import { PipelinePyTorch } from "./components/PipelinePyTorch";
import { TrainingSimulator } from "./components/TrainingSimulator";
import { RestorationStudio } from "./components/RestorationStudio";
import { CodeExplorer } from "./components/CodeExplorer";
import { HackathonGuide } from "./components/HackathonGuide";
import { GeminiAssistantModal } from "./components/GeminiAssistantModal";
import { PYTHON_PROJECT_FILES } from "./utils/pythonCodeTemplates";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import confetti from "canvas-confetti";

export default function App() {
  const [activePhase, setActivePhase] = useState<PhaseId>(8); // Default to Phase 8 Streamlit Studio!
  const [completedPhases, setCompletedPhases] = useState<PhaseId[]>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const [isGeminiModalOpen, setIsGeminiModalOpen] = useState<boolean>(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);

  // Download entire PyTorch GitHub Hackathon repository as a ZIP file
  const handleDownloadZip = async () => {
    try {
      setIsDownloadingZip(true);
      const zip = new JSZip();

      // Add all Python codebase files to zip
      PYTHON_PROJECT_FILES.forEach((file) => {
        zip.file(file.path, file.content);
      });

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "Semiconductor-Restoration-AppliedMaterials-Hackathon.zip");

      // Celebrate export
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("Failed to generate ZIP export:", err);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleSelectPhase = (phase: PhaseId) => {
    setActivePhase(phase);
    if (!completedPhases.includes(phase)) {
      setCompletedPhases((prev) => [...prev, phase]);
    }
  };

  const handleProceedToNextPhase = () => {
    if (activePhase < 10) {
      const nextPhase = (activePhase + 1) as PhaseId;
      setActivePhase(nextPhase);
      if (!completedPhases.includes(nextPhase)) {
        setCompletedPhases((prev) => [...prev, nextPhase]);
      }
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Header */}
      <Header
        activePhase={activePhase}
        onOpenGeminiModal={() => setIsGeminiModalOpen(true)}
        onDownloadZip={handleDownloadZip}
        isDownloadingZip={isDownloadingZip}
      />

      {/* Phase Stepper Navigation */}
      <PhaseNav
        activePhase={activePhase}
        onSelectPhase={handleSelectPhase}
        completedPhases={completedPhases}
      />

      {/* Main Content Area */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activePhase === 1 || activePhase === 2 ? (
          <DatasetExplorer onProceedToNextPhase={handleProceedToNextPhase} />
        ) : activePhase === 3 || activePhase === 4 ? (
          <PipelinePyTorch onProceedToNextPhase={handleProceedToNextPhase} />
        ) : activePhase === 5 ? (
          <TrainingSimulator onProceedToNextPhase={handleProceedToNextPhase} />
        ) : activePhase === 6 || activePhase === 7 || activePhase === 8 ? (
          <RestorationStudio />
        ) : activePhase === 9 ? (
          <CodeExplorer onDownloadZip={handleDownloadZip} isDownloadingZip={isDownloadingZip} />
        ) : (
          <HackathonGuide onDownloadZip={handleDownloadZip} isDownloadingZip={isDownloadingZip} />
        )}
      </main>

      {/* Footer */}
      <footer id="app-footer" className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Applied Materials AI Hackathon • Production SEM Image Restoration System</span>
          <span className="text-emerald-400 font-semibold">PyTorch • OpenCV • DnCNN • SRCNN • Streamlit</span>
        </div>
      </footer>

      {/* Gemini AI Copilot Modal */}
      <GeminiAssistantModal
        isOpen={isGeminiModalOpen}
        onClose={() => setIsGeminiModalOpen(false)}
      />

    </div>
  );
}
