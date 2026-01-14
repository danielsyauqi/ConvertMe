import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { downloadDir } from "@tauri-apps/api/path";
import { DropZone } from "./components/DropZone";
import { JobQueue } from "./components/JobQueue";
import { Job, Converter } from "./types";
import { Settings, FolderOpen } from "lucide-react";

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [converters, setConverters] = useState<Converter[]>([]);
  const [selectedConverterId, setSelectedConverterId] = useState<string>("");

  useEffect(() => {
    // Load converters on mount
    async function loadConverters() {
      try {
        // Mock for now, will replace with invoke("get_converters")
        // const loadedConverters = await invoke<Converter[]>("get_converters");

        // Note: The backend now returns the full registry, so we just invoke it
        // This makes the UI fully dynamic based on Rust definitions

        const loadedConverters = await invoke<Converter[]>("get_converters");
        setConverters(loadedConverters);

        if (loadedConverters.length > 0) {
          setSelectedConverterId(loadedConverters[0].id);
        }

      } catch (error) {
        console.error("Failed to load converters:", error);
      }
    }
    loadConverters();
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;

    const converter = converters.find(c => c.id === selectedConverterId);
    if (!converter) return;

    // Check if this converter supports merging (e.g. "imgs-to-pdf")
    // For now, hardcode ID check, later add "mode" to registry
    const isMerge = converter.id === "imgs-to-pdf";

    let newJobs: Job[] = [];

    if (isMerge) {
      // Create ONE job with ALL files
      newJobs.push({
        id: crypto.randomUUID(),
        status: "pending",
        inputs: files.map(f => f.name), // In real app, need absolute paths
        output_path: "",
        converter_id: selectedConverterId,
        progress: 0
      });
    } else {
      // Create N jobs (one per file)
      newJobs = files.map(file => ({
        id: crypto.randomUUID(),
        status: "pending",
        inputs: [file.name],
        output_path: "",
        converter_id: selectedConverterId,
        progress: 0
      }));
    }

    setJobs(prev => [...prev, ...newJobs]);

    // Simulate processing for now & Trigger backend
    // In real flow, we would call backend.start_job here
    newJobs.forEach(async (job) => {
      // Optimistic UI update
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: "processing" } : j));

      try {
        // Get generic download directory (e.g. C:\Users\User\Downloads)
        const outputDir = await downloadDir();

        // Trigger backend processing
        // Note: we're still using browser 'File' object which might be restricted in path access
        // depending on Tauri configuration. For drag-and-drop in Tauri v2, we might need
        // the tauri-plugin-drag-drop if handling files this way doesn't yield full paths.
        // BUT for standard usage let's assume valid paths or "mock paths" that backend can find if relative.
        // The most robust way is to use the Tauri File Drop event listener, but let's try this standard way first.

        await invoke("start_job", {
          jobId: job.id,
          converterId: job.converter_id,
          inputs: job.inputs,
          outputDir: outputDir
        });

        // After successful await (meaning process started/finished depending on sync/async of command),
        // we can check status. Our `start_job` currently awaits ffmpeg completion (synchronous command execution)
        // so if it returns, it is done.
        setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: "completed", progress: 100 } : j));

      } catch (e) {
        console.error("Job failed", e);
        setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: "failed", error: String(e) } : j));
      }
    });
  };




  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Derive categories from loaded converters
  const categories = ["All", ...new Set(converters.map(c => c.group))];

  // Filter converters based on active category
  const filteredConverters = activeCategory === "All"
    ? converters
    : converters.filter(c => c.group === activeCategory);

  // Update selected converter when filtering changes if current selection is invalid
  useEffect(() => {
    if (filteredConverters.length > 0) {
      const currentExists = filteredConverters.find(c => c.id === selectedConverterId);
      if (!currentExists) {
        setSelectedConverterId(filteredConverters[0].id);
      }
    }
  }, [activeCategory, filteredConverters, selectedConverterId]);

  return (
    <div className="flex h-screen w-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans overflow-hidden">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-100/50 dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-800 flex flex-col backdrop-blur-sm">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
          <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center text-white text-xs font-bold shadow-sm">
            C
          </div>
          <span className="font-semibold text-sm tracking-wide">App Converter</span>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          <div className="pb-2 mb-2 border-b border-gray-200 dark:border-gray-800">
            <SidebarItem
              active={activeCategory === 'All'}
              onClick={() => setActiveCategory('All')}
              icon={<FolderOpen className="w-4 h-4" />}
              label="All Tools"
            />
          </div>

          <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Categories
          </div>

          {categories.filter(c => c !== 'All').map(category => (
            <SidebarItem
              key={category}
              active={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              icon={<Settings className="w-4 h-4" />} // Placeholder icon, logic could be added for specific icons
              label={category}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Output Format</label>
            <select
              className="w-full text-sm p-1.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-blue-500 outline-none shadow-sm"
              value={selectedConverterId}
              onChange={(e) => setSelectedConverterId(e.target.value)}
            >
              {filteredConverters.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900">

        {/* Toolbar */}
        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 justify-between bg-white dark:bg-gray-900 z-10">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">{activeCategory === 'All' ? 'All Tools' : activeCategory}</h2>
            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full text-xs font-medium">
              {jobs.length} Jobs
            </span>
          </div>

          <div className="flex items-center gap-2">
            {jobs.length > 0 && (
              <button
                onClick={() => setJobs([])}
                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* content */}
        <div className="flex-1 overflow-y-auto p-4 relative">
          <div className="max-w-5xl mx-auto space-y-4">
            {converters.find(c => c.id === selectedConverterId) && (
              <DropZone
                onFilesSelected={handleFilesSelected}
                minimal={jobs.length > 0}
                // Create accept string like ".jpg,.png"
                accept={converters.find(c => c.id === selectedConverterId)?.inputs.map(ext => `.${ext}`).join(",")}
              />
            )}
            <JobQueue jobs={jobs} />
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${active
        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
        : 'text-gray-600 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:bg-gray-800/50'
        }`}>
      {icon}
      {label}
    </button>
  )
}

export default App;
