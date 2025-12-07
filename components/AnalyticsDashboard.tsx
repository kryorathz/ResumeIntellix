import React from 'react';
import { UploadedFile, ProcessingStatus } from '../types';

interface AnalyticsProps {
  files: UploadedFile[];
}

const AnalyticsDashboard: React.FC<AnalyticsProps> = ({ files }) => {
  const processedFiles = files.filter(f => f.status === ProcessingStatus.COMPLETED && f.extractedData);
  
  const total = files.length;
  const shortlsited = files.filter(f => f.selectionStatus === 'shortlisted').length;
  const rejected = files.filter(f => f.selectionStatus === 'rejected').length;

  const domainCounts: Record<string, number> = {};
  processedFiles.forEach(f => {
    const domain = f.extractedData?.domain || 'Unclassified';
    domainCounts[domain] = (domainCounts[domain] || 0) + 1;
  });

  const skillCounts: Record<string, number> = {};
  processedFiles.forEach(f => {
    f.extractedData?.skills.forEach(skill => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });
  const topSkills = Object.entries(skillCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  const StatCard = ({ label, value, colorClass, icon }: any) => (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
          <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
              <h3 className={`text-3xl font-extrabold ${colorClass}`}>{value}</h3>
          </div>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass.replace('text-', 'bg-').replace('600', '100').replace('500', '100')} ${colorClass}`}>
              <i className={`fa-solid ${icon}`}></i>
          </div>
      </div>
  );

  return (
    <div className="space-y-8 animate-fade-in p-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <StatCard label="Total Candidates" value={total} colorClass="text-slate-700" icon="fa-users" />
         <StatCard label="Shortlisted" value={shortlsited} colorClass="text-emerald-600" icon="fa-check" />
         <StatCard label="Rejected" value={rejected} colorClass="text-red-500" icon="fa-xmark" />
         <StatCard 
            label="Avg Confidence" 
            value={`${processedFiles.length > 0 ? Math.round(processedFiles.reduce((acc, curr) => acc + (curr.extractedData?.confidenceScore || 0), 0) / processedFiles.length) : 0}%`} 
            colorClass="text-indigo-600" 
            icon="fa-wand-magic-sparkles" 
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Domain Distribution */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-slate-800">Domain Distribution</h3>
             <i className="fa-solid fa-chart-pie text-slate-300"></i>
          </div>
          <div className="space-y-5">
            {Object.entries(domainCounts).map(([domain, count], idx) => {
               const percentage = Math.round((count / processedFiles.length) * 100);
               return (
                <div key={domain}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-700">{domain}</span>
                    <span className="text-slate-500 font-mono text-xs">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full shadow-sm transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                  </div>
                </div>
               );
            })}
            {processedFiles.length === 0 && <p className="text-sm text-slate-400 italic text-center py-10">No data extracted yet.</p>}
          </div>
        </div>

        {/* Skill Cloud */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-slate-800">Top Detected Skills</h3>
             <i className="fa-solid fa-tags text-slate-300"></i>
          </div>
          <div className="flex flex-wrap gap-3">
             {topSkills.map(([skill, count]) => (
                <div key={skill} className="group px-4 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-lg text-sm font-semibold border border-slate-200 hover:border-indigo-200 transition-all cursor-default">
                   {skill} 
                   <span className="ml-2 bg-white px-1.5 py-0.5 rounded text-[10px] text-slate-400 font-bold border border-slate-100 group-hover:text-indigo-400">{count}</span>
                </div>
             ))}
             {topSkills.length === 0 && <p className="text-sm text-slate-400 italic text-center w-full py-10">No skills analyzed yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;