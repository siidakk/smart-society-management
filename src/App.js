import React, { useState, useEffect } from 'react';
import { 
  Shield, CreditCard, MessageSquare, Bell, Users, 
  PieChart, ChevronRight, Lock, LogOut, Plus, CheckCircle, Trash2, Layout, AlertCircle, UserPlus, User
} from 'lucide-react';

// FIREBASE IMPORTS
import { db, auth } from './firebase'; 
import { 
  collection, addDoc, onSnapshot, updateDoc, deleteDoc, doc, query, orderBy, where, setDoc
} from "firebase/firestore";
import { 
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged 
} from "firebase/auth";

// --- LANDING VIEW ---
const LandingView = ({ onAdminLogin, onResidentLogin, onResidentSignup }) => (
  <div className="min-h-screen bg-white">
    <nav className="fixed w-full bg-white/80 backdrop-blur-md z-50 border-b p-4 flex justify-between items-center px-8">
      <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl"><Shield /> SmartSociety</div>
      <div className="flex gap-4">
        <button onClick={onAdminLogin} className="text-slate-600 font-semibold hover:text-indigo-600">Admin Portal</button>
        <button onClick={onResidentLogin} className="bg-indigo-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-indigo-700 transition">Resident Login</button>
      </div>
    </nav>
    <section className="pt-48 text-center px-4">
      <h1 className="text-6xl font-extrabold mb-6 tracking-tighter">Society Management <span className="text-indigo-600">Reimagined.</span></h1>
      <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto">A secure cloud platform for residents to manage complaints and stay updated with society notices.</p>
      <div className="flex justify-center gap-4">
        <button onClick={onResidentSignup} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition shadow-xl">Join as Resident <UserPlus /></button>
      </div>
    </section>
  </div>
);

// --- AUTH VIEW ---
const AuthView = ({ mode, onAuth, onBack, role }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [flatNo, setFlatNo] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-slate-100">
        <div className="text-center mb-8">
          <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            {mode === 'signup' ? <UserPlus className="text-white" /> : <Lock className="text-white" />}
          </div>
          <h2 className="text-3xl font-bold text-slate-800">{role === 'admin' ? 'Admin Login' : (mode === 'signup' ? 'Resident Sign Up' : 'Resident Login')}</h2>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onAuth(email, password, flatNo); }} className="space-y-4">
          {mode === 'signup' && (
            <input type="text" placeholder="Flat Number (e.g. A-101)" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={flatNo} onChange={(e) => setFlatNo(e.target.value)} required />
          )}
          <input type="email" placeholder="Email" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition">
            {mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>
        <button onClick={onBack} className="w-full mt-6 text-slate-400 text-sm hover:underline">← Back</button>
      </div>
    </div>
  );
};

