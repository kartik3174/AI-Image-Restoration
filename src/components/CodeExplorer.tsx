import React, { useState } from "react";
import { PYTHON_PROJECT_FILES } from "../utils/pythonCodeTemplates";
import { CodeFile } from "../types";
import { Folder, FileCode, Copy, Check, Download, FolderTree, Terminal, Code } from "lucide-react";

interface CodeExplorerProps {
  onDownloadZip: () => void;
  isDownloadingZip: boolean;
}

export const CodeExplorer: React.FC<CodeExplorerProps> = ({ onDownloadZip, isDownloadingZip }) => {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(PYTHON_PROJECT_FILES[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="code-explorer-container" className="space-y-8 text-slate-200 pb-12">
      
      {/* Header Card */}
      <div id="code-header-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-semibold uppercase tracking-wider mb-2">
          <FolderTree className="w-4 h-4" />
          <span>Phase 9 • Production Codebase & Modular Folder Architecture</span>
        </div>
        <h2 id="phase9-title" className="text-2xl font-bold text-white mb-2">
          GitHub-Ready Repository Codebase Explorer
        </h2>
        <p id="phase9-description" className="text-slate-400 text-sm max-w-3xl leading-relaxed">
          Inspect every file of the <code className="text-emerald-400 font-mono">Semiconductor-Restoration/</code> project. Fully modular Python PyTorch codebase equipped with dataset loaders, DnCNN & SRCNN architectures, loss functions, metrics, prediction CLI, and Streamlit app.
        </p>
      </div>

      {/* Main Grid: File Tree + Code Editor Viewer */}
      <div id="code-explorer-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col: File Tree Navigation */}
        <div id="file-tree-sidebar" className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-white flex items-center gap-2">
              <Folder className="w-4 h-4 text-amber-400" />
              Semiconductor-Restoration/
            </span>
            <button
              id="zip-download-tree-btn"
              onClick={onDownloadZip}
              disabled={isDownloadingZip}
              className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3 h-3" />
              <span>{isDownloadingZip ? "Exporting..." : "Zip Repo"}</span>
            </button>
          </div>

          <div id="file-tree-list" className="space-y-1 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin text-xs font-mono">
            {PYTHON_PROJECT_FILES.map((file) => {
              const isSelected = file.path === selectedFile.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2 transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-emerald-950 border-emerald-500 text-emerald-300 font-semibold shadow-sm"
                      : "bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 ${isSelected ? "text-emerald-400" : "text-slate-500"}`} />
                  <span className="truncate">{file.path.replace("Semiconductor-Restoration/", "")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Col: Code Viewer & Actions */}
        <div id="code-viewer-panel" className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-mono">
            <div>
              <span className="text-xs font-bold text-emerald-400 block">{selectedFile.path}</span>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">{selectedFile.description}</p>
            </div>

            <button
              onClick={handleCopyCode}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-sans transition-all cursor-pointer border border-slate-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied!" : "Copy Code"}</span>
            </button>
          </div>

          {/* Syntax Highlighted Code Viewer */}
          <div id="code-pre-block" className="bg-slate-950 border border-slate-800/90 rounded-lg p-4 overflow-x-auto max-h-[480px] scrollbar-thin text-xs font-mono leading-relaxed text-slate-300">
            <pre>
              <code>{selectedFile.content}</code>
            </pre>
          </div>

        </div>

      </div>

    </div>
  );
};
