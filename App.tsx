
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import UploadArea from './components/UploadArea';
import ResumeDetail from './components/ResumeDetail';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Onboarding from './components/Onboarding';
import IntroAnimation from './components/IntroAnimation';
import { UploadedFile, ProcessingStatus, CandidateStatus, UserProfile, AppState } from './types';
import { parseResumeWithGemini } from './services/geminiService';
import { ExportService } from './services/exportService';

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];

// Settings Interface
interface AppSettings {
    darkMode: boolean;
    strictMode: boolean;
}

const App: React.FC = () => {
  // APP FLOW STATE: Starts at INTRO every time on refresh
  const [appState, setAppState] = useState<AppState>('INTRO');
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'settings' | 'shortlist' | 'bulk'>('dashboard');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  // Search/Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // User Profile State - Default to null
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Settings State
  const [settings, setSettings] = useState<AppSettings>({
      darkMode: false,
      strictMode: false
  });

  // Load Settings ONLY (Profile is intentionally NOT loaded to allow "start from again")
  useEffect(() => {
      const savedSettings = localStorage.getItem('resumeIntellixSettings');
      if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettings(parsed);
          if (parsed.darkMode) document.documentElement.classList.add('dark');
      }
  }, []);

  // FLOW HANDLERS
  const handleIntroComplete = () => {
    setAppState('ONBOARDING');
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
      setUserProfile(profile);
      setAppState('DASHBOARD');
  };

  // Toggle Setting Handler
  const toggleSetting = (key: keyof AppSettings) => {
      const newSettings = { ...settings, [key]: !settings[key] };
      setSettings(newSettings);
      localStorage.setItem('resumeIntellixSettings', JSON.stringify(newSettings));
      
      // Handle Side Effects
      if (key === 'darkMode') {
          if (newSettings.darkMode) document.documentElement.classList.add('dark');
          else document.documentElement.classList.remove('dark');
      }
  };

  const getMimeType = (file: File) => {
    if (file.type) return file.type;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'application/pdf';
    if (['jpg', 'jpeg', 'png'].includes(ext || '')) return 'image/png';
    if (['doc', 'docx'].includes(ext || '')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    return '';
  };

  const handleFilesSelected = async (rawFiles: File[]) => {
    setActiveTab('dashboard');

    const validFiles = rawFiles.filter(file => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        return !file.name.startsWith('.') && ext && ALLOWED_EXTENSIONS.includes(ext);
    });

    if (validFiles.length === 0) return alert("No valid resume files found.");

    const newUploadedFiles: UploadedFile[] = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      status: ProcessingStatus.PENDING,
      uploadTimestamp: Date.now(),
      selectionStatus: 'new',
      isSelected: false
    }));

    setFiles(prev => [...prev, ...newUploadedFiles]);
    newUploadedFiles.forEach(processFile);
  };

  const processFile = async (fileWrapper: UploadedFile) => {
    const updateStatus = (status: ProcessingStatus, data?: any, rawText?: string, error?: string) => {
         setFiles(prev => prev.map(f => f.id === fileWrapper.id ? { ...f, status, extractedData: data, rawText, errorMessage: error } : f));
    };

    updateStatus(ProcessingStatus.UPLOADING);

    try {
      const statusCallback = (stage: string) => {
         const map: Record<string, ProcessingStatus> = {
             'OCR_PROCESSING': ProcessingStatus.OCR_PROCESSING,
             'AI_ANALYSIS': ProcessingStatus.AI_ANALYSIS,
             'VALIDATING': ProcessingStatus.VALIDATING
         };
         updateStatus(map[stage] || ProcessingStatus.PROCESSING);
      };

      const result = await parseResumeWithGemini(fileWrapper.file, statusCallback);
      updateStatus(ProcessingStatus.COMPLETED, result, result.rawText);
      if (!selectedFileId) setSelectedFileId(fileWrapper.id);

    } catch (error: any) {
      updateStatus(ProcessingStatus.FAILED, undefined, undefined, error.message);
    }
  };

  const getStatusColor = (status: ProcessingStatus) => {
    switch (status) {
      case ProcessingStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case ProcessingStatus.FAILED: return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case ProcessingStatus.PENDING: return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
      default: return 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse';
    }
  };

  const selectedFile = files.find(f => f.id === selectedFileId);
  
  // Filter Logic
  const filteredFiles = files.filter(f => {
      if (!searchQuery) return true;
      const search = searchQuery.toLowerCase();
      const name = f.extractedData?.name?.toLowerCase() || f.file.name.toLowerCase();
      const domain = f.extractedData?.domain?.toLowerCase() || '';
      return name.includes(search) || domain.includes(search);
  });

  const shortlistedFiles = files.filter(f => f.selectionStatus === 'shortlisted');
  
  // Real-time Counts
  const totalCount = files.length;
  const shortlistedCount = files.filter(f => f.selectionStatus === 'shortlisted').length;
  const rejectedCount = files.filter(f => f.selectionStatus === 'rejected').length;
  const processingCount = files.filter(f => [ProcessingStatus.PROCESSING, ProcessingStatus.OCR_PROCESSING, ProcessingStatus.AI_ANALYSIS, ProcessingStatus.UPLOADING].includes(f.status)).length;

  // --- 1. INTRO STAGE ---
  if (appState === 'INTRO') {
    return <IntroAnimation onComplete={handleIntroComplete} />;
  }

  // --- 2. ONBOARDING STAGE ---
  if (appState === 'ONBOARDING') {
      return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // --- 3. DASHBOARD STAGE ---
  return (
    <div className={`flex h-screen w-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-hidden`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} userProfile={userProfile} />
      
      <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 animate-fade-in">
        
        {/* --- VIEW: BULK PROCESSING --- */}
        {activeTab === 'bulk' && (
            <div className="h-full flex flex-col p-8 bg-slate-50 dark:bg-slate-950 overflow-y-auto custom-scrollbar">
                <div className="max-w-5xl mx-auto w-full space-y-8">
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Bulk Resume Processor</h2>
                        <p className="text-slate-500 dark:text-slate-400">Upload folders or multiple files to process entire batches at once.</p>
                    </div>
                    
                    <UploadArea onFilesSelected={handleFilesSelected} />

                    {files.length > 0 && (
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                                <h3 className="font-bold text-slate-700 dark:text-slate-300">Processing Queue</h3>
                                <div className="flex gap-4 text-sm font-medium">
                                    <span className="text-emerald-600 dark:text-emerald-400">Success: {files.filter(f => f.status === ProcessingStatus.COMPLETED).length}</span>
                                    <span className="text-blue-600 dark:text-blue-400">Processing: {files.filter(f => [ProcessingStatus.PROCESSING, ProcessingStatus.OCR_PROCESSING, ProcessingStatus.AI_ANALYSIS].includes(f.status)).length}</span>
                                    <span className="text-red-500 dark:text-red-400">Failed: {files.filter(f => f.status === ProcessingStatus.FAILED).length}</span>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[400px] overflow-y-auto">
                                {files.map(file => (
                                    <div key={file.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${file.status === ProcessingStatus.COMPLETED ? 'bg-emerald-500' : file.status === ProcessingStatus.FAILED ? 'bg-red-500' : 'bg-blue-500 animate-pulse'}`}></div>
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[300px]">{file.file.name}</span>
                                        </div>
                                        <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase ${getStatusColor(file.status)}`}>
                                            {file.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* --- VIEW: DASHBOARD / WORKSPACE (3-PANE) --- */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col h-full">
             
             {/* 🟢 PERSISTENT STATS HEADER (Visbile always) */}
             <div className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 flex justify-between items-center z-20 shadow-sm relative">
                <div className="flex items-center gap-4">
                   <div className="hidden md:flex w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/20 items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl border border-indigo-100 dark:border-indigo-900/50">
                      {userProfile?.name?.charAt(0) || 'H'}
                   </div>
                   <div>
                      <h2 className="text-lg font-bold text-slate-800 dark:text-white">Good Morning, {userProfile?.name?.split(' ')[0] || 'HR'}</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Recruitment Pipeline Overview</p>
                   </div>
                </div>

                <div className="flex items-center gap-3 md:gap-6">
                    {/* Stat Items */}
                    <div className="flex flex-col items-center px-3">
                       <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Total</span>
                       <span className="text-xl font-bold text-slate-800 dark:text-white">{totalCount}</span>
                    </div>
                    <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>
                    <div className="flex flex-col items-center px-3">
                       <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Shortlisted</span>
                       <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{shortlistedCount}</span>
                    </div>
                    <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>
                    <div className="flex flex-col items-center px-3">
                       <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Rejected</span>
                       <span className="text-xl font-bold text-red-500 dark:text-red-400">{rejectedCount}</span>
                    </div>
                    {processingCount > 0 && (
                        <>
                        <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>
                        <div className="flex flex-col items-center px-3 animate-pulse">
                           <span className="text-[10px] font-bold uppercase text-blue-400 tracking-wider">Processing</span>
                           <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{processingCount}</span>
                        </div>
                        </>
                    )}
                </div>
             </div>

             {/* MAIN CONTENT AREA */}
             <div className="flex-1 flex overflow-hidden relative">
                 {/* Pane 2: File List */}
                 <div className="w-[380px] flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 z-10 transition-all">
                     <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
                         <div className="flex gap-2">
                            {/* SEARCH BAR */}
                            <div className="relative flex-1">
                                <i className="fa-solid fa-search absolute left-3 top-3 text-slate-400 text-xs"></i>
                                <input 
                                    type="text"
                                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm rounded-lg pl-9 pr-8 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm placeholder:text-slate-400"
                                    placeholder="Search role, domain..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                                        <i className="fa-solid fa-times text-xs"></i>
                                    </button>
                                )}
                            </div>

                            <button onClick={() => document.getElementById('mini-upload')?.click()} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 dark:shadow-none transition-all active:scale-95">
                                <i className="fa-solid fa-plus"></i>
                            </button>
                            <input id="mini-upload" type="file" multiple className="hidden" onChange={(e) => e.target.files && handleFilesSelected(Array.from(e.target.files))} />
                         </div>
                     </div>

                     <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900">
                         {filteredFiles.length === 0 ? (
                             <div className="p-8 text-center text-slate-400 dark:text-slate-600 mt-10">
                                 <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <i className="fa-solid fa-folder-open text-2xl opacity-50"></i>
                                 </div>
                                 <p className="text-sm font-medium mb-1">No candidates found</p>
                                 {files.length === 0 ? (
                                    <button onClick={() => setActiveTab('bulk')} className="text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:underline">Upload Resume</button>
                                 ) : (
                                    <p className="text-xs">Try adjusting your search.</p>
                                 )}
                             </div>
                         ) : (
                             filteredFiles.map(file => (
                                 <div 
                                    key={file.id} 
                                    onClick={() => setSelectedFileId(file.id)}
                                    className={`px-5 py-4 border-b border-slate-100 dark:border-slate-800 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-800 relative group ${selectedFileId === file.id ? 'bg-indigo-50/60 dark:bg-indigo-900/20' : ''}`}
                                 >
                                    {selectedFileId === file.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>}
                                    
                                    <div className="flex justify-between items-start mb-1.5">
                                        <h4 className={`font-bold text-sm truncate pr-2 ${selectedFileId === file.id ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'}`}>
                                            {file.extractedData?.name || file.file.name}
                                        </h4>
                                        <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${file.status === ProcessingStatus.COMPLETED ? 'bg-emerald-500' : file.status === ProcessingStatus.FAILED ? 'bg-red-500' : 'bg-blue-500 animate-pulse'}`}></div>
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                                            {file.status === ProcessingStatus.COMPLETED ? (file.extractedData?.domain || 'General Candidate') : 'Processing...'}
                                        </p>
                                        
                                        {file.extractedData?.confidenceScore && (
                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${file.extractedData.confidenceScore > 80 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' : 'text-amber-600 bg-amber-50 dark:bg-amber-900/30'}`}>
                                                {file.extractedData.confidenceScore}% Match
                                            </span>
                                        )}
                                    </div>
                                 </div>
                             ))
                         )}
                     </div>
                 </div>

                 {/* Pane 3: Inspector */}
                 <div className="flex-1 bg-slate-50 dark:bg-slate-950 h-full overflow-hidden relative">
                     {selectedFile ? (
                         selectedFile.status === ProcessingStatus.COMPLETED && selectedFile.extractedData ? (
                            <>
                                {/* Floating Actions */}
                                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-2 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-full shadow-2xl border border-slate-700 animate-slide-in">
                                    <button 
                                        onClick={() => setFiles(prev => prev.map(f => f.id === selectedFile.id ? { ...f, selectionStatus: 'shortlisted' } : f))}
                                        className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${selectedFile.selectionStatus === 'shortlisted' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-300 hover:bg-slate-800'}`}
                                    >
                                        <i className="fa-solid fa-check"></i> Shortlist
                                    </button>
                                    <div className="w-px bg-slate-700 my-2"></div>
                                    <button 
                                        onClick={() => setFiles(prev => prev.map(f => f.id === selectedFile.id ? { ...f, selectionStatus: 'rejected' } : f))}
                                        className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${selectedFile.selectionStatus === 'rejected' ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'text-slate-300 hover:bg-slate-800'}`}
                                    >
                                        <i className="fa-solid fa-xmark"></i> Reject
                                    </button>
                                </div>
                                
                                <ResumeDetail 
                                    data={selectedFile.extractedData} 
                                    previewUrl={selectedFile.previewUrl}
                                    rawText={selectedFile.rawText}
                                    mimeType={getMimeType(selectedFile.file)}
                                />
                            </>
                         ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                                 {selectedFile.status === ProcessingStatus.FAILED ? (
                                     <>
                                         <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
                                            <i className="fa-solid fa-triangle-exclamation text-2xl text-red-500"></i>
                                         </div>
                                         <p className="text-red-600 dark:text-red-400 font-bold">Extraction Failed</p>
                                         <p className="text-xs mt-2 max-w-xs text-center">{selectedFile.errorMessage}</p>
                                     </>
                                 ) : (
                                     <>
                                         <div className="relative w-16 h-16 mb-6">
                                             <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full"></div>
                                             <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                                             <i className="fa-solid fa-wand-magic-sparkles absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500"></i>
                                         </div>
                                         <p className="font-bold text-slate-700 dark:text-slate-300 text-lg">AI Analysis in Progress</p>
                                         <p className="text-sm text-slate-500 mt-1">Extracting entities & timeline...</p>
                                     </>
                                 )}
                            </div>
                         )
                     ) : (
                         <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 bg-slate-50/30 dark:bg-slate-900/50">
                             <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 transform rotate-3">
                                 <i className="fa-regular fa-file-lines text-5xl text-indigo-100 dark:text-slate-700"></i>
                             </div>
                             <h3 className="font-bold text-slate-700 dark:text-slate-400 text-lg mb-2">No Candidate Selected</h3>
                             <p className="text-sm text-slate-500 max-w-xs text-center">Select a candidate from the list on the left to view their detailed profile.</p>
                         </div>
                     )}
                 </div>
             </div>
          </div>
        )}

        {/* --- VIEW: SHORTLIST GRID --- */}
        {activeTab === 'shortlist' && (
            <div className="h-full p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 custom-scrollbar">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Shortlisted Candidates ({shortlistedFiles.length})</h2>
                    <button 
                        onClick={() => ExportService.downloadCSV(shortlistedFiles)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-indigo-700"
                    >
                        <i className="fa-solid fa-download mr-2"></i> Export List
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {shortlistedFiles.map(file => {
                        const d = file.extractedData;
                        return (
                            <div key={file.id} className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-all group relative">
                                <div className="absolute top-4 right-4 text-emerald-500">
                                    <i className="fa-solid fa-check-circle text-xl"></i>
                                </div>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-lg">
                                        {d?.name?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 dark:text-white">{d?.name}</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{d?.domain}</p>
                                    </div>
                                </div>
                                <div className="space-y-2 mb-6">
                                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                                        <span>Experience</span>
                                        <span className="font-bold">{d?.totalExperienceYears} Years</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                                        <span>Education</span>
                                        <span className="font-bold truncate max-w-[150px]">{d?.pgDegree || d?.ugDegree}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                                        <span>Fit Score</span>
                                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{d?.fitScore}%</span>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                                    <button onClick={() => {setActiveTab('dashboard'); setSelectedFileId(file.id)}} className="flex-1 py-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30">
                                        View Profile
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        )}

        {/* --- VIEW: ANALYTICS --- */}
        {activeTab === 'dashboard' && files.length === 0 && (
            <AnalyticsDashboard files={files} />
        )}

        {/* --- VIEW: SETTINGS --- */}
        {activeTab === 'settings' && (
             <div className="p-8 max-w-2xl mx-auto animate-fade-in">
                 <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">System Preferences</h2>
                 
                 {/* Profile Card - Dynamic, not static */}
                 {userProfile && (
                     <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 mb-8 flex items-center gap-6">
                        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl font-bold text-slate-500">
                             {userProfile.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white">{userProfile.name}</h3>
                            <p className="text-sm text-slate-500">{userProfile.role} • {userProfile.company || 'Company'}</p>
                            <p className="text-xs text-slate-400 mt-1">{userProfile.email}</p>
                            {userProfile.department && <span className="inline-block mt-2 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] uppercase font-bold text-slate-500">{userProfile.department}</span>}
                        </div>
                        <button 
                            onClick={() => {
                                // For "Logout", we just refresh page to restart flow since we don't persist
                                window.location.reload();
                            }}
                            className="ml-auto text-sm text-red-500 hover:text-red-600 font-medium border border-red-100 dark:border-red-900/30 px-4 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                        >
                            Log Out
                        </button>
                     </div>
                 )}

                 <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                     {/* Dark Mode Toggle */}
                     <div className="flex items-center justify-between cursor-pointer group" onClick={() => toggleSetting('darkMode')}>
                         <div>
                             <h4 className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Dark Mode</h4>
                             <p className="text-xs text-slate-500 dark:text-slate-400">Switch application theme</p>
                         </div>
                         <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.darkMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                             <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${settings.darkMode ? 'translate-x-7' : 'translate-x-1'}`}></div>
                         </div>
                     </div>
                     
                     {/* Strict Mode Toggle */}
                     <div className="flex items-center justify-between cursor-pointer group" onClick={() => toggleSetting('strictMode')}>
                         <div>
                             <h4 className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Strict Extraction Mode</h4>
                             <p className="text-xs text-slate-500 dark:text-slate-400">Validate all fields against global databases</p>
                         </div>
                         <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.strictMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                             <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${settings.strictMode ? 'translate-x-7' : 'translate-x-1'}`}></div>
                         </div>
                     </div>

                     <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-center text-slate-400">
                         ResumeIntelliX Enterprise • Version 2.5.0
                     </div>
                 </div>
             </div>
        )}

      </main>
    </div>
  );
};

export default App;
