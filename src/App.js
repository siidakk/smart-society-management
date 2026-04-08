import React, { useState, useEffect } from 'react';
import { 
  Shield, CreditCard, MessageSquare, Bell, Users, 
  PieChart, ChevronRight, Lock, LogOut, Plus, CheckCircle, Trash2, Layout, AlertCircle, Home, X
} from 'lucide-react';

// 1. IMPORT FIREBASE TOOLS
import { db } from './firebase'; 
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy 
} from "firebase/firestore";

// --- COMPONENTS OUTSIDE TO PREVENT FOCUS LOSS ---

const LandingView = ({ onLoginClick }) => (
  <div className="min-h-screen bg-white">
    <nav className="fixed w-full bg-white/80 backdrop-blur-md z-50 border-b p-4 flex justify-between items-center px-8">
      <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl"><Shield /> SmartSociety</div>
      <button onClick={onLoginClick} className="bg-indigo-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-indigo-700 transition">Admin Login</button>
    </nav>
    <section className="pt-48 text-center px-4">
      <span className="bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-bold mb-6 inline-block uppercase tracking-wider">Society Management 2.0</span>
      <h1 className="text-6xl md:text-8xl font-extrabold mb-6 tracking-tighter">Your Society, <span className="text-indigo-600">Digitized.</span></h1>
      <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">Automate member management, maintenance billing, and complaints with our secure, real-time dashboard.</p>
      <button onClick={onLoginClick} className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold flex items-center gap-2 mx-auto hover:scale-105 transition-transform shadow-xl">Launch Admin Portal <ChevronRight /></button>
    </section>
  </div>
);

const LoginView = ({ onLogin, onBack }) => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-slate-100">
      <div className="text-center mb-8">
        <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 rotate-3 shadow-lg shadow-indigo-200">
          <Lock className="text-white w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">Admin Login</h2>
        <p className="text-slate-400 mt-2">Secure access to SmartSociety cloud</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); onLogin(); }} className="space-y-4">
        <input type="email" placeholder="Email" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition" defaultValue="admin@society.com" />
        <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition" defaultValue="password" />
        <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">Sign In</button>
      </form>
      <button onClick={onBack} className="w-full mt-6 text-slate-400 text-sm hover:underline">← Back to website</button>
    </div>
  </div>
);