// --- DASHBOARD WRAPPER ---
const MainDashboard = ({ user, role, onLogout, complaints, notices, members, addComplaint, resolveComplaint, deleteComplaint, addNotice, deleteMember }) => {
  const [activeTab, setActiveTab] = useState(role === 'admin' ? 'overview' : 'complaints');
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('General');
  const [noticeTitle, setNoticeTitle] = useState('');

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {[
              { id: 'members', title: "Member Management", icon: <Users />, color: "bg-blue-500", desc: `${members.length} Total Residents` },
              { id: 'billing', title: "Maintenance Billing", icon: <CreditCard />, color: "bg-emerald-500", desc: "12 Invoices Pending" },
              { id: 'complaints', title: "Complaint Handling", icon: <MessageSquare />, color: "bg-orange-500", desc: `${complaints.filter(c => c.status === 'Pending').length} Open Issues` },
              { id: 'notices', title: "Notice Sharing", icon: <Bell />, color: "bg-purple-500", desc: `${notices.length} Active Notices` },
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

      case 'members':
        return (
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm animate-in fade-in duration-500">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-800"><Users className="text-indigo-600"/> Society Members</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-400 border-b">
                    <th className="pb-4 font-bold uppercase text-xs">Flat No</th>
                    <th className="pb-4 font-bold uppercase text-xs">Email Address</th>
                    <th className="pb-4 font-bold uppercase text-xs">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {members.map(member => (
                    <tr key={member.id} className="hover:bg-slate-50 transition group">
                      <td className="py-4 font-bold text-slate-700">{member.flatNo}</td>
                      <td className="py-4 text-slate-500">{member.email}</td>
                      <td className="py-4">
                        <button 
                          onClick={() => { if(window.confirm(`Delete resident in ${member.flatNo}?`)) deleteMember(member.id); }}
                          className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition flex items-center gap-2"
                        >
                          <Trash2 className="w-5 h-5" /> <span className="text-xs font-bold hidden group-hover:inline">Delete Resident</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {members.length === 0 && <p className="text-center py-10 text-slate-400 italic">No residents registered yet.</p>}
            </div>
          </div>
        );

      case 'notices':
        return (
          <div className="max-w-4xl space-y-6">
            {role === 'admin' && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-600"/> Post New Notice</h3>
                <div className="flex gap-3">
                  <input type="text" className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" placeholder="Notice Heading..." value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} />
                  <button onClick={() => { if(noticeTitle) { addNotice(noticeTitle); setNoticeTitle(''); } }} className="bg-indigo-600 text-white px-6 rounded-2xl font-bold hover:bg-indigo-700 transition">Post</button>
                </div>
              </div>
            )}
            <div className="grid gap-4">
              {notices.map(n => (
                <div key={n.id} className="bg-white p-6 rounded-3xl border border-indigo-100 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600"><Bell /></div>
                    <div><p className="font-bold text-lg text-slate-800">{n.title}</p><p className="text-xs text-slate-400">{n.date}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'complaints':
        const pending = complaints.filter(c => c.status === 'Pending');
        const resolved = complaints.filter(c => c.status === 'Resolved');
        return (
          <div className="max-w-6xl animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 mb-10 shadow-sm">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Plus className="text-indigo-600"/> Lodge New Complaint</h3>
              <form onSubmit={(e) => { e.preventDefault(); addComplaint(newTitle, newType); setNewTitle(''); }} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input type="text" className="p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" placeholder="What is the issue?" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <select className="p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none" value={newType} onChange={(e) => setNewType(e.target.value)}>
                  <option>General</option><option>Urgent</option><option>Maintenance</option>
                </select>
                <button type="submit" className="bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-indigo-700 transition">Submit</button>
              </form>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div>
                <h3 className="font-bold text-slate-700 uppercase tracking-widest text-sm mb-4">Pending ({pending.length})</h3>
                <div className="space-y-4">
                  {pending.map(c => (
                    <div key={c.firestoreId} className="bg-white p-6 rounded-3xl border border-slate-100 flex justify-between items-center shadow-sm">
                      <div><p className="font-bold text-slate-800">{c.title}</p><p className="text-[10px] font-bold text-indigo-600 italic">Flat: {c.flat} • {c.type}</p></div>
                      <div className="flex gap-2">
                        {role === 'admin' && <button onClick={() => resolveComplaint(c.firestoreId)} className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition"><CheckCircle /></button>}
                        <button onClick={() => deleteComplaint(c.firestoreId)} className="p-2 text-slate-300 hover:text-red-500 transition"><Trash2 /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-bold text-slate-700 uppercase tracking-widest text-sm mb-4">Resolved History</h3>
                <div className="space-y-4 opacity-70">
                  {resolved.map(c => (
                    <div key={c.firestoreId} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex justify-between items-center grayscale">
                      <div><p className="font-bold text-slate-500 line-through">{c.title}</p><p className="text-[10px]">Resolved on {c.date}</p></div>
                      <CheckCircle className="text-green-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default: return <div className="p-10 bg-white rounded-3xl border text-center">Feature Coming Soon</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className="w-72 bg-slate-900 text-white hidden lg:flex flex-col p-8 shrink-0">
        <div className="mb-12 font-black text-2xl italic flex items-center gap-2"><Shield className="text-indigo-400"/> SmartSociety</div>
        <nav className="flex-1 space-y-2">
          {role === 'admin' && <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold ${activeTab === 'overview' ? 'bg-indigo-600' : 'text-slate-500'}`}><Layout /> Overview</button>}
          {role === 'admin' && <button onClick={() => setActiveTab('members')} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold ${activeTab === 'members' ? 'bg-indigo-600' : 'text-slate-500'}`}><Users /> Members</button>}
          <button onClick={() => setActiveTab('notices')} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold ${activeTab === 'notices' ? 'bg-indigo-600' : 'text-slate-500'}`}><Bell /> Notice Board</button>
          <button onClick={() => setActiveTab('complaints')} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold ${activeTab === 'complaints' ? 'bg-indigo-600' : 'text-slate-500'}`}><MessageSquare /> Complaints</button>
        </nav>
        <button onClick={onLogout} className="w-full flex items-center gap-4 p-4 text-red-400 font-bold hover:bg-red-900/20 rounded-2xl mt-auto transition-all"><LogOut /> Logout</button>
      </aside>
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="mb-8 flex justify-between items-center">
          <h2 className="text-4xl font-black text-slate-900 capitalize tracking-tight">{activeTab}</h2>
          {activeTab !== 'overview' && role === 'admin' && <button onClick={() => setActiveTab('overview')} className="bg-white border px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition">← Dashboard</button>}
        </header>
        {renderContent()}
      </main>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
const SmartSocietyApp = () => {
  const [view, setView] = useState('landing'); 
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); 
  const [complaints, setComplaints] = useState([]);
  const [notices, setNotices] = useState([]);
  const [members, setMembers] = useState([]);
  const [alert, setAlert] = useState({ visible: false, message: '', type: 'success' });

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        if (currentUser.email === 'admin@society.com') setRole('admin');
        else setRole('resident');
        setView('dashboard');
      } else {
        setUser(null); setRole(null); setComplaints([]); setView('landing');
      }
    });
  }, []);

  useEffect(() => {
    if (!user || !role) return;
    setComplaints([]);
    const unsubNotices = onSnapshot(query(collection(db, "notices"), orderBy("createdAt", "desc")), (snap) => setNotices(snap.docs.map(d => ({ ...d.data(), id: d.id }))));

    let unsubMembers = () => {};
    if (role === 'admin') {
        unsubMembers = onSnapshot(query(collection(db, "users"), orderBy("flatNo", "asc")), (snap) => setMembers(snap.docs.map(d => ({ ...d.data(), id: d.id }))));
    }

    const unsubComplaints = onSnapshot(role === 'admin' ? query(collection(db, "complaints"), orderBy("createdAt", "desc")) : query(collection(db, "complaints"), where("uid", "==", user.uid)), (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));
      setComplaints(role === 'admin' ? data : data.sort((a,b) => b.createdAt - a.createdAt));
    });

    return () => { unsubNotices(); unsubComplaints(); unsubMembers(); };
  }, [user, role]);

  const showAlert = (message, type = 'success') => {
    setAlert({ visible: true, message, type });
    setTimeout(() => setAlert({ visible: false, message: '', type: 'success' }), 3000);
  };

  const handleAuth = async (email, password, flat) => {
    try {
      if (view === 'res-signup') {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", res.user.uid), { uid: res.user.uid, email, flatNo: flat, role: 'resident', createdAt: new Date() });
        showAlert("Account created! Welcome.");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showAlert("Welcome back!");
      }
    } catch (err) {
      let msg = err.message;
      if (err.code === 'auth/wrong-password') msg = "Wrong password.";
      if (err.code === 'auth/user-not-found') msg = "User not registered.";
      showAlert(msg, 'error');
    }
  };

  const addComplaint = async (title, type) => {
    const myProfile = members.find(m => m.uid === user.uid);
    const finalFlat = myProfile ? myProfile.flatNo : "Resident";
    await addDoc(collection(db, "complaints"), { title, type, flat: finalFlat, uid: user.uid, status: 'Pending', date: new Date().toLocaleDateString(), createdAt: new Date() });
    showAlert("Complaint lodged successfully!");
  };

  const resolveComplaint = async (id) => {
    await updateDoc(doc(db, "complaints", id), { status: 'Resolved' });
    showAlert("Complaint resolved!");
  };

  const deleteComplaint = async (id) => {
    await deleteDoc(doc(db, "complaints", id));
    showAlert("Complaint record deleted!", "error");
  };

  const addNotice = async (title) => {
    await addDoc(collection(db, "notices"), { title, date: new Date().toLocaleDateString(), createdAt: new Date() });
    showAlert("Notice posted successfully!");
  };

  const deleteMember = async (id) => {
    try {
      await deleteDoc(doc(db, "users", id));
      showAlert("Resident removed from society!", "error");
    } catch (err) { showAlert("Delete failed", "error"); }
  };

  return (
    <>
      {alert.visible && (
        <div className={`fixed top-6 right-6 z-[100] p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right duration-300 ${alert.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          <div className="bg-white/20 p-2 rounded-lg"><Bell className="w-5 h-5" /></div>
          <p className="font-bold pr-4">{alert.message}</p>
        </div>
      )}
      {view === 'landing' && <LandingView onAdminLogin={() => setView('admin-login')} onResidentLogin={() => setView('res-login')} onResidentSignup={() => setView('res-signup')} />}
      {(view === 'admin-login' || view === 'res-login' || view === 'res-signup') && <AuthView mode={view === 'res-signup' ? 'signup' : 'login'} role={view === 'admin-login' ? 'admin' : 'resident'} onAuth={handleAuth} onBack={() => setView('landing')} />}
      {view === 'dashboard' && user && <MainDashboard user={user} role={role} notices={notices} complaints={complaints} members={members} addComplaint={addComplaint} addNotice={addNotice} resolveComplaint={resolveComplaint} deleteComplaint={deleteComplaint} deleteMember={deleteMember} onLogout={() => signOut(auth)} />}
    </>
  );
};

export default SmartSocietyApp;