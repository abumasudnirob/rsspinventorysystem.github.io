import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  CreditCard, 
  FileText, 
  LogOut, 
  Plus, 
  Search, 
  TrendingUp, 
  AlertCircle,
  ChevronRight,
  Download,
  Store,
  User as UserIcon,
  Edit2,
  X,
  Check,
  Printer,
  Camera,
  Key,
  Image as ImageIcon,
  UserPlus,
  Menu,
  ArrowLeft,
  Bell,
  Settings,
  Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User, Product, Sale, AdminDashboardData } from "./types";
import { ROBI_RED } from "./constants";
import { cn } from "./lib/utils";

// --- Components ---

const Button = ({ className, variant = "primary", size = "md", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "outline" | "ghost", size?: "sm" | "md" | "lg" }) => {
  const variants = {
    primary: "bg-gradient-to-br from-[#E60000] to-[#B30000] text-white shadow-lg shadow-[#E60000]/20 hover:shadow-[#E60000]/40 hover:-translate-y-0.5",
    secondary: "bg-zinc-900 text-white hover:bg-zinc-800 shadow-lg shadow-zinc-900/10 hover:-translate-y-0.5",
    outline: "border-2 border-[#E60000] text-[#E60000] hover:bg-[#E60000]/5",
    ghost: "text-zinc-600 hover:bg-zinc-100",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-4 text-base",
  };
  return (
    <button 
      className={cn(
        "rounded-2xl font-black uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2", 
        variants[variant], 
        sizes[size],
        className
      )} 
      {...props} 
    />
  );
};

const Card = ({ children, className, glass = false, ...props }: React.HTMLAttributes<HTMLDivElement> & { glass?: boolean }) => (
  <div 
    className={cn(
      "rounded-[2rem] border transition-all duration-300",
      glass 
        ? "bg-white/70 backdrop-blur-xl border-white/50 shadow-2xl shadow-zinc-200/50" 
        : "bg-white border-zinc-100 shadow-xl shadow-zinc-200/30 hover:shadow-2xl hover:shadow-zinc-200/50",
      className
    )} 
    {...props}
  >
    {children}
  </div>
);

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className={cn(
      "w-full px-5 py-3.5 bg-zinc-50/50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#E60000]/10 focus:border-[#E60000] transition-all font-medium text-zinc-900 placeholder:text-zinc-400", 
      className
    )} 
    {...props} 
  />
);

