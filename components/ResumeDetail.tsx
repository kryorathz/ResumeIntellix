
import React, { useState } from 'react';
import { ResumeSchema } from '../types';

interface ResumeDetailProps {
  data: ResumeSchema;
  previewUrl: string;
  rawText?: string;
  mimeType: string;
}

const ResumeDetail: React.FC<ResumeDetailProps> = ({ data, previewUrl, rawText, mimeType }) => {
  const [viewMode, setViewMode] = useState<'visual' | 'json' | 'original'>('visual');
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);

  const getConfidenceColor = (score: number) => {
    if (score >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  // Robust type checking
  const isImage = mimeType.startsWith('image/');
  const isDoc = mimeType.includes('word') || mimeType.includes('document') || mimeType.includes('msword') || mimeType.includes('officedocument');
  const isPdf = mimeType.includes('pdf');

  const SectionHeader = ({ icon, title }: { icon: string; title: string }) => (
    <div className="flex items-center gap-3 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
      <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
         <i className={`fa-solid ${icon}`}></i>
      </div>
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">{title}</h3>
    </div>
  );

  return (
    <div className="flex h-full bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
      {/* 1. DOCUMENT PREVIEW PANE */}
      <div 
        className={`transition-all duration-300 ease-in-out border-r border-slate-200 dark:border-slate-800 bg-slate-900 flex flex-col relative ${
            viewMode === 'original' 
                ? 'w-full h-full absolute inset-0 z-50' 
                : isPreviewCollapsed 
                    ? 'w-12 min-w-[48px]' 
                    : 'w-1/2 min-w-[400px]'
        } ${viewMode !== 'original' && viewMode !== 'visual' && viewMode !== 'json' ? 'hidden' : ''}`}
      >
        {/* Collapse Toggle */}
        {viewMode !== 'original' && (
            <button 
                onClick={() => setIsPreviewCollapsed(!isPreviewCollapsed)}
                className="absolute -right-3 top-6 z-10 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center shadow-md hover:bg-slate-50 text-slate-500 text-xs"
            >
                <i className={`fa-solid ${isPreviewCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
            </button>
        )}

        {/* Content */}
        {!isPreviewCollapsed || viewMode === 'original' ? (
            <div className="h-full flex flex-col">
                <div className="h-14 bg-slate-950 flex items-center px-4 justify-between border-b border-slate-800 shrink-0">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                        {isImage && <i className="fa-regular fa-image text-emerald-400"></i>}
                        {isPdf && <i className="fa-regular fa-file-pdf text-red-400"></i>}
                        {isDoc && <i className="fa-regular fa-file-word text-blue-400"></i>}
                        <span className="truncate max-w-[150px]">{isImage ? 'Image Preview' : isDoc ? 'Word Document' : 'PDF Document'}</span>
                    </span>
                    <div className="flex items-center gap-3">
                        {viewMode === 'original' && (
                            <button 
                                onClick={() => setViewMode('visual')}
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold shadow flex items-center gap-2 transition-colors mr-4"
                            >
                                <i className="fa-solid fa-compress"></i> Exit Full Screen
                            </button>
                        )}

                        <button 
                            onClick={() => setViewMode(viewMode === 'original' ? 'visual' : 'original')}
                            className="text-slate-500 hover:text-white transition-colors p-2"
                            title={viewMode === 'original' ? "Exit Full Screen" : "Full Screen"}
                        >
                            <i className={`fa-solid ${viewMode === 'original' ? 'fa-compress' : 'fa-expand'}`}></i>
                        </button>
                        
                        {/* Always offer download as backup */}
                        <a href={previewUrl} download className="text-slate-500 hover:text-white transition-colors p-2" title="Download Original">
                            <i className="fa-solid fa-download"></i>
                        </a>
                    </div>
                </div>
                
                <div className="flex-1 bg-slate-900 relative w-full h-full overflow-hidden flex items-center justify-center">
                    {isDoc ? (
                        <div className="text-center p-8">
                            <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-700">
                                <i className="fa-solid fa-file-word text-4xl text-blue-500"></i>
                            </div>
                            <h3 className="text-slate-300 font-bold mb-2">Preview Unavailable</h3>
                            <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">
                                Browser security blocks direct Word document previews.
                            </p>
                            <a href={previewUrl} download className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition-colors">
                                <i className="fa-solid fa-download mr-2"></i> Download to View
                            </a>
                        </div>
                    ) : isImage ? (
                        <div className="w-full h-full p-4 flex items-center justify-center overflow-auto">
                           <img 
                                src={previewUrl} 
                                className="max-w-full max-h-full object-contain shadow-2xl rounded-sm" 
                                alt="Resume Preview" 
                            />
                        </div>
                    ) : (
                        // Use EMBED for PDFs - it's more robust than IFRAME for blob URLs
                        <embed 
                            src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                            type="application/pdf"
                            className="w-full h-full"
                        />
                    )}
                </div>
            </div>
        ) : (
            <div className="h-full flex flex-col items-center py-4 gap-4 bg-slate-900 cursor-pointer hover:bg-slate-800 transition-colors" onClick={() => setIsPreviewCollapsed(false)}>
                <span className="text-slate-500 text-xs font-mono vertical-rl tracking-widest uppercase opacity-60 mt-4">Expand Preview</span>
                <i className={`fa-regular ${isImage ? 'fa-image' : 'fa-file-pdf'} text-slate-600 text-lg group-hover:text-indigo-400`}></i>
            </div>
        )}
      </div>

      {/* 2. EXTRACTED DATA PANE */}
      {viewMode !== 'original' && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-slate-950">
            
            {/* Header */}
            <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-white dark:bg-slate-950 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {data.name ? data.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{data.name || 'Unknown Candidate'}</h2>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{data.domain || 'General'}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        <button 
                            onClick={() => setViewMode('visual')} 
                            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${viewMode === 'visual' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                        >
                            Visual
                        </button>
                        <button 
                            onClick={() => setViewMode('json')} 
                            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${viewMode === 'json' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                        >
                            JSON
                        </button>
                        <button 
                            onClick={() => setViewMode('original')} 
                            className="px-3 py-1 rounded-md text-xs font-semibold transition-all text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        >
                            Original
                        </button>
                    </div>
                    <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider ${getConfidenceColor(data.confidenceScore || 0)}`}>
                        {data.confidenceScore}% Conf.
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-slate-50/50 dark:bg-slate-900/50">
            {viewMode === 'visual' ? (
                <div className="max-w-4xl mx-auto space-y-6">
                    
                    {/* Summary Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                                    <i className="fa-solid fa-quote-left text-indigo-400"></i> Executive Summary
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                    {data.summary || "No summary available."}
                                </p>
                                
                                <div className="flex gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                    <div>
                                        <span className="text-[10px] uppercase text-slate-400 font-bold">Experience</span>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{data.totalExperienceYears} <span className="text-xs font-normal text-slate-500">Years</span></p>
                                    </div>
                                    <div>
                                        <span className="text-[10px] uppercase text-slate-400 font-bold">Highest Ed.</span>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">{data.pgDegree || data.ugDegree || 'N/A'}</p>
                                    </div>
                                    {data.fitScore !== undefined && (
                                        <div>
                                            <span className="text-[10px] uppercase text-slate-400 font-bold">Fit Score</span>
                                            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{data.fitScore}<span className="text-sm text-slate-400">/100</span></p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Highlights */}
                            <div className="w-full md:w-1/3 bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-3 flex items-center gap-2">
                                    <i className="fa-solid fa-bolt text-amber-500"></i> Key Highlights
                                </h4>
                                <ul className="space-y-2">
                                    {(data.highlights || []).slice(0, 3).map((h, i) => (
                                        <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                                            <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                                            <span>{h}</span>
                                        </li>
                                    ))}
                                    {(!data.highlights || data.highlights.length === 0) && (
                                        <li className="text-xs text-slate-400 italic">No highlights found.</li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Experience */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                            <SectionHeader icon="fa-briefcase" title="Experience" />
                            
                            <div className="space-y-6 ml-2">
                                {(data.workExperience || []).length > 0 ? data.workExperience.map((job, idx) => (
                                    <div key={idx} className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700 pb-2 last:pb-0 last:border-0">
                                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-800 border-4 border-indigo-500"></div>
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{job.role}</h4>
                                        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-1">{job.company}</div>
                                        <div className="text-[10px] text-slate-400 font-mono mb-2 uppercase">{job.duration}</div>
                                        {job.description && (
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700">
                                                {job.description.length > 150 ? job.description.substring(0, 150) + '...' : job.description}
                                            </p>
                                        )}
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-400 italic pl-2">No experience records found.</p>
                                )}
                            </div>
                        </div>

                        {/* Education */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                            <SectionHeader icon="fa-graduation-cap" title="Education" />
                            <div className="space-y-4">
                                {[
                                    { type: 'PG', degree: data.pgDegree, major: data.pgMajor, school: data.pgUniversity || data.pgCollegeName, year: data.pgGraduationYear, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/50 dark:text-purple-300' },
                                    { type: 'UG', degree: data.ugDegree, major: data.ugMajor, school: data.ugUniversity || data.ugCollegeName, year: data.ugGraduationYear, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/50 dark:text-blue-300' },
                                    { type: 'HS', degree: 'High School', major: data.highSchoolBoard, school: data.highSchoolName, year: data.highSchoolGraduationYear, color: 'text-slate-600 bg-slate-200 dark:bg-slate-700 dark:text-slate-300' }
                                ].map((edu, i) => {
                                    if (!edu.school) return null;
                                    return (
                                        <div key={i} className="flex gap-3 items-start group">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${edu.color}`}>
                                                {edu.type}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">
                                                    {edu.degree} {edu.major && <span className="font-normal text-slate-500 dark:text-slate-400">in {edu.major}</span>}
                                                </h4>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{edu.school}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">{edu.year || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Skills */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <SectionHeader icon="fa-microchip" title="Technical Skills" />
                        <div className="flex flex-wrap gap-2">
                            {(data.skills || []).map((skill, i) => (
                                <span key={i} className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-default">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                </div>
            ) : (
                <div className="bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-slate-800">
                    <div className="flex justify-between items-center px-4 py-2 bg-slate-950 border-b border-slate-800">
                        <span className="text-xs text-slate-400 font-mono">resume_data.json</span>
                        <button 
                            onClick={() => navigator.clipboard.writeText(JSON.stringify(data, null, 2))}
                            className="text-xs text-indigo-400 hover:text-white transition-colors"
                        >
                            <i className="fa-regular fa-copy mr-1"></i> Copy
                        </button>
                    </div>
                    <pre className="p-4 text-xs font-mono text-emerald-400 overflow-auto max-h-[70vh]">
                        {JSON.stringify(data, null, 2)}
                    </pre>
                </div>
            )}
            </div>
        </div>
      )}
    </div>
  );
};

export default ResumeDetail;