const AdminDashboard = ({ 
  activeTab, setActiveTab, complaints, addComplaint, resolveComplaint, deleteComplaint, 
  newTitle, setNewTitle, newType, setNewType, newFlat, setNewFlat, onLogout, alert 
}) => {
  
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {[
              { id: 'members', title: "Member Management", icon: <Users />, color: "bg-blue-500", desc: "245 Total Residents" },
              { id: 'billing', title: "Maintenance Billing", icon: <CreditCard />, color: "bg-emerald-500", desc: "12 Invoices Pending" },
              { id: 'complaints', title: "Complaint Handling", icon: <MessageSquare />, color: "bg-orange-500", desc: `${complaints.filter(c => c.status === 'Pending').length} Open Issues` },
              { id: 'notices', title: "Notice Sharing", icon: <Bell />, color: "bg-purple-500", desc: "3 Active Notices" },
              { id: 'payments', title: "Payment Tracking", icon: <PieChart />, color: "bg-indigo-500", desc: "92% Collected" },
            ].map((m) => (
              <div key={m.id} onClick={() => setActiveTab(m.id)} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-400 cursor-pointer transition-all group">
                <div className={`${m.color} text-white w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>{m.icon}</div>
                <h3 className="font-bold text-xl mb-1">{m.title}</h3>
                <p className="text-slate-400 text-sm">{m.desc}</p>
              </div>
            ))}
          </div>
        );
      
      case 'complaints':
        const pending = complaints.filter(c => c.status === 'Pending');
        const resolved = complaints.filter(c => c.status === 'Resolved');

        return (
          <div className="max-w-6xl animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 mb-10 shadow-sm">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800"><Plus className="text-indigo-600"/> Lodge New Society Complaint</h3>
              <form onSubmit={addComplaint} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input type="text" className="p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm" placeholder="Issue Name" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <input type="text" className="p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm" placeholder="Flat No" value={newFlat} onChange={(e) => setNewFlat(e.target.value)} />
                <select className="p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none cursor-pointer text-sm" value={newType} onChange={(e) => setNewType(e.target.value)}>
                  <option>General</option><option>Urgent</option><option>Maintenance</option><option>Security</option>
                </select>
                <button type="submit" className="bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">Submit</button>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div>
                <div className="flex items-center gap-3 mb-6 px-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse"></div>
                  <h3 className="font-bold text-slate-700 uppercase tracking-widest text-sm">Pending Complaints ({pending.length})</h3>
                </div>
                <div className="space-y-4">
                  {pending.map(c => (
                    <div key={c.id} className="bg-white p-6 rounded-3xl border border-slate-100 flex justify-between items-center hover:border-orange-200 transition-all shadow-sm">
                      <div>
                        <p className="font-bold text-slate-800 text-lg">{c.title}</p>
                        <div className="flex gap-2 items-center mt-1">
                          <span className="text-[10px] font-bold bg-orange-50 text-orange-600 px-2 py-0.5 rounded italic">Flat: {c.flat}</span>
                          <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">{c.type}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {/* Note: We use firestoreId for the update and delete actions */}
                        <button onClick={() => resolveComplaint(c.firestoreId, c.flat)} className="p-3 text-green-600 hover:bg-green-50 rounded-xl transition" title="Mark Resolved"><CheckCircle className="w-5 h-5" /></button>
                        <button onClick={() => deleteComplaint(c.firestoreId)} className="p-3 text-slate-300 hover:text-red-500 transition"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-6 px-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <h3 className="font-bold text-slate-700 uppercase tracking-widest text-sm">Resolved History ({resolved.length})</h3>
                </div>
                <div className="space-y-4 opacity-70">
                  {resolved.map(c => (
                    <div key={c.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex justify-between items-center grayscale">
                      <div>
                        <p className="font-bold text-slate-500 text-lg line-through">{c.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 italic mt-1">Flat {c.flat} • Resolved on {c.date}</p>
                      </div>
                      <button onClick={() => deleteComplaint(c.firestoreId)} className="p-3 text-slate-300 hover:text-red-500 transition"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-white p-12 rounded-[2rem] border border-slate-200 text-center shadow-sm">
            <Shield className="text-slate-200 w-16 h-16 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2 text-slate-800">Automated {activeTab} System</h3>
            <p className="text-slate-400 uppercase tracking-widest text-[10px] font-bold italic">Society Cloud Monitoring Active</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans relative">
      {alert.visible && (
        <div className={`fixed top-6 right-6 z-[100] p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right duration-300 ${alert.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          <div className="bg-white/20 p-2 rounded-lg"><Bell className="w-5 h-5" /></div>
          <p className="font-bold pr-4">{alert.message}</p>
        </div>
      )}

      <aside className="w-72 bg-slate-900 text-white hidden lg:flex flex-col p-8 border-r border-slate-800">
        <div className="flex items-center gap-3 mb-12 font-black text-2xl tracking-tighter italic"><Shield className="text-indigo-400 w-8 h-8" /> SmartSociety</div>
        <nav className="flex-1 space-y-2">
          {[
            { id: 'overview', name: 'Dashboard', icon: <Layout /> },
            { id: 'members', name: 'Members', icon: <Users /> },
            { id: 'billing', name: 'Billing', icon: <CreditCard /> },
            { id: 'complaints', name: 'Complaints', icon: <MessageSquare /> },
            { id: 'notices', name: 'Notices', icon: <Bell /> },
            { id: 'payments', name: 'Payments', icon: <PieChart /> },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-800'}`}>
              {React.cloneElement(item.icon, { className: "w-5 h-5" })} {item.name}
            </button>
          ))}
        </nav>
        <button onClick={onLogout} className="flex items-center gap-4 p-4 text-red-400 font-bold hover:bg-red-900/20 rounded-2xl mt-auto"><LogOut className="w-5 h-5"/> Logout</button>
      </aside>

      <main className="flex-1 p-12 overflow-y-auto">
        <header className="mb-12 flex justify-between items-end">
          <div><h2 className="text-4xl font-black text-slate-900 capitalize tracking-tight">{activeTab}</h2><p className="text-slate-400 font-medium">Control Center • Active</p></div>
          {activeTab !== 'overview' && <button onClick={() => setActiveTab('overview')} className="bg-white border border-slate-200 px-6 py-2 rounded-xl text-sm font-bold text-slate-600 shadow-sm">← Back</button>}
        </header>
        {renderContent()}
      </main>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
const SmartSocietyApp = () => {
  const [currentView, setCurrentView] = useState('landing'); 
  const [activeTab, setActiveTab] = useState('overview');   
  const [alert, setAlert] = useState({ visible: false, message: '', type: 'success' });
  const [complaints, setComplaints] = useState([]);
  
  const [newTitle, setNewTitle] = useState('');
  const [newFlat, setNewFlat] = useState('');
  const [newType, setNewType] = useState('General');

  // --- FIREBASE REAL-TIME SYNC ---
 // --- UPDATE THIS IN YOUR App.js ---
useEffect(() => {
  const complaintsCollection = collection(db, "complaints");
  
  // We remove 'query' and 'orderBy' for a moment just to ensure data flows
  const unsubscribe = onSnapshot(complaintsCollection, (querySnapshot) => {
    const complaintsArr = [];
    querySnapshot.forEach((doc) => {
      // Log each item to your browser console so you can see it working
      console.log("Document found:", doc.id, doc.data());
      complaintsArr.push({ ...doc.data(), firestoreId: doc.id });
    });
    setComplaints(complaintsArr);
  }, (error) => {
    // This will alert you specifically if the permission error happens again
    console.error("Firebase Subscription Error:", error);
  });

  return () => unsubscribe();
}, []);

  const showAlert = (message, type = 'success') => {
    setAlert({ visible: true, message, type });
    setTimeout(() => setAlert({ visible: false, message: '', type: 'success' }), 3000);
  };

  const addComplaint = async (e) => {
    e.preventDefault();
    if (!newTitle || !newFlat) {
      showAlert('Please fill all fields', 'error');
      return;
    }
    try {
      await addDoc(collection(db, "complaints"), {
        id: Date.now(),
        title: newTitle,
        flat: newFlat,
        type: newType,
        status: 'Pending',
        date: new Date().toLocaleDateString(),
        createdAt: new Date() // Used for ordering
      });
      setNewTitle(''); setNewFlat(''); setNewType('General');
      showAlert(`Complaint registered for Flat ${newFlat}`);
    } catch (err) {
      showAlert('Failed to save to cloud', 'error');
    }
  };

  const resolveComplaint = async (firestoreId, flatNo) => {
    try {
      const docRef = doc(db, "complaints", firestoreId);
      await updateDoc(docRef, { 
        status: 'Resolved',
        date: new Date().toLocaleDateString() 
      });
      showAlert(`Complaint for Flat ${flatNo} Resolved!`);
    } catch (err) {
      showAlert('Update failed', 'error');
    }
  };

  const deleteComplaint = async (firestoreId) => {
    try {
      await deleteDoc(doc(db, "complaints", firestoreId));
      showAlert('Record deleted permanently', 'error');
    } catch (err) {
      showAlert('Delete failed', 'error');
    }
  };

  return (
    <>
      {currentView === 'landing' && <LandingView onLoginClick={() => setCurrentView('login')} />}
      {currentView === 'login' && <LoginView onLogin={() => setCurrentView('dashboard')} onBack={() => setCurrentView('landing')} />}
      {currentView === 'dashboard' && (
        <AdminDashboard 
          activeTab={activeTab} setActiveTab={setActiveTab}
          complaints={complaints} addComplaint={addComplaint}
          resolveComplaint={resolveComplaint} deleteComplaint={deleteComplaint}
          newTitle={newTitle} setNewTitle={setNewTitle}
          newFlat={newFlat} setNewFlat={setNewFlat}
          newType={newType} setNewType={setNewType}
          alert={alert} onLogout={() => setCurrentView('landing')}
        />
      )}
    </>
  );
};

export default SmartSocietyApp;