const Select = ({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select 
    className={cn(
      "w-full px-5 py-3.5 bg-zinc-50/50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#E60000]/10 focus:border-[#E60000] transition-all font-medium text-zinc-900", 
      className
    )} 
    {...props}
  >
    {children}
  </select>
);

// --- Pages ---

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"login" | "signup" | "forgot" | "verify" | "reset">("login");
  const [otp, setOtp] = useState("");
  const [signupData, setSignupData] = useState({ email: "", phone: "", name: "", username: "", password: "", confirmPassword: "" });
  const [resetData, setResetData] = useState({ email: "", otp: "", newPassword: "", confirmPassword: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data);
      } else {
        setError(data.error || "Invalid email or password");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) return setError("Passwords do not match");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup-ceo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupData),
      });
      if (res.ok) {
        setView("verify");
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) {
      setError("Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupData.email, otp }),
      });
      if (res.ok) {
        const data = await res.json();
        onLogin(data.user);
      } else {
        setError("Invalid OTP");
      }
    } catch (err) {
      setError("Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setResetData({ ...resetData, email });
        setView("reset");
      } else {
        setError("User not found");
      }
    } catch (err) {
      setError("Request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetData.newPassword !== resetData.confirmPassword) return setError("Passwords do not match");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resetData),
      });
      if (res.ok) {
        setView("login");
        setError("Password reset successful. Please login.");
      } else {
        setError("Invalid OTP or expired");
      }
    } catch (err) {
      setError("Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#E60000]/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#E60000]/5 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="w-full max-w-md relative z-10"
      >
        <Card glass className="p-10">
          <div className="text-center mb-10">
            <motion.div 
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-20 h-20 bg-gradient-to-br from-[#E60000] to-[#B30000] rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-[#E60000]/30 rotate-3"
            >
              <Store className="text-white w-10 h-10 -rotate-3" />
            </motion.div>
            <h1 className="text-4xl font-black text-zinc-900 tracking-tighter uppercase">ROBI</h1>
            <p className="text-xs font-black text-[#E60000] uppercase tracking-[0.4em] mt-1">Inventory System</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </motion.div>
          )}

          {view !== "login" && (
            <button 
              onClick={() => { setView("login"); setError(""); }}
              className="mb-6 flex items-center gap-2 text-zinc-400 hover:text-zinc-900 font-bold text-xs uppercase tracking-widest transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              Back to Login
            </button>
          )}

          {view === "login" && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Email Address</label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">Password</label>
                  <button type="button" onClick={() => setView("forgot")} className="text-[10px] font-black text-[#E60000] uppercase tracking-widest hover:underline">Forgot?</button>
                </div>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
              </div>
              <Button type="submit" className="w-full py-4" disabled={loading}>
                {loading ? "Authenticating..." : "Sign In"}
              </Button>
              <p className="text-center text-xs font-bold text-zinc-500">
                Don't have a CEO account?{" "}
                <button type="button" onClick={() => setView("signup")} className="text-[#E60000] hover:underline">Register</button>
              </p>
            </form>
          )}

          {view === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Full Name</label>
                  <Input value={signupData.name} onChange={e => setSignupData({ ...signupData, name: e.target.value })} placeholder="John Doe" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Username</label>
                  <Input value={signupData.username} onChange={e => setSignupData({ ...signupData, username: e.target.value })} placeholder="johndoe" required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Email</label>
                <Input type="email" value={signupData.email} onChange={e => setSignupData({ ...signupData, email: e.target.value })} placeholder="john@company.com" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Phone</label>
                <Input value={signupData.phone} onChange={e => setSignupData({ ...signupData, phone: e.target.value })} placeholder="+880..." required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Password</label>
                  <Input type="password" value={signupData.password} onChange={e => setSignupData({ ...signupData, password: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Confirm</label>
                  <Input type="password" value={signupData.confirmPassword} onChange={e => setSignupData({ ...signupData, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <Button type="submit" className="w-full py-4 mt-4" disabled={loading}>
                {loading ? "Creating Account..." : "Register CEO"}
              </Button>
            </form>
          )}

          {view === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Registered Email</label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required />
              </div>
              <Button type="submit" className="w-full py-4" disabled={loading}>
                {loading ? "Sending OTP..." : "Reset Password"}
              </Button>
            </form>
          )}

          {view === "verify" && (
            <form onSubmit={handleVerify} className="space-y-6 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto">
                  <Bell className="text-emerald-600 w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-zinc-900">Verify OTP</h3>
                <p className="text-zinc-500 text-sm">We've sent a code to your email. Please enter it below.</p>
              </div>
              <Input value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" className="text-center text-2xl tracking-[0.5em] font-black" required />
              <Button type="submit" className="w-full py-4" disabled={loading}>
                {loading ? "Verifying..." : "Verify & Login"}
              </Button>
            </form>
          )}

          {view === "reset" && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">OTP from Email</label>
                <Input value={resetData.otp} onChange={e => setResetData({ ...resetData, otp: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">New Password</label>
                <Input type="password" value={resetData.newPassword} onChange={e => setResetData({ ...resetData, newPassword: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                <Input type="password" value={resetData.confirmPassword} onChange={e => setResetData({ ...resetData, confirmPassword: e.target.value })} required />
              </div>
              <Button type="submit" className="w-full py-4 mt-4" disabled={loading}>
                {loading ? "Resetting..." : "Change Password"}
              </Button>
            </form>
          )}

          <div className="mt-10 pt-8 border-t border-zinc-100/50 text-center">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em]">
              ©2026 Abu Masud Nirob
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

const CEODashboard = ({ user, onLogout }: { user: User, onLogout: () => void }) => {
  const [admins, setAdmins] = useState<User[]>([]);
  const [ceos, setCeos] = useState<User[]>([]);
  const [activeCeoTab, setActiveCeoTab] = useState<"overview" | "ceo-management">("overview");
  const [outlets, setOutlets] = useState<any[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<User | null>(null);
  const [isCreateAdminModalOpen, setIsCreateAdminModalOpen] = useState(false);
  const [isCreateCeoModalOpen, setIsCreateCeoModalOpen] = useState(false);
  const [isEditAdminModalOpen, setIsEditAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
  const [isCreateManagerModalOpen, setIsCreateManagerModalOpen] = useState(false);
  const [viewingOutletId, setViewingOutletId] = useState<number | null>(null);
  const [dashboardStats, setDashboardStats] = useState({ totalAdmins: 0, totalManagers: 0, totalOutlets: 0, recentActivity: [] });
  const [loading, setLoading] = useState(true);

  const fetchAdmins = async () => {
    const res = await fetch(`/api/ceo/admins/${user.id}`);
    setAdmins(await res.json());
  };

  const fetchCeos = async () => {
    const res = await fetch(`/api/ceo/ceos?ceoId=${user.id}`);
    setCeos(await res.json());
  };

  const fetchDashboardStats = async () => {
    const res = await fetch(`/api/ceo/dashboard?ceoId=${user.id}`);
    setDashboardStats(await res.json());
  };

  const fetchOutlets = async (adminId: number) => {
    const res = await fetch(`/api/ceo/outlets/${adminId}`);
    setOutlets(await res.json());
  };

  useEffect(() => {
    Promise.all([fetchAdmins(), fetchDashboardStats(), fetchCeos()]).finally(() => setLoading(false));
  }, []);

  const handleToggleAdminStatus = async (admin: User) => {
    const newStatus = admin.status === 'active' ? 'disabled' : 'active';
    const res = await fetch("/api/ceo/update-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        adminId: admin.id, 
        status: newStatus,
        name: admin.name,
        phone: admin.phone,
        email: admin.email,
        ceoId: user.id 
      }),
    });
    if (res.ok) fetchAdmins();
  };

  const handleToggleCeoStatus = async (target: User) => {
    const newStatus = target.status === 'active' ? 'disabled' : 'active';
    const res = await fetch("/api/ceo/update-ceo-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        targetId: target.id, 
        status: newStatus,
        ceoId: user.id 
      }),
    });
    if (res.ok) fetchCeos();
  };

  const handleDeleteCeo = async (id: number) => {
    if (!confirm("Are you sure you want to delete this CEO?")) return;
    const res = await fetch(`/api/ceo/ceos/${id}?ceoId=${user.id}`, { method: "DELETE" });
    if (res.ok) fetchCeos();
  };

  const handleDeleteAdmin = async (adminId: number) => {
    if (!confirm("Are you sure you want to delete this admin? This action cannot be undone.")) return;
    const res = await fetch(`/api/ceo/admins/${adminId}?ceoId=${user.id}`, { method: "DELETE" });
    if (res.ok) fetchAdmins();
  };

  if (viewingOutletId) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setViewingOutletId(null)}>
          <ChevronRight className="w-4 h-4 rotate-180 mr-2" /> Back to Admin View
        </Button>
        <ManagerDashboard user={{ ...user, shop_id: viewingOutletId } as any} initialTab="dashboard" isReadOnly={true} />
      </div>
    );
  }

  if (loading) return <div className="p-8 text-center text-zinc-500">Loading CEO Dashboard...</div>;

  return (
    <div className="space-y-12">
      <div className="flex gap-2 p-1.5 bg-zinc-100/80 backdrop-blur-md rounded-2xl w-fit border border-zinc-200/50 shadow-sm">
        {[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "ceo-management", label: "CEO Management", icon: UserIcon }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveCeoTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeCeoTab === tab.id 
                ? "bg-white text-[#E60000] shadow-md shadow-zinc-200/50" 
                : "text-zinc-400 hover:text-zinc-600 hover:bg-white/50"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeCeoTab === "overview" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="p-8 bg-zinc-900 text-white border-none shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#E60000]/20 rounded-full -mr-16 -mt-16 blur-3xl" />
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total System Admins</p>
          <h2 className="text-4xl font-black tracking-tighter">{dashboardStats.totalAdmins}</h2>
          <div className="mt-6 flex items-center gap-2 text-zinc-500 text-[10px] font-black uppercase tracking-widest">
            <UserIcon className="w-3 h-3" /> Active Administrators
          </div>
        </Card>
        <Card className="p-8 bg-white border-zinc-100 shadow-xl relative overflow-hidden group">
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Outlets</p>
          <h2 className="text-4xl font-black tracking-tighter text-zinc-900">{dashboardStats.totalOutlets}</h2>
          <div className="mt-6 flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
            <Store className="w-3 h-3" /> Managed Locations
          </div>
        </Card>
        <Card className="p-8 bg-white border-zinc-100 shadow-xl relative overflow-hidden group">
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Managers</p>
          <h2 className="text-4xl font-black tracking-tighter text-zinc-900">{dashboardStats.totalManagers}</h2>
          <div className="mt-6 flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
            <UserPlus className="w-3 h-3" /> Store Personnel
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-1 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-black text-zinc-900 uppercase tracking-widest">Admin Accounts</h3>
            <Button onClick={() => setIsCreateAdminModalOpen(true)} size="sm" className="h-8 w-8 p-0 rounded-lg">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-3">
            {admins.map(admin => (
              <div key={admin.id} className="relative group">
                <button 
                  onClick={() => {
                    setSelectedAdmin(admin);
                    fetchOutlets(admin.id);
                  }}
                  className={cn(
                    "w-full p-5 rounded-[2rem] flex items-center justify-between transition-all border-2 text-left",
                    selectedAdmin?.id === admin.id 
                      ? "bg-white border-[#E60000] shadow-xl shadow-[#E60000]/5" 
                      : "bg-zinc-50/50 border-transparent hover:bg-white hover:border-zinc-200"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", admin.status === 'disabled' ? "bg-zinc-200" : "bg-emerald-50")}>
                      <UserIcon className={cn("w-5 h-5", admin.status === 'disabled' ? "text-zinc-400" : "text-emerald-600")} />
                    </div>
                    <div>
                      <p className="font-black text-zinc-900 text-sm">{admin.name}</p>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{admin.status}</p>
                    </div>
                  </div>
                  <ChevronRight className={cn("w-4 h-4 transition-transform", selectedAdmin?.id === admin.id ? "text-[#E60000] translate-x-1" : "text-zinc-300")} />
                </button>
                {selectedAdmin?.id === admin.id && (
                  <div className="absolute right-12 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingAdmin(admin); setIsEditAdminModalOpen(true); }}
                      className="p-2 bg-white shadow-md rounded-lg text-zinc-400 hover:text-blue-600"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleToggleAdminStatus(admin); }}
                      className={cn("p-2 bg-white shadow-md rounded-lg", admin.status === 'disabled' ? "text-emerald-600" : "text-amber-600")}
                    >
                      {admin.status === 'disabled' ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteAdmin(admin.id); }}
                      className="p-2 bg-white shadow-md rounded-lg text-red-600"
                    >
                      <LogOut className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-10">
          {selectedAdmin ? (
            <div className="space-y-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase">Outlets: {selectedAdmin.name}</h2>
                  <p className="text-zinc-500 text-sm font-medium">Monitoring {outlets.length} locations for this administrator</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button onClick={() => setIsCreateManagerModalOpen(true)} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Create Outlet
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {outlets.map(outlet => (
                  <Card key={outlet.id} className="p-8 hover:border-[#E60000]/20 transition-all group">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-zinc-100 rounded-2xl flex items-center justify-center group-hover:bg-[#E60000]/5 transition-colors">
                          <Store className="text-zinc-600 w-7 h-7 group-hover:text-[#E60000]" />
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-zinc-900 group-hover:text-[#E60000] transition-colors">{outlet.shop_name}</h4>
                          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{outlet.shop_location}</p>
                        </div>
                      </div>
                      <Button onClick={() => setViewingOutletId(outlet.shop_id)} variant="outline" size="sm" className="rounded-xl">
                        View Status
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-6 pt-6 border-t border-zinc-50">
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-black tracking-[0.2em] mb-1">Manager</p>
                        <p className="text-sm font-black text-zinc-900">{outlet.name}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-black tracking-[0.2em] mb-1">Email</p>
                        <p className="text-sm font-bold text-zinc-500 truncate">{outlet.email}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-zinc-900 uppercase tracking-widest">System Activity Logs</h3>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Last 20 Actions</span>
              </div>
              <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 text-zinc-400 text-[10px] uppercase font-black tracking-widest">
                      <tr>
                        <th className="px-8 py-5">User</th>
                        <th className="px-8 py-5">Action</th>
                        <th className="px-8 py-5">Details</th>
                        <th className="px-8 py-5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {dashboardStats.recentActivity.map((log: any) => (
                        <tr key={log.id} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-[10px] font-black text-zinc-500">
                                {log.user_name?.[0]}
                              </div>
                              <div>
                                <p className="text-sm font-black text-zinc-900">{log.user_name}</p>
                                <p className="text-[10px] font-bold text-zinc-400 uppercase">{log.user_role}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <span className="px-2 py-1 rounded-md bg-zinc-100 text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-sm text-zinc-500 font-medium">{log.details}</td>
                          <td className="px-8 py-5 text-xs text-zinc-400 font-bold">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  ) : (
        <div className="space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase">CEO Management</h2>
            <Button onClick={() => setIsCreateCeoModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Create CEO Account
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ceos.map(c => (
              <Card key={c.id} className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", c.status === 'disabled' ? "bg-zinc-100" : "bg-emerald-50")}>
                      <UserIcon className={cn("w-6 h-6", c.status === 'disabled' ? "text-zinc-400" : "text-emerald-600")} />
                    </div>
                    <div>
                      <h4 className="font-black text-zinc-900">{c.name || 'Unnamed CEO'}</h4>
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{c.email}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-6 border-t border-zinc-50">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleToggleCeoStatus(c)}
                  >
                    {c.status === 'disabled' ? "Enable" : "Disable"}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleDeleteCeo(c.id)}
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {isCreateCeoModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900">Create CEO Account</h3>
                <button onClick={() => setIsCreateCeoModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const res = await fetch("/api/ceo/create-ceo", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: formData.get("email"),
                    password: formData.get("password"),
                    name: formData.get("name"),
                    phone: formData.get("phone"),
                    ceoId: user.id
                  }),
                });
                if (res.ok) {
                  setIsCreateCeoModalOpen(false);
                  fetchCeos();
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Name</label>
                  <Input name="name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                  <Input name="email" type="email" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                  <Input name="phone" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
                  <Input name="password" type="password" required />
                </div>
                <Button type="submit" className="w-full">Create CEO</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      )}

      {isCreateAdminModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900">Create Admin</h3>
                <button onClick={() => setIsCreateAdminModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const res = await fetch("/api/ceo/create-admin", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: formData.get("email"),
                    password: formData.get("password"),
                    name: formData.get("name"),
                    phone: formData.get("phone"),
                    ceoId: user.id
                  }),
                });
                if (res.ok) {
                  setIsCreateAdminModalOpen(false);
                  fetchAdmins();
                  fetchDashboardStats();
                } else {
                  const data = await res.json();
                  alert(data.error);
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
                  <Input name="name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                  <Input name="email" type="email" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                  <Input name="phone" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
                  <Input name="password" type="text" required />
                </div>
                <Button type="submit" className="w-full">Create Admin</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      )}

      {isEditAdminModalOpen && editingAdmin && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900">Edit Admin</h3>
                <button onClick={() => setIsEditAdminModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const res = await fetch("/api/ceo/update-admin", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    adminId: editingAdmin.id,
                    email: formData.get("email"),
                    name: formData.get("name"),
                    phone: formData.get("phone"),
                    status: editingAdmin.status,
                    ceoId: user.id
                  }),
                });
                if (res.ok) {
                  setIsEditAdminModalOpen(false);
                  fetchAdmins();
                } else {
                  const data = await res.json();
                  alert(data.error);
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
                  <Input name="name" defaultValue={editingAdmin.name} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                  <Input name="email" type="email" defaultValue={editingAdmin.email} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                  <Input name="phone" defaultValue={editingAdmin.phone} required />
                </div>
                <Button type="submit" className="w-full">Update Admin</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      )}

      {isCreateManagerModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900">Create Outlet & Manager</h3>
                <button onClick={() => setIsCreateManagerModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const res = await fetch("/api/ceo/create-manager", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: formData.get("email"),
                    password: formData.get("password"),
                    name: formData.get("name"),
                    phone: formData.get("phone"),
                    parentId: selectedAdmin?.id,
                    shopName: formData.get("shopName"),
                    shopLocation: formData.get("shopLocation")
                  }),
                });
                if (res.ok) {
                  setIsCreateManagerModalOpen(false);
                  fetchOutlets(selectedAdmin!.id);
                  fetchDashboardStats();
                } else {
                  const data = await res.json();
                  alert(data.error);
                }
              }} className="space-y-4">
                <div className="bg-zinc-50 p-4 rounded-xl space-y-4 mb-4">
                  <p className="text-xs font-bold text-zinc-400 uppercase">Outlet Info</p>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Outlet Name</label>
                    <Input name="shopName" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Location</label>
                    <Input name="shopLocation" required />
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-xs font-bold text-zinc-400 uppercase">Manager Info</p>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Manager Name</label>
                    <Input name="name" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                    <Input name="email" type="email" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                    <Input name="phone" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
                    <Input name="password" type="text" required />
                  </div>
                </div>
                <Button type="submit" className="w-full">Create Outlet</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = ({ user, onViewShop, selectedShopId, onBack }: { user: User, onViewShop: (shopId: number) => void, selectedShopId?: number, onBack: () => void }) => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState<any>(null);

  const fetchData = () => {
    setLoading(true);
    fetch(`/api/admin/dashboard/${user.id}`)
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  };

  const handleDeleteShop = async (shopId: number) => {
    if (!confirm("Are you sure you want to delete this outlet? All data will be permanently lost.")) return;
    const res = await fetch(`/api/admin/shops/${shopId}`, { method: 'DELETE' });
    if (res.ok) fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (selectedShopId) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ChevronRight className="w-4 h-4 rotate-180 mr-2" /> Back to Overview
          </Button>
          <h2 className="text-2xl font-black text-zinc-900">
            Outlet: {data?.shopStats.find(s => s.id === selectedShopId)?.name}
          </h2>
        </div>
        <ManagerDashboard user={{ ...user, shop_id: selectedShopId } as any} initialTab="dashboard" isReadOnly={true} />
      </div>
    );
  }

  if (loading || !data) return <div className="p-8 text-center text-zinc-500">Loading Dashboard...</div>;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase">Global Overview</h2>
          <p className="text-zinc-500 text-sm font-medium">Enterprise-wide performance and inventory metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <a 
            href={`/api/reports/export/${user.id}?type=lifetime`}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 hover:-translate-y-0.5"
          >
            <Download className="w-4 h-4" /> Lifetime Backup
          </a>
          <Button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Create New Outlet
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="p-8 bg-gradient-to-br from-[#E60000] to-[#B30000] text-white border-none shadow-2xl shadow-[#E60000]/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Settled Stock Value</p>
          <h2 className="text-4xl font-black tracking-tighter">৳ {data.totalStockValue.toLocaleString()}</h2>
          <div className="mt-6 flex items-center gap-2 text-white/80 text-[10px] font-black uppercase tracking-widest">
            <div className="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center">
              <Package className="w-3 h-3" />
            </div>
            Settled Inventory
          </div>
        </Card>
        
        <Card className="p-8 bg-white border-zinc-100 shadow-xl shadow-zinc-200/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-100 transition-colors duration-700" />
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Net Profit</p>
          <h2 className="text-4xl font-black tracking-tighter text-emerald-600">৳ {data.totalProfit.toLocaleString()}</h2>
          <div className="mt-6 flex items-center gap-2 text-emerald-600/70 text-[10px] font-black uppercase tracking-widest">
            <div className="w-6 h-6 bg-emerald-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-3 h-3" />
            </div>
            Lifetime Earnings
          </div>
        </Card>

        <Card className="p-8 bg-white border-zinc-100 shadow-xl shadow-zinc-200/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-100 transition-colors duration-700" />
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Payouts</p>
          <h2 className="text-4xl font-black tracking-tighter text-blue-600">৳ {(data as any).totalPayouts?.toLocaleString() || 0}</h2>
          <div className="mt-6 flex items-center gap-2 text-blue-600/70 text-[10px] font-black uppercase tracking-widest">
            <div className="w-6 h-6 bg-blue-50 rounded-lg flex items-center justify-center">
              <CreditCard className="w-3 h-3" />
            </div>
            Paid to Owner
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-black text-zinc-400 uppercase tracking-[0.2em]">Outlet Performance</h3>
        <div className="grid grid-cols-1 gap-6">
          {data.shopStats.map(shop => (
            <Card key={shop.id} className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 hover:border-[#E60000]/20 transition-all group relative overflow-hidden">
              <div className="flex items-center gap-6 cursor-pointer relative z-10" onClick={() => onViewShop(shop.id)}>
                <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center group-hover:bg-[#E60000]/5 transition-colors border border-zinc-100 group-hover:border-[#E60000]/10">
                  <Store className="text-zinc-400 w-8 h-8 group-hover:text-[#E60000] transition-colors" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-zinc-900 group-hover:text-[#E60000] transition-colors tracking-tight">{shop.name}</h4>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{shop.location}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-12 relative z-10">
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Stock Value</p>
                  <p className="text-lg font-black text-zinc-900">৳ {shop.stockValue.toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Total Sales</p>
                  <p className="text-lg font-black text-zinc-900">৳ {shop.totalSales.toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Payouts</p>
                  <p className="text-lg font-black text-blue-600">৳ {(shop as any).totalPayouts?.toLocaleString() || 0}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onViewShop(shop.id)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-50 text-zinc-400 hover:text-[#E60000] hover:bg-[#E60000]/5 transition-all"
                    title="View Full Status"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setEditingShop(shop)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-50 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 transition-all"
                    title="Edit Outlet"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteShop(shop.id)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-50 text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    title="Delete Outlet"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <a 
                    href={`/api/reports/export/${shop.id}?type=daily`}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-50 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
                    title="Daily Report"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {isCreateModalOpen && (
          <CreateOutletModal user={user} onClose={() => setIsCreateModalOpen(false)} onCreated={fetchData} />
        )}
        {editingShop && (
          <EditOutletModal 
            shop={editingShop} 
            adminId={user.id}
            onClose={() => setEditingShop(null)} 
            onUpdated={fetchData} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const StockReportView = ({ user, products, shop }: { user: User, products: Product[], shop: any }) => {
  const [formData, setFormData] = useState({
    robiSC: "",
    airtelSC: ""
  });
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const date = new Date().toLocaleDateString('en-GB');
    
    const getStock = (brand: string, name: string) => {
      const p = products.find(prod => prod.brand === brand && prod.name === name);
      return p ? p.stock : 0;
    };

    const report = `*Daily Closing  Stock Update :*

Date : ${date}
RSSP Name : ${shop?.rssp_name || "Not Set"}
Supervisor Name : ${shop?.supervisor_name || "Not Set"}

*Robi Stock:*
1.EL - ${getStock('Robi', 'EL Balance')}
2.Sim - ${getStock('Robi', 'Robi Sim')}
3.HLR - ${getStock('Robi', 'Robi HLR')}
4.SC - ${formData.robiSC}
5.CYN - ${getStock('Robi', 'Robi CYN')}
6.Postpaid - ${getStock('Robi', 'Robi Postpaid')}
7.MNP - ${getStock('Robi', 'Robi MNP')}
8.Esim- ${getStock('Robi', 'Robi E-Sim')}

*Airtel Stock:*
1.EL - ${getStock('Airtel', 'EL Balance')}
2.Sim - ${getStock('Airtel', 'Airtel Sim')}
3.HLR - ${getStock('Airtel', 'Airtel HLR')}
4.SC - ${formData.airtelSC}
5.CYN - ${getStock('Airtel', 'Airtel CYN')}
6.Postpaid - ${getStock('Airtel', 'Airtel Postpaid')}
7.MNP - ${getStock('Airtel', 'Airtel MNP')}
8.Esim- ${getStock('Airtel', 'Airtel E-Sim')}`;

    setGeneratedReport(report);
    setSaving(false);
  };

  const copyToClipboard = () => {
    if (generatedReport) {
      navigator.clipboard.writeText(generatedReport);
      alert("Report copied to clipboard!");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
      <Card className="p-8">
        <h3 className="text-xl font-bold text-zinc-900 mb-6">Generate Stock Report</h3>
        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">RSSP Name (Admin Set)</label>
              <Input value={shop?.rssp_name || ""} disabled className="bg-zinc-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Supervisor Name (Admin Set)</label>
              <Input value={shop?.supervisor_name || ""} disabled className="bg-zinc-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">SC value for Robi</label>
              <Input type="number" value={formData.robiSC} onChange={e => setFormData({ ...formData, robiSC: e.target.value })} required placeholder="Enter manual SC value" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">SC value for Airtel</label>
              <Input type="number" value={formData.airtelSC} onChange={e => setFormData({ ...formData, airtelSC: e.target.value })} required placeholder="Enter manual SC value" />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Generating..." : "Generate Report"}
          </Button>
        </form>

        {generatedReport && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-10 space-y-4">
            <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-200 font-mono text-sm whitespace-pre-wrap">
              {generatedReport}
            </div>
            <Button onClick={copyToClipboard} variant="secondary" className="w-full">
              Copy Text
            </Button>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
};

const EditOutletModal = ({ shop, adminId, onClose, onUpdated }: { shop: any, adminId: number, onClose: () => void, onUpdated: () => void }) => {
  const [formData, setFormData] = useState({ 
    name: shop.name, 
    location: shop.location, 
    managerName: shop.manager_name || "", 
    managerEmail: shop.manager_email || "",
    rsspName: shop.rssp_name || "",
    supervisorName: shop.supervisor_name || ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/shops/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formData, shopId: shop.id, adminId }),
    });
    if (res.ok) {
      onUpdated();
      onClose();
    } else {
      alert("Failed to update outlet");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        className="w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-zinc-900">Edit Outlet</h3>
            <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Outlet Name</label>
              <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Location</label>
              <Input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Manager Name</label>
                <Input value={formData.managerName} onChange={e => setFormData({ ...formData, managerName: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Manager Email</label>
                <Input type="email" value={formData.managerEmail} onChange={e => setFormData({ ...formData, managerEmail: e.target.value })} required />
              </div>
            </div>
            <div className="border-t pt-4 mt-4">
              <h4 className="text-sm font-bold text-zinc-900 mb-4 uppercase tracking-widest">Report Configuration</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Default RSSP Name</label>
                  <Input value={formData.rsspName} onChange={e => setFormData({ ...formData, rsspName: e.target.value })} placeholder="Enter RSSP Name for reports" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Default Supervisor Name</label>
                  <Input value={formData.supervisorName} onChange={e => setFormData({ ...formData, supervisorName: e.target.value })} placeholder="Enter Supervisor Name for reports" />
                </div>
              </div>
            </div>
            <Button type="submit" className="w-full mt-6" disabled={loading}>
              {loading ? "Updating..." : "Update Outlet & Config"}
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};

const CreateOutletModal = ({ user, onClose, onCreated }: { user: User, onClose: () => void, onCreated: () => void }) => {
  const [formData, setFormData] = useState({ name: "", location: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/create-outlet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, adminId: user.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedPassword(data.password);
        onCreated();
      } else {
        alert("Failed to create outlet");
      }
    } catch (err) {
      alert("Error creating outlet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-zinc-900">Create New Outlet</h3>
            <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          {generatedPassword ? (
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                <Check className="text-emerald-600 w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900">Outlet Created Successfully!</h4>
                <p className="text-zinc-500 text-sm mt-1">Please share these credentials with the manager.</p>
              </div>
              <div className="bg-zinc-50 p-4 rounded-xl space-y-2 text-left">
                <p className="text-xs font-bold text-zinc-400 uppercase">Login Email</p>
                <p className="text-sm font-bold text-zinc-900">{formData.email}</p>
                <p className="text-xs font-bold text-zinc-400 uppercase mt-4">Password</p>
                <p className="text-sm font-bold text-[#E60000] font-mono">{generatedPassword}</p>
              </div>
              <Button onClick={onClose} className="w-full">Done</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Outlet Name</label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Location</label>
                <Input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Manager Email</label>
                <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Manager Password (Optional)</label>
                <Input type="text" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Leave blank to auto-generate" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating..." : "Create Outlet"}
              </Button>
            </form>
          )}
        </Card>
      </motion.div>
    </div>
  );
};

const STOCK_THRESHOLDS: Record<string, Record<string, number>> = {
  'Robi': {
    'EL Balance': 3500,
    'Robi Sim': 20,
    'Robi HLR': 10,
    'Robi E-Sim': 1,
    'Robi Postpaid': 1,
    'Robi MNP': 1,
    'Robi CYN': 3
  },
  'Airtel': {
    'EL Balance': 1500,
    'Airtel Sim': 20,
    'Airtel HLR': 10,
    'Airtel E-Sim': 1,
    'Airtel Postpaid': 1,
    'Airtel MNP': 1,
    'Airtel CYN': 3
  }
};

const ManagerDashboard = ({ user, initialTab = "dashboard", isReadOnly = false }: { user: User, initialTab?: "dashboard" | "sales" | "inventory" | "reports" | "stock-report", isReadOnly?: boolean }) => {
  const [activeTab, setActiveTab] = useState<"dashboard" | "sales" | "inventory" | "reports" | "stock-report">(initialTab);
  const [summary, setSummary] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isDistributeModalOpen, setIsDistributeModalOpen] = useState(false);
  const [distributeData, setDistributeData] = useState<{ product_id: number | null, quantity: number, target: 'agent' | 'rfo' | 'main', source: 'main' | 'agent' | 'rfo' }>({
    product_id: null,
    quantity: 0,
    target: 'agent',
    source: 'main'
  });
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);

  const [newSale, setNewSale] = useState({
    product_id: "",
    quantity: "" as any,
    is_credit: false,
    customer_name: "",
    sale_source: "total" as "total" | "agent" | "rfo",
    retail_price: "",
    is_new_sim_recharge: false,
    recharge_amount: ""
  });

  const [shop, setShop] = useState<any>(null);
  const shopId = user.shop_id;

  const fetchData = async () => {
    if (!shopId) return;
    const [pRes, sRes, sumRes, shopRes] = await Promise.all([
      fetch(`/api/inventory/${shopId}`),
      fetch(`/api/sales/${shopId}`),
      fetch(`/api/reports/payout-summary/${shopId}`),
      fetch(`/api/shops/${shopId}`)
    ]);
    setProducts(await pRes.json());
    setSales(await sRes.json());
    setSummary(await sumRes.json());
    setShop(await shopRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [shopId]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleSaleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newSale,
        shop_id: user.shop_id,
        product_id: parseInt(newSale.product_id),
        recharge_amount: parseFloat(newSale.recharge_amount || "0")
      }),
    });
    if (res.ok) {
      setNewSale({ product_id: "", quantity: 1, is_credit: false, customer_name: "", sale_source: "total", retail_price: "", is_new_sim_recharge: false, recharge_amount: "" });
      fetchData();
    } else {
      const err = await res.json();
      alert(err.error);
    }
  };

  const handleDistribute = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/inventory/distribute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(distributeData),
    });
    if (res.ok) {
      setIsDistributeModalOpen(false);
      fetchData();
    } else {
      const err = await res.json();
      alert(err.error);
    }
  };
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingProduct?.id ? `/api/inventory/${editingProduct.id}` : "/api/inventory";
    const method = editingProduct?.id ? "PUT" : "POST";
    
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editingProduct,
        brand: editingProduct?.brand || 'Custom',
        shop_id: user.shop_id
      }),
    });

    if (res.ok) {
      setIsProductModalOpen(false);
      setEditingProduct(null);
      fetchData();
    } else {
      alert("Failed to save product");
    }
  };

  if (loading) return <div className="p-8 text-center text-zinc-500">Loading...</div>;

  return (
    <div className="space-y-10">
      <div className="flex gap-2 p-1.5 bg-zinc-100/80 backdrop-blur-md rounded-2xl w-fit border border-zinc-200/50 shadow-sm">
        {[
          { id: "dashboard", label: "Overview", icon: LayoutDashboard },
          { id: "sales", label: "Daily Sales", icon: ShoppingCart },
          { id: "inventory", label: "Inventory", icon: Package },
          { id: "reports", label: "Reports", icon: FileText },
          { id: "stock-report", label: "Send Stock Report", icon: FileText }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === tab.id 
                ? "bg-white text-[#E60000] shadow-md shadow-zinc-200/50" 
                : "text-zinc-400 hover:text-zinc-600 hover:bg-white/50"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "dashboard" && summary && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="p-8 bg-white border-zinc-100 shadow-xl shadow-zinc-200/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-zinc-50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-zinc-100 transition-colors" />
                <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Daily Sales</p>
                <h2 className="text-3xl font-black tracking-tighter text-zinc-900">৳ {summary.dailySales.toLocaleString()}</h2>
                <div className="mt-4 flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                  <div className="w-5 h-5 bg-zinc-50 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-3 h-3" />
                  </div>
                  Today's Revenue
                </div>
              </Card>
              
              <Card className="p-8 bg-white border-zinc-100 shadow-xl shadow-zinc-200/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-emerald-100 transition-colors" />
                <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Monthly Sales</p>
                <h2 className="text-3xl font-black tracking-tighter text-emerald-600">৳ {summary.monthlySales.toLocaleString()}</h2>
                <div className="mt-4 flex items-center gap-2 text-emerald-600/70 text-[10px] font-black uppercase tracking-widest">
                  <div className="w-5 h-5 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Calendar className="w-3 h-3" />
                  </div>
                  Current Month
                </div>
              </Card>

              <Card className="p-8 bg-white border-zinc-100 shadow-xl shadow-zinc-200/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-blue-100 transition-colors" />
                <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Monthly Payouts</p>
                <h2 className="text-3xl font-black tracking-tighter text-blue-600">৳ {summary.monthlyPayouts.toLocaleString()}</h2>
                <div className="mt-4 flex items-center gap-2 text-blue-600/70 text-[10px] font-black uppercase tracking-widest">
                  <div className="w-5 h-5 bg-blue-50 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-3 h-3" />
                  </div>
                  Paid to Owner
                </div>
              </Card>

              <Card className="p-8 bg-gradient-to-br from-[#E60000] to-[#B30000] text-white border-none shadow-2xl shadow-[#E60000]/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform" />
                <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Stock Value</p>
                <h2 className="text-3xl font-black tracking-tighter">৳ {summary.stockValue.toLocaleString()}</h2>
                <div className="mt-4 flex items-center gap-2 text-white/80 text-[10px] font-black uppercase tracking-widest">
                  <div className="w-5 h-5 bg-white/20 rounded-lg flex items-center justify-center">
                    <Package className="w-3 h-3" />
                  </div>
                  Retail Value
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-10">
                {['Robi', 'Airtel'].map(brand => (
                  <div key={brand} className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                      <h3 className="text-sm font-black text-zinc-900 uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className={cn("w-2 h-2 rounded-full", brand === 'Robi' ? "bg-[#E60000]" : "bg-zinc-900")} />
                        {brand} Stock Status
                      </h3>
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Real-time Inventory</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {products.filter(p => p.brand === brand).map(p => {
                        const threshold = STOCK_THRESHOLDS[brand]?.[p.name] || 0;
                        let status = "Good";
                        let statusColor = "text-emerald-600";
                        let bgColor = "bg-emerald-50";
                        let progressColor = "bg-emerald-500";
                        
                        if (p.stock === 0) {
                          status = "Bad";
                          statusColor = "text-red-600";
                          bgColor = "bg-red-50";
                          progressColor = "bg-red-500";
                        } else if (p.stock < threshold) {
                          status = "Poor";
                          statusColor = "text-amber-600";
                          bgColor = "bg-amber-50";
                          progressColor = "bg-amber-500";
                        }

                        return (
                          <Card key={p.id} className={cn("p-6 border-none shadow-lg transition-all hover:-translate-y-1", bgColor)}>
                            <div className="flex justify-between items-start mb-4">
                              <p className="text-sm font-black text-zinc-900 truncate pr-2">{p.name}</p>
                              <span className={cn("text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest", statusColor, status === "Good" ? "bg-emerald-100" : status === "Poor" ? "bg-amber-100" : "bg-red-100")}>
                                {status}
                              </span>
                            </div>
                            <div className="space-y-4">
                              <div className="flex justify-between items-end">
                                <div>
                                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Total Stock</p>
                                  <p className="text-2xl font-black text-zinc-900">{p.stock}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Agent</p>
                                  <p className="text-sm font-black text-zinc-600">{p.settled_agent_stock}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">RFO</p>
                                  <p className="text-sm font-black text-zinc-600">{p.settled_rfo_stock}</p>
                                </div>
                              </div>
                              <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${Math.min((p.stock / (threshold || 100)) * 100, 100)}%` }}
                                  className={cn("h-full rounded-full", progressColor)}
                                />
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              
              <Card className="p-8 bg-gradient-to-br from-zinc-900 to-black text-white border-none shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#E60000]/20 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-[#E60000]/30 transition-colors" />
                <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-2">Available Profit</h3>
                <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mb-6">Net Earnings Available</p>
                <h2 className="text-5xl font-black tracking-tighter text-[#E60000]">৳ {summary.availableProfit.toLocaleString()}</h2>
                
                <div className="mt-12 space-y-6 pt-8 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Revenue</span>
                    <span className="text-sm font-black">৳ {summary.totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Payouts</span>
                    <span className="text-sm font-black text-red-400">৳ {summary.totalPayouts.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}
        {activeTab === "sales" && (
          <motion.div 
            key="sales"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {!isReadOnly && (
              <div className="lg:col-span-1">
                <Card className="p-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-[#E60000]" />
                    New Sale Entry
                  </h3>
                  <form onSubmit={handleSaleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Product</label>
                      <Select 
                        value={newSale.is_new_sim_recharge ? (newSale.product_id === products.find(p => p.brand === 'Robi' && p.name === 'EL Balance')?.id.toString() ? 'robi-recharge' : 'airtel-recharge') : newSale.product_id}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'robi-recharge' || val === 'airtel-recharge') {
                            const brand = val === 'robi-recharge' ? 'Robi' : 'Airtel';
                            const elBalance = products.find(p => p.brand === brand && p.name === 'EL Balance');
                            setNewSale({
                              ...newSale,
                              product_id: elBalance?.id.toString() || "",
                              is_new_sim_recharge: true,
                              recharge_amount: "",
                              retail_price: "1"
                            });
                          } else {
                            const p = products.find(prod => prod.id === parseInt(val));
                            setNewSale({ 
                              ...newSale, 
                              product_id: val,
                              is_new_sim_recharge: false,
                              retail_price: p?.retail_price.toString() || ""
                            });
                          }
                        }}
                        required
                      >
                        <option value="">Select Product</option>
                        <optgroup label="Special Items">
                          <option value="robi-recharge">Robi New Sim Recharge</option>
                          <option value="airtel-recharge">Airtel New Sim Recharge</option>
                        </optgroup>
                        <optgroup label="Inventory Products">
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                          ))}
                        </optgroup>
                      </Select>
                    </div>

                    {newSale.retail_price && (
                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100">
                        <p className="text-[10px] text-zinc-400 uppercase font-bold">Retail Price</p>
                        <p className="text-lg font-black text-zinc-900">৳ {newSale.retail_price}</p>
                      </div>
                    )}

                    {!newSale.is_new_sim_recharge ? (
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Quantity</label>
                        <Input 
                          type="number" 
                          min="1"
                          value={newSale.quantity || ""}
                          onChange={(e) => setNewSale({ ...newSale, quantity: e.target.value ? parseInt(e.target.value) : "" as any })}
                          required
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Recharge Amount</label>
                        <Input 
                          type="number" 
                          min="1"
                          value={newSale.recharge_amount || ""}
                          onChange={(e) => setNewSale({ ...newSale, recharge_amount: e.target.value })}
                          placeholder="Enter amount to reduce from EL Balance"
                          required
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Sale Source</label>
                      <Select 
                        value={newSale.sale_source}
                        onChange={(e) => setNewSale({ ...newSale, sale_source: e.target.value as any })}
                      >
                        <option value="total">Main Stock</option>
                        <option value="agent">Agent Stock</option>
                        <option value="rfo">RFO Stock</option>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">Record Sale</Button>
                  </form>
                </Card>
              </div>
            )}

            <div className={cn("lg:col-span-2", isReadOnly && "lg:col-span-3")}>
              <Card>
                <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                  <h3 className="font-bold text-zinc-900">Recent Sales</h3>
                  <div className="text-sm text-zinc-500">Today's Transactions</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 text-zinc-400 text-xs uppercase font-bold">
                      <tr>
                        <th className="px-6 py-3">Product</th>
                        <th className="px-6 py-3">Qty</th>
                        <th className="px-6 py-3">Amount</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Profit</th>
                        {!isReadOnly && <th className="px-6 py-3">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {sales.map(sale => (
                        <tr key={sale.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-zinc-900">{sale.product_name}</td>
                          <td className="px-6 py-4 text-zinc-600">{sale.quantity}</td>
                          <td className="px-6 py-4 font-bold text-zinc-900">৳ {sale.total_amount}</td>
                          <td className="px-6 py-4">
                            <span className={cn("px-2 py-1 rounded-full text-[10px] font-bold uppercase", sale.is_credit ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600")}>
                              {sale.is_credit ? "Credit" : "Cash"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-emerald-600 font-medium">+৳ {sale.profit}</td>
                          {!isReadOnly && (
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => setEditingSale(sale)}
                                className="p-1.5 hover:bg-white rounded-lg text-zinc-600 shadow-sm border border-zinc-200"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {activeTab === "inventory" && (
          <motion.div 
            key="inventory"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-zinc-900">Inventory Management</h3>
              {!isReadOnly && (
                <Button 
                  onClick={() => {
                    setEditingProduct({ name: "", brand: "Robi", wholesale_price: "" as any, retail_price: "" as any, stock: "" as any, payout_rate: "" as any, settled_stock: "" as any });
                    setIsProductModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add New Product
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {['Robi', 'Airtel', 'Custom'].map(brand => {
                  const brandProducts = products.filter(p => p.brand === brand);
                  if (brandProducts.length === 0 && brand !== 'Custom') return null;
                  
                  return (
                    <Card key={brand} className="p-6">
                      <h3 className="font-bold text-zinc-900 mb-6 flex items-center justify-between">
                        <span>{brand} Stock Management</span>
                        <span className="text-xs font-normal text-zinc-500 uppercase tracking-widest">Brand: {brand}</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {brandProducts.map(p => {
                          const threshold = STOCK_THRESHOLDS[brand]?.[p.name] || 0;
                          let status = "Good";
                          let statusColor = "text-emerald-600";
                          let bgColor = "bg-emerald-50";
                          
                          if (p.stock === 0) {
                            status = "Bad";
                            statusColor = "text-red-600";
                            bgColor = "bg-red-50";
                          } else if (p.stock < threshold) {
                            status = "Poor";
                            statusColor = "text-amber-600";
                            bgColor = "bg-amber-50";
                          }

                          return (
                            <div key={p.id} className={cn("p-5 rounded-2xl border transition-all hover:shadow-md group", bgColor, status === "Good" ? "border-emerald-100" : status === "Poor" ? "border-amber-100" : "border-red-100")}>
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <p className="text-sm font-bold text-zinc-900 truncate">{p.name}</p>
                                  <p className="text-[10px] text-zinc-500 font-medium">৳ {p.wholesale_price} / ৳ {p.retail_price}</p>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                  <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full uppercase", statusColor, status === "Good" ? "bg-emerald-100" : status === "Poor" ? "bg-amber-100" : "bg-red-100")}>
                                    {status}
                                  </span>
                                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {!isReadOnly && (
                                      <button 
                                        onClick={() => {
                                          setEditingProduct(p);
                                          setIsProductModalOpen(true);
                                        }}
                                        className="p-1.5 hover:bg-white rounded-lg text-zinc-600 shadow-sm border border-zinc-200"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-white/50 p-2 rounded-lg border border-zinc-100">
                                  <p className="text-[9px] text-zinc-400 uppercase font-bold">Physical Stock</p>
                                  <p className="text-sm font-black text-zinc-900">{p.stock}</p>
                                </div>
                                <div className="bg-[#E60000]/5 p-2 rounded-lg border border-[#E60000]/10">
                                  <p className="text-[9px] text-[#E60000] uppercase font-bold">Settled Stock</p>
                                  <p className="text-sm font-black text-[#E60000]">{p.settled_stock}</p>
                                </div>
                                <div className="bg-white/50 p-2 rounded-lg">
                                  <p className="text-[9px] text-zinc-400 uppercase font-bold">Agent (Phys)</p>
                                  <p className="text-sm font-bold text-zinc-700">{p.agent_stock || 0}</p>
                                </div>
                                <div className="bg-white/50 p-2 rounded-lg">
                                  <p className="text-[9px] text-zinc-400 uppercase font-bold">RFO (Phys)</p>
                                  <p className="text-sm font-bold text-zinc-700">{p.rfo_stock || 0}</p>
                                </div>
                              </div>

                              {!isReadOnly && (
                                <Button 
                                  variant="outline" 
                                  className="w-full h-8 text-[10px] bg-white/80 border-zinc-200 text-zinc-600 hover:bg-white"
                                  onClick={() => {
                                    setDistributeData({ product_id: p.id, quantity: 0, target: 'agent' });
                                    setIsDistributeModalOpen(true);
                                  }}
                                >
                                  Distribute Stock
                                </Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </Card>
                  );
                })}
              </div>

              <div className="space-y-6">
                <Card className="p-6 bg-zinc-900 text-white">
                  <h4 className="font-bold mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    Low Stock Alerts
                  </h4>
                  <div className="space-y-3">
                    {products.filter(p => p.stock < (STOCK_THRESHOLDS[p.brand]?.[p.name] || 0)).map(p => (
                      <div key={p.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="text-xs font-bold">{p.name}</p>
                          <p className="text-[10px] opacity-50">{p.brand}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-red-400">{p.stock}</p>
                          <p className="text-[8px] opacity-50">Min: {STOCK_THRESHOLDS[p.brand]?.[p.name]}</p>
                        </div>
                      </div>
                    ))}
                    {products.filter(p => p.stock < (STOCK_THRESHOLDS[p.brand]?.[p.name] || 0)).length === 0 && (
                      <p className="text-xs text-white/40 text-center py-4 italic">All stock levels are healthy</p>
                    )}
                  </div>
                </Card>

                <Card className="p-6">
                  <h4 className="font-bold text-zinc-900 mb-4">Stock Value Breakdown</h4>
                  <div className="space-y-4">
                    {['Robi', 'Airtel', 'Custom'].map(brand => {
                      const brandProducts = products.filter(p => p.brand === brand);
                      const value = brandProducts.reduce((acc, p) => acc + (p.settled_stock * p.retail_price), 0);
                      if (value === 0) return null;
                      return (
                        <div key={brand} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={cn("w-2 h-2 rounded-full", brand === 'Robi' ? "bg-red-500" : brand === 'Airtel' ? "bg-blue-500" : "bg-zinc-400")} />
                            <span className="text-sm font-medium text-zinc-600">{brand}</span>
                          </div>
                          <span className="text-sm font-bold text-zinc-900">৳ {value.toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        )}

            {/* Product Modal */}
            <AnimatePresence>
              {isProductModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsProductModalOpen(false)}
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md"
                  >
                    <Card className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-zinc-900">
                          {editingProduct?.id ? "Edit Product" : "Add New Product"}
                        </h3>
                        <button onClick={() => setIsProductModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <form onSubmit={handleProductSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Brand</label>
                          <Select 
                            value={editingProduct?.brand || ""}
                            onChange={(e) => {
                              const brand = e.target.value;
                              setEditingProduct({ ...editingProduct, brand, name: brand === 'Custom' ? "" : editingProduct?.name });
                            }}
                            required
                          >
                            <option value="">Select Brand</option>
                            <option value="Robi">Robi</option>
                            <option value="Airtel">Airtel</option>
                            <option value="Custom">Custom</option>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Product Name</label>
                          {editingProduct?.brand === 'Robi' || editingProduct?.brand === 'Airtel' ? (
                            <Select
                              value={editingProduct?.name || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                              required
                            >
                              <option value="">Select Product</option>
                              {(editingProduct.brand === 'Robi' ? [
                                'EL Balance', 'Robi Sim', 'Robi HLR', 'Robi E-Sim', 'Robi Postpaid', 'Robi MNP', 'Robi CYN'
                              ] : [
                                'EL Balance', 'Airtel Sim', 'Airtel HLR', 'Airtel E-Sim', 'Airtel Postpaid', 'Airtel MNP', 'Airtel CYN'
                              ]).map(name => (
                                <option key={name} value={name}>{name}</option>
                              ))}
                            </Select>
                          ) : (
                            <Input 
                              value={editingProduct?.name || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                              placeholder="Enter custom product name"
                              required
                            />
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Wholesale Price</label>
                            <Input 
                              type="number"
                              value={editingProduct?.wholesale_price || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, wholesale_price: e.target.value ? parseFloat(e.target.value) : "" as any })}
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Retail Price</label>
                            <Input 
                              type="number"
                              value={editingProduct?.retail_price || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, retail_price: e.target.value ? parseFloat(e.target.value) : "" as any })}
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Payout Rate (for Auto Payout)</label>
                          <Input 
                            type="number"
                            value={editingProduct?.payout_rate || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, payout_rate: e.target.value ? parseFloat(e.target.value) : "" as any })}
                            placeholder="Default is Wholesale Price"
                          />
                        </div>
                        <div className={cn("grid gap-4", (user.role === 'admin' || user.role === 'manager') ? "grid-cols-2" : "grid-cols-1")}>
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">{(user.role === 'admin' || user.role === 'manager') ? "Physical Stock" : "Initial Stock"}</label>
                            <Input 
                              type="number"
                              value={editingProduct?.stock || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value ? parseInt(e.target.value) : "" as any })}
                              required
                            />
                          </div>
                          {(user.role === 'admin' || user.role === 'manager') && (
                            <div>
                              <label className="block text-sm font-medium text-zinc-700 mb-1">Settled Stock</label>
                              <Input 
                                type="number"
                                value={editingProduct?.settled_stock || ""}
                                onChange={(e) => setEditingProduct({ ...editingProduct, settled_stock: e.target.value ? parseInt(e.target.value) : "" as any })}
                                required
                              />
                            </div>
                          )}
                        </div>
                        <div className="pt-4 flex gap-3">
                          <Button variant="ghost" type="button" className="flex-1" onClick={() => setIsProductModalOpen(false)}>Cancel</Button>
                          <Button type="submit" className="flex-1">
                            {editingProduct?.id ? "Update Product" : "Add Product"}
                          </Button>
                        </div>
                      </form>
                    </Card>
                  </motion.div>
                </div>
              )}
              {/* Distribute Modal */}
              {isDistributeModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                  >
                    <Card className="p-6">
                      <h3 className="text-xl font-bold text-zinc-900 mb-6">Distribute Stock</h3>
                      <form onSubmit={handleDistribute} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Source</label>
                            <Select 
                              value={distributeData.source}
                              onChange={(e) => setDistributeData({ ...distributeData, source: e.target.value as any })}
                            >
                              <option value="main">Main Stock</option>
                              <option value="agent">Agent Stock</option>
                              <option value="rfo">RFO Stock</option>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Target</label>
                            <Select 
                              value={distributeData.target}
                              onChange={(e) => setDistributeData({ ...distributeData, target: e.target.value as any })}
                            >
                              <option value="agent">Agent Stock</option>
                              <option value="rfo">RFO Stock</option>
                              <option value="main">Main Stock</option>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Quantity</label>
                          <Input 
                            type="number"
                            value={distributeData.quantity}
                            onChange={(e) => setDistributeData({ ...distributeData, quantity: parseInt(e.target.value) })}
                            required
                          />
                        </div>
                        <div className="pt-4 flex gap-3">
                          <Button variant="ghost" type="button" className="flex-1" onClick={() => setIsDistributeModalOpen(false)}>Cancel</Button>
                          <Button type="submit" className="flex-1">Distribute</Button>
                        </div>
                      </form>
                    </Card>
                  </motion.div>
                </div>
              )}
              {editingSale && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
                    <Card className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-zinc-900">Edit Sale</h3>
                        <button onClick={() => setEditingSale(null)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const res = await fetch(`/api/sales/${editingSale.id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(editingSale),
                        });
                        if (res.ok) {
                          setEditingSale(null);
                          fetchData();
                        } else {
                          const err = await res.json();
                          alert(err.error);
                        }
                      }} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Product</label>
                          <Input value={editingSale.product_name} disabled />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Quantity</label>
                          <Input 
                            type="number" 
                            value={editingSale.quantity} 
                            onChange={e => setEditingSale({ ...editingSale, quantity: parseInt(e.target.value) })} 
                            required 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 mb-1">Customer Name</label>
                          <Input 
                            value={editingSale.customer_name || ""} 
                            onChange={e => setEditingSale({ ...editingSale, customer_name: e.target.value })} 
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            id="edit_is_credit"
                            checked={editingSale.is_credit}
                            onChange={e => setEditingSale({ ...editingSale, is_credit: e.target.checked })}
                          />
                          <label htmlFor="edit_is_credit" className="text-sm font-medium text-zinc-700">Credit Sale</label>
                        </div>
                        <Button type="submit" className="w-full">Update Sale</Button>
                      </form>
                    </Card>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

        {activeTab === "reports" && (
          <motion.div 
            key="reports"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <Card className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4">
                <Download className="text-emerald-600 w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-zinc-900 mb-2">Daily Sales Report</h4>
              <p className="text-zinc-500 text-sm mb-6">Download the Excel report for all transactions recorded today.</p>
              <a 
                href={`/api/reports/export/${user.shop_id}?type=daily`}
                className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download Excel
              </a>
            </Card>

            <Card className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#E60000]/5 rounded-2xl flex items-center justify-center mb-4">
                <FileText className="text-[#E60000] w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-zinc-900 mb-2">Lifetime Ledger</h4>
              <p className="text-zinc-500 text-sm mb-6">Complete history of all sales and payments since the shop started.</p>
              <a 
                href={`/api/reports/export/${user.shop_id}?type=lifetime`}
                className="w-full py-3 bg-[#E60000] text-white rounded-xl font-bold hover:bg-[#B30000] transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download Ledger
              </a>
            </Card>
          </motion.div>
        )}

        {activeTab === "stock-report" && (
          <StockReportView user={user} products={products} shop={shop} />
        )}
      </AnimatePresence>
    </div>
  );
};

const ReceiptModal = ({ payment, onClose }: { payment: any, onClose: () => void }) => {
  if (!payment) return null;
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="text-emerald-600 w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-zinc-900">Payout Receipt</h2>
          <p className="text-zinc-500 text-sm">Transaction ID: #{payment.id}</p>
          <p className="text-zinc-500 text-xs">{new Date(payment.date).toLocaleString()}</p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="border-t border-b border-zinc-100 py-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase mb-4">Settled Items</h3>
            <div className="space-y-3">
              {payment.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-zinc-900">{item.product_name}</p>
                    <p className="text-[10px] text-zinc-500 uppercase">{item.product_brand} | Source: {item.source} | Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-zinc-900">৳ {item.amount.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-between items-center pt-2">
            <span className="text-zinc-500 font-medium">Total Paid Amount</span>
            <span className="text-2xl font-black text-[#E60000]">৳ {payment.amount.toLocaleString()}</span>
          </div>
          
          {payment.notes && (
            <div className="bg-zinc-50 p-3 rounded-xl">
              <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Notes</p>
              <p className="text-xs text-zinc-600 italic">"{payment.notes}"</p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button onClick={() => window.print()} variant="outline" className="flex-1">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button 
            onClick={() => {
              const content = `PAYOUT RECEIPT #${payment.id}\nDate: ${new Date(payment.date).toLocaleString()}\n\nItems:\n` + 
                payment.items.map((item: any) => `- ${item.product_name} (${item.product_brand}) [${item.source}]: Qty ${item.quantity} - ৳${item.amount}`).join('\n') +
                `\n\nTotal Paid: ৳${payment.amount}\nNotes: ${payment.notes || 'N/A'}`;
              const blob = new Blob([content], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `receipt-${payment.id}.txt`;
              a.click();
            }}
            variant="outline" 
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" /> Download
          </Button>
          <Button onClick={onClose} className="flex-1">Close</Button>
        </div>
      </motion.div>
    </div>
  );
};

const PayoutsView = ({ user, shopId }: { user: User, shopId?: number }) => {
  const [summary, setSummary] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [inventory, setInventory] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [selectedSaleKey, setSelectedSaleKey] = useState("");
  const [selectedSource, setSelectedSource] = useState<"total" | "agent" | "rfo">("total");
  const [quantity, setQuantity] = useState("");
  const [cart, setCart] = useState<{product_id: number, name: string, brand: string, quantity: number, amount: number, source: string}[]>([]);
  const [receipt, setReceipt] = useState<any>(null);
  const [showAutoPayoutModal, setShowAutoPayoutModal] = useState(false);

  const targetShopId = shopId || user.shop_id;

  const fetchData = async () => {
    const [sRes, pRes, iRes] = await Promise.all([
      fetch(`/api/reports/payout-summary/${targetShopId}`),
      fetch(`/api/payments/${targetShopId}`),
      fetch(`/api/inventory/${targetShopId}`)
    ]);
    setSummary(await sRes.json());
    setPayments(await pRes.json());
    setInventory(await iRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [targetShopId]);

  const addToCart = () => {
    if (!selectedSaleKey || !quantity) return;
    const sale = summary.salesSummary.find((s: any) => `${s.product_id}-${s.sale_source}` === selectedSaleKey);
    if (!sale) return;

    const remaining = (sale.total_sold_quantity || 0) - (sale.total_paid_quantity || 0);
    
    if (parseInt(quantity) > remaining) {
      alert(`Cannot payout more than sold. Remaining: ${remaining}`);
      return;
    }

    const amount = (sale.sale_total_amount / sale.total_sold_quantity) * parseInt(quantity);

    setCart([...cart, {
      product_id: sale.product_id,
      name: sale.product_name,
      brand: sale.product_brand,
      quantity: parseInt(quantity),
      amount,
      source: sale.sale_source
    }]);
    setSelectedSaleKey("");
    setQuantity("");
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.amount, 0);

  const handlePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shop_id: targetShopId,
        items: cart,
        amount: totalAmount,
        notes
      }),
    });
    if (res.ok) {
      const paymentData = await res.json();
      setReceipt(paymentData);
      setNotes("");
      setCart([]);
      fetchData();
    }
  };

  const handleAutoPayout = async () => {
    if (!summary.autoPayoutBreakdown || summary.autoPayoutBreakdown.length === 0) {
      alert("No sales detected for auto payout.");
      return;
    }

    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shop_id: targetShopId,
        items: summary.autoPayoutBreakdown.map((item: any) => ({
          product_id: item.product_id,
          name: item.name,
          brand: item.brand,
          quantity: item.quantity_sold,
          amount: item.total_amount,
          source: 'total'
        })),
        amount: summary.totalAutoPayout,
        notes: "Auto Generated Payout from Sales"
      }),
    });

    if (res.ok) {
      const paymentData = await res.json();
      setReceipt(paymentData);
      setShowAutoPayoutModal(false);
      fetchData();
    }
  };

  if (loading || !summary) return <div className="p-8 text-center text-zinc-500">Loading Payouts...</div>;

  return (
    <div className="space-y-8">
      {receipt && <ReceiptModal payment={receipt} onClose={() => setReceipt(null)} />}
      
      {showAutoPayoutModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-zinc-900">Auto Sales Payout Breakdown</h3>
                  <p className="text-sm text-zinc-500">Calculated as: (Opening Stock - Current Stock) × Payout Rate</p>
                </div>
                <button onClick={() => setShowAutoPayoutModal(false)} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-x-auto mb-6">
                <table className="w-full text-left">
                  <thead className="bg-zinc-50 text-zinc-400 text-[10px] uppercase font-black tracking-widest">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Opening</th>
                      <th className="px-4 py-3 text-center">Current</th>
                      <th className="px-4 py-3 text-center">Sold</th>
                      <th className="px-4 py-3 text-right">Rate</th>
                      <th className="px-4 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {summary.autoPayoutBreakdown.map((item: any, idx: number) => (
                      <tr key={idx} className="text-sm">
                        <td className="px-4 py-3">
                          <p className="font-bold text-zinc-900">{item.name}</p>
                          <p className="text-[10px] text-zinc-400 uppercase">{item.brand}</p>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{item.opening_stock}</td>
                        <td className="px-4 py-3 text-center font-medium">{item.current_stock}</td>
                        <td className="px-4 py-3 text-center font-black text-blue-600">{item.quantity_sold}</td>
                        <td className="px-4 py-3 text-right font-medium">৳ {item.rate}</td>
                        <td className="px-4 py-3 text-right font-black">৳ {item.total_amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-zinc-50 font-black">
                    <tr>
                      <td colSpan={5} className="px-4 py-4 text-right uppercase tracking-widest text-[10px]">Total Payout Amount</td>
                      <td className="px-4 py-4 text-right text-lg text-blue-600">৳ {summary.totalAutoPayout.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowAutoPayoutModal(false)} className="flex-1">Cancel</Button>
                <Button onClick={handleAutoPayout} className="flex-1 bg-blue-600 hover:bg-blue-700">Confirm & Save Payout</Button>
              </div>
            </Card>
          </motion.div>
        </div>
      )}
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-zinc-900">Payout Management</h2>
          <p className="text-zinc-500">Settle accounts with the owner</p>
        </div>
        {user.role === 'manager' && (
          <Button onClick={() => setShowAutoPayoutModal(true)} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Generate Payout From Sales
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Total Revenue</p>
          <h2 className="text-2xl font-bold mt-1 text-zinc-900">৳ {summary.totalRevenue.toLocaleString()}</h2>
        </Card>
        <Card className="p-6">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Total Payouts</p>
          <h2 className="text-2xl font-bold mt-1 text-blue-600">৳ {summary.totalPayouts.toLocaleString()}</h2>
        </Card>
        <Card className="p-6">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Total Unpaid Amount</p>
          <h2 className="text-2xl font-bold mt-1 text-[#E60000]">৳ {summary.totalUnpaidAmount.toLocaleString()}</h2>
        </Card>
        <Card className="p-6 bg-emerald-600 text-white">
          <p className="text-white/70 text-[10px] font-bold uppercase tracking-wider">Available Profit</p>
          <h2 className="text-2xl font-bold mt-1">৳ {summary.availableProfit.toLocaleString()}</h2>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          {user.role === 'manager' && (
            <Card className="p-6">
              <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#E60000]" />
                Record Multi-Item Payout
              </h3>
              <div className="space-y-4 mb-6 pb-6 border-b border-zinc-100">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Source</label>
                  <Select 
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value as any)}
                  >
                    <option value="total">Main Stock</option>
                    <option value="agent">Agent Stock</option>
                    <option value="rfo">RFO Stock</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Select Sale Item</label>
                  <Select 
                    value={selectedSaleKey}
                    onChange={(e) => setSelectedSaleKey(e.target.value)}
                  >
                    <option value="">Select Item</option>
                    {['Robi', 'Airtel', 'Custom'].map(brand => {
                      const brandSales = summary.salesSummary.filter((s: any) => s.product_brand === brand && s.sale_source === selectedSource);
                      if (brandSales.length === 0) return null;
                      return (
                        <optgroup key={brand} label={`${brand} Products`}>
                          {brandSales.map((s: any, idx: number) => {
                            const remaining = (s.total_sold_quantity || 0) - (s.total_paid_quantity || 0);
                            const key = `${s.product_id}-${s.sale_source}`;
                            return (
                              <option key={key} value={key} disabled={remaining <= 0}>
                                {s.product_name} - Unpaid: {remaining}
                              </option>
                            );
                          })}
                        </optgroup>
                      );
                    })}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Quantity</label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <Button onClick={addToCart} variant="outline" className="w-full">
                  Add to Payout List
                </Button>
              </div>

              {cart.length > 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-zinc-50 rounded-lg text-sm">
                        <div>
                          <p className="font-bold text-zinc-900">{item.name}</p>
                          <p className="text-xs text-zinc-500">
                            {item.brand} | {item.source} x {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="font-bold">৳ {item.amount}</p>
                          <button onClick={() => removeFromCart(idx)} className="text-red-500 hover:text-red-700">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-zinc-100">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-zinc-900">Grand Total</span>
                      <span className="text-xl font-black text-[#E60000]">৳ {totalAmount.toLocaleString()}</span>
                    </div>
                    <form onSubmit={handlePayout} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Notes</label>
                        <Input 
                          placeholder="e.g., Weekly settlement" 
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>
                      <Button type="submit" className="w-full">Confirm Payout</Button>
                    </form>
                  </div>
                </div>
              )}
            </Card>
          )}

          <Card className="p-6">
            <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#E60000]" />
              Source Summary
            </h3>
            <div className="space-y-4">
              {summary.sourceSummary.map((s: any, idx: number) => (
                <div key={idx} className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">{s.source}</span>
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", s.dueQty > 0 ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600")}>
                      {s.dueQty > 0 ? "Pending" : "Settled"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold">Sold Qty</p>
                      <p className="font-bold text-zinc-900">{s.soldQty}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold">Paid Qty</p>
                      <p className="font-bold text-emerald-600">{s.paidQty}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold">Due Qty</p>
                      <p className="font-bold text-red-600">{s.dueQty}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold">Due Amount</p>
                      <p className="font-bold text-red-600">৳ {s.dueAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <Card>
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="font-bold text-zinc-900">Unpaid Inventory Stock Report</h3>
              <div className="text-xs font-bold text-zinc-400 uppercase">Items Sold but Not Paid</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 text-zinc-400 text-xs uppercase font-bold">
                  <tr>
                    <th className="px-6 py-3">Brand</th>
                    <th className="px-6 py-3">Product Name</th>
                    <th className="px-6 py-3">Unpaid Total</th>
                    <th className="px-6 py-3">Unpaid Main</th>
                    <th className="px-6 py-3">Unpaid Agent</th>
                    <th className="px-6 py-3">Unpaid RFO</th>
                    <th className="px-6 py-3 text-right">Due Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {Object.values(summary.salesSummary.reduce((acc: any, item: any) => {
                    if (!acc[item.product_id]) {
                      acc[item.product_id] = {
                        id: item.product_id,
                        name: item.product_name,
                        brand: item.product_brand,
                        retail_price: item.retail_price,
                        total_unpaid: 0,
                        main_unpaid: 0,
                        agent_unpaid: 0,
                        rfo_unpaid: 0
                      };
                    }
                    const unpaid = item.total_sold_quantity - (item.total_paid_quantity || 0);
                    acc[item.product_id].total_unpaid += unpaid;
                    if (item.sale_source === 'total') acc[item.product_id].main_unpaid += unpaid;
                    if (item.sale_source === 'agent') acc[item.product_id].agent_unpaid += unpaid;
                    if (item.sale_source === 'rfo') acc[item.product_id].rfo_unpaid += unpaid;
                    return acc;
                  }, {})).map((item: any) => (
                    <tr key={item.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className={cn("px-2 py-1 rounded-full text-[10px] font-bold uppercase", 
                          item.brand === 'Robi' ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600")}>
                          {item.brand}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-zinc-900">{item.name}</td>
                      <td className="px-6 py-4">
                        <span className={cn("font-bold", item.total_unpaid > 0 ? "text-red-600" : "text-zinc-400")}>
                          {item.total_unpaid}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-zinc-600">{item.main_unpaid}</td>
                      <td className="px-6 py-4 text-zinc-600">{item.agent_unpaid}</td>
                      <td className="px-6 py-4 text-zinc-600">{item.rfo_unpaid}</td>
                      <td className="px-6 py-4 text-right font-bold text-zinc-900">
                        ৳ {(item.total_unpaid * item.retail_price).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <div className="p-6 border-b border-zinc-100">
              <h3 className="font-bold text-zinc-900">Payout History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 text-zinc-400 text-xs uppercase font-bold">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Notes</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {payments.map((payment: any) => (
                    <tr key={payment.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4 text-zinc-600 text-sm">
                        {new Date(payment.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-zinc-900">৳ {payment.amount.toLocaleString()}</div>
                        {payment.items && payment.items.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {payment.items.map((item: any, i: number) => (
                              <div key={i} className="text-[10px] text-zinc-500 uppercase font-bold">
                                {item.product_brand} - {item.product_name} (Qty: {item.quantity} | {item.source})
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-zinc-500 text-sm">{payment.notes || '-'}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setReceipt(payment)}>
                          <Printer className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const ReceiptsView = ({ user, shopId }: { user: User, shopId?: number }) => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const targetShopId = shopId || user.shop_id;

  const fetchData = async () => {
    const res = await fetch(`/api/payments/${targetShopId}`);
    setPayments(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [targetShopId]);

  if (loading) return <div className="p-8 text-center text-zinc-500">Loading Receipts...</div>;

  return (
    <div className="space-y-6">
      {selectedPayment && <ReceiptModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />}
      
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-zinc-900">Payout Receipts</h2>
        <p className="text-zinc-500 text-sm">Total Receipts: {payments.length}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {payments.map((payment) => (
          <Card key={payment.id} className="p-6 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedPayment(payment)}>
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                <FileText className="text-emerald-600 w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold px-2 py-1 bg-zinc-100 rounded-full text-zinc-500 uppercase">
                #{payment.id}
              </span>
            </div>
            <h3 className="text-xl font-black text-zinc-900 mb-1">৳ {payment.amount.toLocaleString()}</h3>
            <p className="text-zinc-500 text-xs mb-4">{new Date(payment.date).toLocaleString()}</p>
            <div className="space-y-2">
              {payment.items.slice(0, 2).map((item: any, idx: number) => (
                <p key={idx} className="text-[10px] text-zinc-400 uppercase font-bold truncate">
                  {item.product_name} ({item.quantity})
                </p>
              ))}
              {payment.items.length > 2 && (
                <p className="text-[10px] text-zinc-400 font-bold italic">+{payment.items.length - 2} more items</p>
              )}
            </div>
            <Button variant="outline" className="w-full mt-6 h-10 text-xs">View & Download</Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

const SellingUpdateView = ({ user, shopId }: { user: User, shopId?: number }) => {
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const targetShopId = shopId || user.shop_id;

  useEffect(() => {
    if (targetShopId) {
      fetch(`/api/reports/selling-update/${targetShopId}`)
        .then(res => res.json())
        .then(setStats)
        .finally(() => setLoading(false));
    }
  }, [targetShopId]);

  if (loading) return <div className="p-8 text-center text-zinc-500">Loading Stats...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-zinc-900">Selling Update</h2>
        <div className="text-sm text-zinc-500 font-medium">Lifetime Product Performance</div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {['Robi', 'Airtel', 'Custom'].map(brand => {
          const brandStats = stats.filter(s => s.brand === brand);
          if (brandStats.length === 0) return null;

          return (
            <Card key={brand} className="overflow-hidden">
              <div className="p-6 border-b border-zinc-100 bg-zinc-50/50">
                <h3 className="font-bold text-zinc-900 flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", brand === 'Robi' ? "bg-red-500" : brand === 'Airtel' ? "bg-blue-500" : "bg-zinc-400")} />
                  {brand} Products
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-zinc-50/30 text-zinc-400 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="px-6 py-4">Product Name</th>
                      <th className="px-6 py-4">Prices (W/R)</th>
                      <th className="px-6 py-4">Main Sold</th>
                      <th className="px-6 py-4">Agent Sold</th>
                      <th className="px-6 py-4">RFO Sold</th>
                      <th className="px-6 py-4">Total Qty</th>
                      <th className="px-6 py-4">Total Sell</th>
                      <th className="px-6 py-4">Paid Amount</th>
                      <th className="px-6 py-4">Outstanding</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {brandStats.map(stat => (
                      <tr key={stat.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-zinc-900">{stat.name}</td>
                        <td className="px-6 py-4 text-xs text-zinc-500">৳ {stat.wholesale_price} / ৳ {stat.retail_price}</td>
                        <td className="px-6 py-4 text-zinc-600">{stat.main_sold_qty}</td>
                        <td className="px-6 py-4 text-zinc-600">{stat.agent_sold_qty}</td>
                        <td className="px-6 py-4 text-zinc-600">{stat.rfo_sold_qty}</td>
                        <td className="px-6 py-4 font-medium text-zinc-700">{stat.total_sold_qty}</td>
                        <td className="px-6 py-4 font-bold text-zinc-900">৳ {stat.total_sold_amount.toLocaleString()}</td>
                        <td className="px-6 py-4 font-bold text-emerald-600">৳ {stat.total_paid_amount.toLocaleString()}</td>
                        <td className="px-6 py-4 font-bold text-red-600">৳ {(stat.total_sold_amount - stat.total_paid_amount).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const ProfileModal = ({ user, onClose, onUpdate }: { user: User, onClose: () => void, onUpdate: (user: Partial<User>) => void }) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [shopName, setShopName] = useState(user.shop_name || "");
  const [photoUrl, setPhotoUrl] = useState(user.profile_photo || "");
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async () => {
    if (!password) return;
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    setPasswordError("");
    setLoading(true);
    const res = await fetch("/api/users/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, newPassword: password }),
    });
    if (res.ok) {
      alert("Password updated successfully");
      setPassword("");
      setConfirmPassword("");
    }
    setLoading(false);
  };

  const handleShopNameChange = async () => {
    if (user.role === 'manager') return alert("Managers cannot change outlet names");
    if (!shopName || !user.shop_id) return;
    setLoading(true);
    const res = await fetch("/api/shops/update-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopId: user.shop_id, newName: shopName }),
    });
    if (res.ok) {
      onUpdate({ shop_name: shopName });
      alert("Outlet name updated");
    }
    setLoading(false);
  };

  const handlePhotoUpdate = async () => {
    setLoading(true);
    const res = await fetch("/api/users/update-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, profilePhoto: photoUrl }),
    });
    if (res.ok) {
      onUpdate({ profile_photo: photoUrl });
      alert("Profile photo updated");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg">
        <Card className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-black text-zinc-900">Profile Settings</h3>
            <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-8">
            {/* Profile Photo */}
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-zinc-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-zinc-200">
                {photoUrl ? (
                  <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-10 h-10 text-zinc-400" />
                )}
              </div>
              <div className="flex-1 space-y-3">
                <label className="block text-sm font-bold text-zinc-700">Profile Photo URL</label>
                <div className="flex gap-2">
                  <Input 
                    value={photoUrl} 
                    onChange={e => setPhotoUrl(e.target.value)} 
                    placeholder="https://example.com/photo.jpg" 
                  />
                  <Button onClick={handlePhotoUpdate} disabled={loading}>Update</Button>
                </div>
              </div>
            </div>

            <div className="h-px bg-zinc-100" />

            {/* Password Change */}
            <div className="space-y-4">
              <label className="block text-sm font-bold text-zinc-700 flex items-center gap-2">
                <Key className="w-4 h-4 text-[#E60000]" />
                Change Password
              </label>
              <div className="space-y-3">
                <Input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder="New password" 
                />
                <Input 
                  type="password" 
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  placeholder="Confirm new password" 
                />
                {passwordError && <p className="text-xs text-red-600 font-bold">{passwordError}</p>}
                <Button onClick={handlePasswordChange} disabled={loading} className="w-full">
                  Change Password
                </Button>
              </div>
            </div>

            {/* Outlet Name Change */}
            {user.role === 'manager' && (
              <div className="space-y-3">
                <label className="block text-sm font-bold text-zinc-700 flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#E60000]" />
                  Change Outlet Name
                </label>
                <div className="flex gap-2">
                  <Input 
                    value={shopName} 
                    onChange={e => setShopName(e.target.value)} 
                    placeholder="Enter outlet name" 
                  />
                  <Button onClick={handleShopNameChange} disabled={loading}>Rename</Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

const Sidebar = ({ user, currentView, setCurrentView, setSelectedShopId, isOpen, onClose }: { 
  user: User, 
  currentView: string, 
  setCurrentView: (v: any) => void, 
  setSelectedShopId: (id: any) => void,
  isOpen: boolean,
  onClose: () => void
}) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ceo", "admin", "manager"] },
    { id: "inventory", label: "Inventory", icon: Package, roles: ["manager"] },
    { id: "sales", label: "Sales", icon: ShoppingCart, roles: ["manager"] },
    { id: "payouts", label: "Payouts", icon: TrendingUp, roles: ["ceo", "admin", "manager"] },
    { id: "receipts", label: "Receipts", icon: FileText, roles: ["ceo", "admin", "manager"] },
    { id: "selling-update", label: "Selling Update", icon: TrendingUp, roles: ["ceo", "admin", "manager"] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside 
        initial={false}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={cn(
          "fixed top-0 left-0 bottom-0 w-72 bg-white/80 backdrop-blur-xl border-r border-zinc-200/50 z-50 flex flex-col lg:translate-x-0 lg:static lg:z-0",
          !isOpen && "hidden lg:flex"
        )}
      >
        <div className="p-8 border-b border-zinc-100/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#E60000] to-[#B30000] rounded-2xl flex items-center justify-center shadow-xl shadow-[#E60000]/20 rotate-3">
              <Store className="text-white w-6 h-6 -rotate-3" />
            </div>
            <div>
              <span className="font-black text-zinc-900 text-xl tracking-tighter">ROBI</span>
              <p className="text-[10px] font-black text-[#E60000] uppercase tracking-[0.2em] -mt-1">Inventory</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          <div className="px-4 py-2 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-2">Main Navigation</div>
          {filteredMenu.map(item => (
            <button 
              key={item.id}
              onClick={() => { 
                setCurrentView(item.id); 
                setSelectedShopId(undefined);
                if (window.innerWidth < 1024) onClose();
              }}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all group relative overflow-hidden",
                currentView === item.id 
                  ? "text-zinc-900 bg-zinc-100/50 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
              )}
            >
              {currentView === item.id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-[#E60000] rounded-full"
                />
              )}
              <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", currentView === item.id ? "text-[#E60000]" : "text-zinc-400")} />
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-zinc-100/50">
          <div className="bg-zinc-50/50 rounded-3xl p-4 border border-zinc-100/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center overflow-hidden border border-zinc-100">
                {user.profile_photo ? (
                  <img src={user.profile_photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-5 h-5 text-zinc-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-zinc-900 truncate">{user.name}</p>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{user.role}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-profile'));
                }}
                className="flex items-center justify-center p-3 rounded-xl bg-white border border-zinc-100 text-zinc-400 hover:text-[#E60000] hover:border-[#E60000]/20 transition-all shadow-sm"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button 
                onClick={() => window.dispatchEvent(new CustomEvent('logout'))}
                className="flex items-center justify-center p-3 rounded-xl bg-white border border-zinc-100 text-zinc-400 hover:text-red-600 hover:border-red-100 transition-all shadow-sm"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

const TopNav = ({ 
  onMenuClick, 
  onBack, 
  showBack, 
  title 
}: { 
  onMenuClick: () => void, 
  onBack?: () => void, 
  showBack?: boolean,
  title?: string
}) => {
  return (
    <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-zinc-200/50 sticky top-0 z-30 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-3 hover:bg-zinc-100 rounded-2xl text-zinc-600 lg:hidden transition-all active:scale-90"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        {showBack && (
          <button 
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 hover:bg-zinc-100 rounded-xl text-zinc-600 transition-all group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-bold">Back</span>
          </button>
        )}

        <h2 className="text-xl font-black text-zinc-900 tracking-tight ml-2">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <button className="p-3 hover:bg-zinc-100 rounded-2xl text-zinc-400 transition-all relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-3 right-3 w-2 h-2 bg-[#E60000] rounded-full border-2 border-white" />
        </button>
        <div className="h-8 w-px bg-zinc-200/50 mx-2 hidden sm:block" />
        <div className="hidden sm:flex items-center gap-3 pl-2">
          <div className="w-10 h-10 rounded-2xl bg-zinc-100 flex items-center justify-center border border-zinc-200/50">
            <Search className="w-4 h-4 text-zinc-400" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<"dashboard" | "inventory" | "sales" | "payouts" | "receipts" | "selling-update">("dashboard");
  const [selectedShopId, setSelectedShopId] = useState<number | undefined>(undefined);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));

    const handleOpenProfile = () => setIsProfileModalOpen(true);
    const handleLogoutEvent = () => handleLogout();
    
    window.addEventListener('open-profile', handleOpenProfile);
    window.addEventListener('logout', handleLogoutEvent);
    
    return () => {
      window.removeEventListener('open-profile', handleOpenProfile);
      window.removeEventListener('logout', handleLogoutEvent);
    };
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    setCurrentView("dashboard");
    setSelectedShopId(undefined);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        if (user.role === 'ceo') return <CEODashboard user={user} onLogout={handleLogout} />;
        return user.role === 'admin' ? (
          <AdminDashboard 
            user={user} 
            onViewShop={(id) => { setSelectedShopId(id); setCurrentView("dashboard"); }} 
            selectedShopId={selectedShopId}
            onBack={() => setSelectedShopId(undefined)}
          />
        ) : (
          <ManagerDashboard user={user} initialTab="dashboard" />
        );
      case "inventory":
        return user.role === 'manager' ? <ManagerDashboard user={user} initialTab="inventory" /> : null;
      case "sales":
        return user.role === 'manager' ? <ManagerDashboard user={user} initialTab="sales" /> : null;
      case "selling-update":
        return <SellingUpdateView user={user} shopId={selectedShopId} />;
      case "payouts":
        return <PayoutsView user={user} shopId={selectedShopId} />;
      case "receipts":
        return <ReceiptsView user={user} shopId={selectedShopId} />;
      default:
        return <div className="p-8 text-center text-zinc-500">Coming Soon...</div>;
    }
  };

  const getViewTitle = () => {
    if (selectedShopId && currentView === "dashboard") return "Outlet Overview";
    const titles: Record<string, string> = {
      dashboard: "Dashboard",
      inventory: "Inventory",
      sales: "Sales Management",
      payouts: "Payouts & Settlements",
      receipts: "Transaction Receipts",
      "selling-update": "Selling Updates"
    };
    return titles[currentView] || "Overview";
  };

  const showBack = selectedShopId !== undefined || (user.role === 'ceo' && currentView !== 'dashboard');

  const handleBack = () => {
    if (selectedShopId) {
      setSelectedShopId(undefined);
    } else if (currentView !== 'dashboard') {
      setCurrentView('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex overflow-hidden">
      <Sidebar 
        user={user} 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        setSelectedShopId={setSelectedShopId}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNav 
          onMenuClick={() => setIsSidebarOpen(true)} 
          onBack={handleBack}
          showBack={showBack}
          title={getViewTitle()}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <motion.div
            key={currentView + (selectedShopId || "")}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            {renderView()}
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {isProfileModalOpen && (
          <ProfileModal 
            user={user} 
            onClose={() => setIsProfileModalOpen(false)} 
            onUpdate={(updated) => setUser({ ...user, ...updated })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
