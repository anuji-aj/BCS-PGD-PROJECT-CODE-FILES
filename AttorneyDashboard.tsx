import React, { useState } from 'react';
import { 
  Gavel, Search, X, User, FileText, Scale, 
  AlertCircle, File, Lock, Eye, Calendar, 
  CheckCircle, History, FileSymlink, Download
} from 'lucide-react';
import { executeSQLQuery } from './database';

export function AttorneyDashboard({ onLogout }: { onLogout: () => void }) {
  
  const [searchId, setSearchId] = useState('');
  const [foundCase, setFoundCase] = useState<any | null>(null);
  const [error, setError] = useState('');
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  
  const [notification, setNotification] = useState<{show: boolean, msg: string, type: 'success' | 'error'}>({
    show: false, msg: '', type: 'success'
  });

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ show: true, msg: message, type });
    setTimeout(() => {
      setNotification({ show: false, msg: '', type: 'success' });
    }, 3000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFoundCase(null);
    setPreviewDoc(null);

    const term = searchId.trim();
    
    if (!term) {
        showNotification("Please enter a valid Case ID.", "error");
        return;
    }

    
    const dbData = executeSQLQuery('SELECT');
    

    const storedData = JSON.parse(localStorage.getItem('cases') || '[]');


    const liveCase = storedData.find((lc: any) => lc.id.toLowerCase() === term.toLowerCase());
    const staticCase = dbData.find((dc: any) => dc.id.toLowerCase() === term.toLowerCase());

  
    const match = liveCase || staticCase;

    if (match) {
      console.log("Case Found:", match); 
      setFoundCase(match);
      showNotification("Case record retrieved successfully.", "success");
    } else {
      showNotification("Error: Case ID not found.", "error");
      setError("Restricted: Case ID not found or access denied.");
    }
  };

  

  const getJudicialInfo = () => {
    if (!foundCase) return null;
    
    const courtData = foundCase.courtData || {};
    
    return {
      verdict: foundCase.verdict || courtData.verdict,
      remarks: foundCase.remarks || courtData.remarks || courtData.summary,
      sentence: foundCase.sentence || courtData.sentence,
      nextDate: foundCase.nextHearing || courtData.nextHearing || foundCase.date
    };
  };

  const getHearings = () => {
    if (!foundCase) return [];
    
    
    const rootHearings = Array.isArray(foundCase.hearings) ? foundCase.hearings : [];
    const rootHistory = Array.isArray(foundCase.history) ? foundCase.history : [];
    const courtHistory = (foundCase.courtData && Array.isArray(foundCase.courtData.history)) ? foundCase.courtData.history : [];
    const courtHearings = (foundCase.courtData && Array.isArray(foundCase.courtData.hearings)) ? foundCase.courtData.hearings : [];

    
    const rawList = [...rootHearings, ...rootHistory, ...courtHistory, ...courtHearings];
    
   
    return rawList.filter(h => h && (h.date || h.summary || h.remarks));
  };

  const getAllDocuments = () => {
    if (!foundCase) return [];
    
    let docs: any[] = [];

    
    if (foundCase.documents && Array.isArray(foundCase.documents)) {
        docs = [...docs, ...foundCase.documents];
    }
    
    
    if (foundCase.courtData && foundCase.courtData.documents && Array.isArray(foundCase.courtData.documents)) {
        docs = [...docs, ...foundCase.courtData.documents];
    }

    
    if (foundCase.evidence && Array.isArray(foundCase.evidence)) {
        docs = [...docs, ...foundCase.evidence];
    }
    
  
    const med = foundCase.medicalReport || foundCase.jmoReport || {};
    if (med.documents && Array.isArray(med.documents)) {
        docs = [...docs, ...med.documents];
    }

    return docs;
  };

  const judicialInfo = getJudicialInfo();
  const hearings = getHearings();
  const allDocs = getAllDocuments();

  const handleUpdatePassword = () => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/;
    if (!regex.test(newPass)) {
        showNotification("Password requirement not met.", "error"); return;
    }
    if (newPass !== confirmPass) {
        showNotification("Passwords do not match.", "error"); return;
    }
    showNotification("Password updated.", "success");
    setTimeout(() => { setShowProfile(false); onLogout(); }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col relative">
      
      {notification.show && (
        <div className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-[300] flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border-2 animate-bounce
            ${notification.type === 'error' ? 'bg-red-100 border-red-500 text-red-700' : 'bg-green-100 border-green-500 text-green-700'}`}>
            {notification.type === 'error' ? <AlertCircle size={24}/> : <CheckCircle size={24}/>}
            <span className="font-bold">{notification.msg}</span>
        </div>
      )}

      <header className="bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-slate-900"><Scale size={20} /></div>
          <div><h1 className="font-bold text-lg tracking-tight">JusticeFlow</h1><p className="text-[10px] uppercase tracking-widest text-slate-400">Attorney Portal</p></div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowProfile(true)} className="flex items-center gap-2 hover:bg-slate-800 px-3 py-2 rounded-lg transition-colors">
            <div className="text-right hidden md:block"><p className="font-bold text-sm">Attorney at Law</p></div>
            <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center"><User size={16} /></div>
          </button>
          <button onClick={onLogout} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-xs transition-colors">LOGOUT</button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col">
        
        {!foundCase ? (
          <div className="flex-1 flex flex-col items-center justify-center -mt-20">
            <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-lg text-center border border-slate-100">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                <Lock size={40} />
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-2">Case Access</h2>
              <p className="text-slate-500 mb-8 text-sm">Enter the specific Case Number to retrieve evidentiary documents.</p>
              
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-4 top-4 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    value={searchId} 
                    onChange={(e) => setSearchId(e.target.value)} 
                    placeholder="Enter Case ID (e.g. POL-001)" 
                    className="w-full pl-12 p-4 bg-slate-50 border-2 border-slate-200 rounded-xl font-mono text-lg font-bold text-slate-800 outline-none focus:border-amber-500 focus:bg-white transition-all"
                  />
                </div>
                {error && <div className="flex items-center gap-2 text-red-500 text-sm font-bold justify-center bg-red-50 p-3 rounded-lg"><AlertCircle size={16}/> {error}</div>}
                
                <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-black shadow-lg transition-all">
                  Search Records
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Top Bar */}
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-black text-slate-800">{foundCase.id}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${foundCase.status === 'Closed' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {foundCase.status}
                  </span>
              </div>
              <button onClick={() => {setFoundCase(null); setSearchId('');}} className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-bold text-sm transition-colors">
                <X size={18}/> Close Case
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
              
              {/* LEFT: Case Info & Verdict */}
              <div className="lg:col-span-1 space-y-6 flex flex-col h-full overflow-hidden">
                <div className="bg-slate-800 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                  <Gavel className="absolute right-[-20px] top-[-20px] text-slate-700 opacity-50" size={100} />
                  <h3 className="text-xs font-black text-amber-500 uppercase mb-4 relative z-10">Current Standing</h3>
                  
                  <div className="relative z-10 space-y-4">
                      <div>
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Latest Verdict</label>
                        <p className="text-lg font-bold text-white leading-tight">{judicialInfo?.verdict || "Pending Judgment"}</p>
                      </div>

                      {judicialInfo?.nextDate && (
                         <div className="flex items-center gap-2 mt-2 bg-amber-500/20 border border-amber-500/30 p-3 rounded-lg">
                            <Calendar size={16} className="text-amber-500"/>
                            <div>
                                <label className="text-[10px] text-amber-500/70 uppercase font-bold block leading-none">Next Hearing</label>
                                <span className="text-sm font-bold text-amber-500">{judicialInfo.nextDate}</span>
                            </div>
                         </div>
                      )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex-1 overflow-y-auto">
                    <h3 className="text-xs font-black text-slate-400 uppercase mb-4">Case Details</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                            <span className="text-sm text-slate-500">Victim</span>
                            <span className="text-sm font-bold text-slate-800">{foundCase.victimName}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                            <span className="text-sm text-slate-500">Accused</span>
                            <span className="text-sm font-bold text-slate-800">{foundCase.suspectName || foundCase.accused || "Unknown"}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                            <span className="text-sm text-slate-500">Investigating Officer</span>
                            <span className="text-sm font-bold text-slate-800">{foundCase.ioName || "Not Assigned"}</span>
                        </div>
                        <div className="pt-2">
                            <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Description</span>
                            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg">
                                {foundCase.description || "No case description available."}
                            </p>
                        </div>
                    </div>
                </div>
              </div>

              {/* MIDDLE: Hearing History (Scrollable) */}
              <div className="lg:col-span-1 bg-white p-0 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
                 <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-800 uppercase flex items-center gap-2">
                        <History size={16} className="text-purple-600"/> Hearing History
                    </h3>
                    <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[10px] font-bold">{hearings.length} Records</span>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {hearings.length > 0 ? (
                        hearings.map((h: any, idx: number) => (
                            <div key={idx} className="relative pl-6 pb-6 border-l-2 border-slate-200 last:pb-0 last:border-0 group">
                                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-purple-200 group-hover:border-purple-500 transition-colors"></div>
                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 group-hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-xs font-black text-purple-600 uppercase">{h.date || "Date Unknown"}</p>
                                        {h.nextDate && <span className="text-[9px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600">Next: {h.nextDate}</span>}
                                    </div>
                                    <p className="text-sm text-slate-700 font-medium leading-relaxed">
                                        "{h.summary || h.remarks || h.activity || "No details recorded"}"
                                    </p>
                                    {h.judge && <p className="text-[10px] text-slate-400 mt-2 text-right">- Judge {h.judge}</p>}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-300">
                            <History size={40} className="mb-2 opacity-20"/>
                            <p className="text-sm font-bold">No Hearings Recorded</p>
                        </div>
                    )}
                 </div>
              </div>

              {/* RIGHT: Documents (Scrollable) */}
              <div className="lg:col-span-1 bg-white p-0 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
                 <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-800 uppercase flex items-center gap-2">
                        <FileSymlink size={16} className="text-blue-600"/> Digital Evidence
                    </h3>
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold">{allDocs.length} Files</span>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {allDocs.length > 0 ? (
                        allDocs.map((doc: any, i: number) => (
                            <div key={i} onClick={() => setPreviewDoc(doc)} className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 cursor-pointer transition-all group bg-white shadow-sm">
                                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                    <FileText size={20}/>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-800 truncate">{doc.name || "Untitled Document"}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{doc.type || "Unknown Type"}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-1.5 hover:bg-white rounded-full text-slate-400 hover:text-blue-600 transition-colors">
                                        <Eye size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-300">
                            <File size={40} className="mb-2 opacity-20"/>
                            <p className="text-sm font-bold">No Documents Found</p>
                        </div>
                    )}
                 </div>
              </div>

            </div>
          </div>
        )}
      </main>

      {/* DOCUMENT PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-2xl overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2"><FileText size={18}/> {previewDoc.name}</h3>
                <p className="text-xs text-slate-400">File Type: {previewDoc.type}</p>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="bg-white/10 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"><X size={20}/></button>
            </div>
            
            <div className="flex-1 bg-slate-100 relative overflow-hidden flex items-center justify-center p-4">
               {previewDoc.fileData ? (
                   (previewDoc.type && previewDoc.type.includes('image')) || (previewDoc.name && previewDoc.name.match(/\.(jpg|jpeg|png|gif)$/i)) ? (
                       <img src={previewDoc.fileData} alt="Preview" className="max-w-full max-h-full object-contain shadow-lg rounded" />
                   ) : (
                       <iframe src={previewDoc.fileData} className="w-full h-full bg-white shadow-lg rounded" title="Doc Preview" />
                   )
               ) : (
                 <div className="text-center p-10">
                    <AlertCircle size={48} className="mx-auto text-slate-300 mb-4"/>
                    <h3 className="text-xl font-bold text-slate-700">Preview Failed</h3>
                    <p className="text-slate-500">The file content is missing from the database record.</p>
                 </div>
               )}
            </div>
          </div>
        </div>
      )}

      {showProfile && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-[200]">
           <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95">
              <button onClick={() => setShowProfile(false)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500"><X/></button>
              <div className="mb-6"><h2 className="font-bold text-lg text-slate-800">Security Settings</h2><p className="text-sm text-slate-500">Update your account password.</p></div>
              <div className="space-y-4">
                  <div><label className="block text-sm font-bold text-slate-700 mb-1">New Password</label><input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg focus:border-amber-500 outline-none" placeholder="••••••••"/></div>
                  <div><label className="block text-sm font-bold text-slate-700 mb-1">Confirm Password</label><input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg focus:border-amber-500 outline-none" placeholder="••••••••"/></div>
                  <button onClick={handleUpdatePassword} className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-colors">Update Password</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}