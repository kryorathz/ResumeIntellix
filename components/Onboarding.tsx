
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  // Animation state for smooth entry after Intro
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    email: '',
    role: 'HR Manager',
    company: '',
    employeeId: '',
    department: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof UserProfile, string>> = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email format";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onComplete(formData);
    }
  };

  const handleSkip = () => {
    onComplete({
      name: 'Admin User',
      email: 'admin@demo.com',
      role: 'Administrator',
      company: 'Demo Corp',
      department: 'HR'
    });
  };

  return (
    <div className={`flex h-screen w-screen bg-white font-sans overflow-hidden transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* LEFT PANE - BRANDING */}
      <div className="hidden lg:flex w-5/12 bg-slate-950 text-white flex-col justify-center px-12 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="relative w-12 h-12 shrink-0">
                <i className="fa-regular fa-file-lines text-white text-4xl absolute top-0 left-0 opacity-90"></i>
                <i className="fa-solid fa-user text-white text-[14px] absolute top-[14px] left-[12px]"></i>
                <i className="fa-solid fa-gear text-indigo-500 text-xl absolute -bottom-1 -right-1 bg-slate-950 rounded-full border-[3px] border-slate-950"></i>
            </div>
            <h1 className="text-4xl font-bold tracking-tight">ResumeIntelliX</h1>
          </div>

          <h2 className="text-xl font-medium text-slate-300 mb-2">AI-Powered Resume Intelligence Platform</h2>
          <p className="text-slate-400 leading-relaxed max-w-md mb-8">
            Turn any resume — PDF, DOCX, JPG, scanned — into strict, structured ATS-ready JSON with enterprise-grade precision.
          </p>

          <div className="flex flex-wrap gap-3 mb-12">
            {['OCR', 'AI Structural Mapping', 'Hybrid Extraction', 'Bulk Processing', 'Strict JSON'].map((tag) => (
              <span key={tag} className="px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700 text-xs font-medium text-indigo-300">
                {tag}
              </span>
            ))}
          </div>

          {/* Abstract Graphic */}
          <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-4 max-w-xs backdrop-blur-sm shadow-xl">
             <div className="flex items-center gap-3 mb-3 border-b border-slate-800 pb-2">
                <div className="w-8 h-8 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400"><i className="fa-solid fa-wand-magic-sparkles"></i></div>
                <div>
                   <div className="h-2 w-20 bg-slate-700 rounded mb-1"></div>
                   <div className="h-1.5 w-12 bg-slate-800 rounded"></div>
                </div>
             </div>
             <div className="space-y-2">
                <div className="h-1.5 w-full bg-slate-800 rounded"></div>
                <div className="h-1.5 w-3/4 bg-slate-800 rounded"></div>
                <div className="h-1.5 w-5/6 bg-slate-800 rounded"></div>
             </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANE - FORM */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 relative">
        <div className="w-full max-w-lg">
          
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome HR, let’s personalize.</h2>
            <p className="text-slate-500 text-sm">Enter your details used in real IT hiring systems to setup your workspace.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Mandatory Section */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Full Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input 
                      type="text" 
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg border ${errors.name ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10'} outline-none transition-all text-sm text-slate-800 placeholder:text-slate-400`}
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                    <i className="fa-regular fa-user absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                  </div>
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Work Email <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input 
                      type="email" 
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg border ${errors.email ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10'} outline-none transition-all text-sm text-slate-800 placeholder:text-slate-400`}
                      placeholder="name@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                    <i className="fa-regular fa-envelope absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                  </div>
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Role / Designation <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select 
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm text-slate-800 appearance-none bg-white"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  >
                    <option>HR Manager</option>
                    <option>Recruiter</option>
                    <option>Talent Acquisition Specialist</option>
                    <option>HR Executive</option>
                    <option>Hiring Analyst</option>
                    <option>Admin</option>
                  </select>
                  <i className="fa-solid fa-briefcase absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                  <i className="fa-solid fa-chevron-down absolute right-4 top-3.5 text-slate-400 text-xs pointer-events-none"></i>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-medium tracking-wider">Organization Details</span>
              </div>
            </div>

            {/* Optional Section */}
            <div className="space-y-4">
               <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Company Name</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm text-slate-800 placeholder:text-slate-400"
                      placeholder="e.g. Acme Corp"
                      value={formData.company}
                      onChange={(e) => setFormData({...formData, company: e.target.value})}
                    />
                    <i className="fa-regular fa-building absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Employee ID</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm text-slate-800 placeholder:text-slate-400"
                        placeholder="Optional"
                        value={formData.employeeId}
                        onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                      />
                      <i className="fa-regular fa-id-badge absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Department</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm text-slate-800 placeholder:text-slate-400"
                        placeholder="e.g. Human Resources"
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                      />
                      <i className="fa-solid fa-users-line absolute left-3.5 top-3 text-slate-400 text-sm"></i>
                    </div>
                  </div>
               </div>
            </div>

            <div className="pt-4 flex flex-col gap-3">
               <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-lg shadow-blue-500/20 transition-all active:scale-[0.99]"
               >
                  Continue to Dashboard
               </button>
               <button 
                  type="button"
                  onClick={handleSkip}
                  className="w-full text-slate-500 hover:text-slate-700 font-medium py-2 text-sm transition-colors"
               >
                  Skip for now
               </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;