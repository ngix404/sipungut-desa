
import React, { useState, useEffect, useMemo } from 'react';
import { db } from './db';
import { User, Role, Transaction } from './types';
import { getDailyBriefing } from './geminiService';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  PlusCircle, 
  LogOut, 
  Printer, 
  ChevronRight, 
  TrendingUp, 
  UserCheck,
  Calendar,
  Search,
  CheckCircle2,
  Trash2,
  Eye,
  Info
} from 'lucide-react';

// --- Custom Components ---

const RupiahLogo = ({ className = "w-6 h-6", colorFiltered = true }: { className?: string, colorFiltered?: boolean }) => (
  <img 
    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNO_Vl5e71KBGJhQStkR2tLU-LkJZhmZLVzA&s" 
    alt="Rupiah Icon" 
    className={`${className} object-contain ${colorFiltered ? 'brightness-0 invert' : ''}`}
  />
);

const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${color} flex items-center justify-center`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </div>
);

// --- Pages ---

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = db.getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      if (!user.active) {
        setError('Akun Anda dinonaktifkan.');
        return;
      }
      onLogin(user);
    } else {
      setError('Username atau password salah.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-800 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="bg-emerald-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner border border-emerald-100">
            <RupiahLogo className="w-12 h-12" colorFiltered={false} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800">SIPUNGUT</h1>
          <p className="text-slate-500 mt-1">Sistem PBB Desa Kemlakagede</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">{error}</div>}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Username</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition" 
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg shadow-lg transition-colors">
            Masuk ke Sistem
          </button>
        </form>
        <p className="text-center text-xs text-slate-400 mt-8 italic">
          v1.1.0 - Digitalisasi Pungutan PBB Kemlakagede
        </p>
      </div>
    </div>
  );
};

const CollectorView = ({ user }: { user: User }) => {
  const [namaWp, setNamaWp] = useState('');
  const [nop, setNop] = useState('');
  const [tahunPajak, setTahunPajak] = useState(new Date().getFullYear());
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = () => {
    setTransactions(db.getCollectorTransactions(user.id).sort((a,b) => b.timestamp - a.timestamp));
  };

  useEffect(() => {
    loadData();
  }, [user.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    db.addTransaction({
      tanggal: new Date().toISOString().split('T')[0],
      nama_wp: namaWp,
      nop: nop,
      tahun_pajak: Number(tahunPajak),
      jumlah_bayar: Number(jumlahBayar),
      id_kolektor: user.id
    });

    setSuccessMsg('Transaksi berhasil disimpan!');
    setNamaWp('');
    setNop('');
    setJumlahBayar('');
    loadData();
    
    setTimeout(() => {
      setSuccessMsg('');
      setSubmitting(false);
    }, 2000);
  };

  const todayTotal = transactions
    .filter(t => t.tanggal === new Date().toISOString().split('T')[0])
    .reduce((acc, curr) => acc + curr.jumlah_bayar, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard title="Total Hari Ini" value={`Rp ${todayTotal.toLocaleString('id-ID')}`} icon={RupiahLogo} color="bg-emerald-600" />
        <StatCard title="Total Transaksi Saya" value={transactions.length} icon={FileText} color="bg-blue-500" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <PlusCircle className="w-5 h-5 mr-2 text-emerald-600" />
            Input Penerimaan PBB
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Wajib Pajak</label>
              <input 
                type="text" required value={namaWp} onChange={e => setNamaWp(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Contoh: Muriso"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">NOP (Nomor Objek Pajak)</label>
              <input 
                type="text" required value={nop} onChange={e => setNop(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="32.11.xxx.xxx.xxx-xxxx.x"
              />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Tahun Pajak</label>
              <input 
                type="number" required value={tahunPajak} onChange={e => setTahunPajak(Number(e.target.value))}
                className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Jumlah Bayar (Rp)</label>
              <input 
                type="number" required value={jumlahBayar} onChange={e => setJumlahBayar(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="58660"
              />
            </div>
          </div>
          <div className="md:col-span-2 flex items-center justify-between pt-4 border-t border-slate-50">
            {successMsg ? (
              <span className="text-emerald-600 flex items-center font-medium">
                <CheckCircle2 className="w-5 h-5 mr-2" /> {successMsg}
              </span>
            ) : <span />}
            <button 
              disabled={submitting}
              type="submit" 
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-lg shadow-md transition disabled:opacity-50"
            >
              SIMPAN TRANSAKSI
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Riwayat Input Saya</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama WP</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">NOP</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tahun</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">Belum ada transaksi yang tercatat.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">{tx.tanggal}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{tx.nama_wp}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-mono">{tx.nop}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{tx.tahun_pajak}</td>
                    <td className="px-6 py-4 text-sm font-bold text-emerald-600">Rp {tx.jumlah_bayar.toLocaleString('id-ID')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const DashboardReports = ({ user, isAdmin }: { user: User, isAdmin: boolean }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [aiBriefing, setAiBriefing] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    setTransactions(db.getDailyTransactions(selectedDate));
    setUsers(db.getUsers());
  }, [selectedDate]);

  const handleGenerateBriefing = async () => {
    setLoadingAi(true);
    const briefing = await getDailyBriefing(transactions, users);
    setAiBriefing(briefing);
    setLoadingAi(false);
  };

  const performance = useMemo(() => {
    const collectors = users.filter(u => u.jabatan === Role.KOLEKTOR);
    return collectors.map(c => {
      const collTxs = transactions.filter(t => t.id_kolektor === c.id);
      return {
        id_kolektor: c.id,
        nama_kolektor: c.nama,
        jumlah_transaksi: collTxs.length,
        total_penerimaan: collTxs.reduce((acc, curr) => acc + curr.jumlah_bayar, 0)
      };
    });
  }, [transactions, users]);

  const totalCollected = transactions.reduce((acc, curr) => acc + curr.jumlah_bayar, 0);

  return (
    <div className="space-y-8">
      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Laporan Penerimaan</h2>
          <p className="text-slate-500 text-sm">Lihat statistik dan rincian harian.</p>
        </div>
        <div className="flex items-center space-x-3">
          <Calendar className="text-emerald-600 w-5 h-5" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="border-slate-200 border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500" 
          />
          {isAdmin && (
            <button 
              onClick={() => window.print()} 
              className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center shadow-sm transition no-print"
            >
              <Printer className="w-4 h-4 mr-2" /> Cetak
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Penerimaan" value={`Rp ${totalCollected.toLocaleString('id-ID')}`} icon={RupiahLogo} color="bg-emerald-600" />
        <StatCard title="Total Transaksi" value={transactions.length} icon={TrendingUp} color="bg-blue-500" />
        <StatCard title="Kolektor Aktif" value={performance.filter(p => p.jumlah_transaksi > 0).length} icon={UserCheck} color="bg-orange-500" />
      </div>

      {/* AI Briefing Section */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 relative overflow-hidden no-print">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-emerald-800 font-bold flex items-center">
            <Info className="w-5 h-5 mr-2" /> Analisis Cerdas (Gemini AI)
          </h3>
          <button 
            onClick={handleGenerateBriefing} 
            disabled={loadingAi || transactions.length === 0}
            className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-full font-semibold transition disabled:opacity-50"
          >
            {loadingAi ? 'Menganalisis...' : (aiBriefing ? 'Segarkan Analisis' : 'Hasilkan Briefing')}
          </button>
        </div>
        <div className="text-emerald-700 text-sm leading-relaxed">
          {aiBriefing ? (
            <div className="prose prose-sm prose-emerald whitespace-pre-wrap">
              {aiBriefing}
            </div>
          ) : (
            <p className="italic">Klik tombol untuk menghasilkan ringkasan otomatis performa hari ini menggunakan AI.</p>
          )}
        </div>
      </div>

      {/* Performance Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Performa Kolektor</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama Kolektor</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Jumlah Transaksi</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Penerimaan</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {performance.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-400">Tidak ada kolektor terdaftar.</td>
                </tr>
              ) : (
                performance.map((p) => (
                  <tr key={p.id_kolektor} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{p.nama_kolektor}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 text-center">{p.jumlah_transaksi}</td>
                    <td className="px-6 py-4 text-sm font-bold text-emerald-600">Rp {p.total_penerimaan.toLocaleString('id-ID')}</td>
                    <td className="px-6 py-4 text-sm no-print">
                      <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
                        <Search className="w-4 h-4 mr-1" /> Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Daily Log (Print Mode Focus) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Rincian Transaksi Harian</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Kolektor</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Wajib Pajak</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">NOP</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tahun</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">Tidak ada transaksi pada tanggal ini.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-6 py-4 text-xs text-slate-500">{users.find(u => u.id === tx.id_kolektor)?.nama || 'Unknown'}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{tx.nama_wp}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-mono">{tx.nop}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{tx.tahun_pajak}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-700">Rp {tx.jumlah_bayar.toLocaleString('id-ID')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  
  // Form states
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [jabatan, setJabatan] = useState<Role>(Role.KOLEKTOR);

  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      nama,
      username,
      password,
      jabatan,
      active: true
    };
    db.saveUser(newUser);
    setUsers(db.getUsers());
    setShowForm(false);
    setNama(''); setUsername(''); setPassword('');
  };

  const toggleStatus = (user: User) => {
    const updated = { ...user, active: !user.active };
    db.saveUser(updated);
    setUsers(db.getUsers());
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Manajemen Pengguna</h2>
          <p className="text-slate-500">Kelola akses petugas desa.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center shadow transition"
        >
          {showForm ? 'Batal' : <><PlusCircle className="w-4 h-4 mr-2" /> Tambah User</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Nama Lengkap</label>
              <input type="text" required value={nama} onChange={e => setNama(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ahmad Hermanto" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Username</label>
              <input type="text" required value={username} onChange={e => setUsername(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Jabatan</label>
              <select value={jabatan} onChange={e => setJabatan(e.target.value as Role)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value={Role.KOLEKTOR}>Kolektor</option>
                <option value={Role.KOORDINATOR}>Koordinator</option>
                <option value={Role.KUWU}>Kuwu</option>
              </select>
            </div>
            <div className="md:col-span-2 text-right">
              <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition font-bold">SIMPAN PENGGUNA</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Jabatan</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u.id}>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold text-slate-800">{u.nama}</div>
                  <div className="text-xs text-slate-500">@{u.username}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    u.jabatan === Role.KUWU ? 'bg-purple-100 text-purple-700' :
                    u.jabatan === Role.KOORDINATOR ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {u.jabatan}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${u.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {u.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => toggleStatus(u)}
                    className={`text-xs font-bold px-3 py-1 rounded transition ${u.active ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                  >
                    {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Main Application Wrapper ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState('dashboard');

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [Role.KUWU, Role.KOORDINATOR, Role.KOLEKTOR] },
    { id: 'users', label: 'Manajemen User', icon: Users, roles: [Role.KOORDINATOR] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.jabatan));

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar - Hidden on print */}
      <aside className="w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col no-print hidden md:flex">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="bg-slate-50 p-1.5 rounded-lg shadow-sm border border-slate-700">
              <RupiahLogo className="w-8 h-8" colorFiltered={false} />
            </div>
            <span className="text-xl font-black tracking-tighter">SIPUNGUT</span>
          </div>

          <nav className="space-y-2">
            {filteredMenu.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  currentTab === item.id ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold overflow-hidden">
               <RupiahLogo className="w-6 h-6" colorFiltered={false} />
            </div>
            <div>
              <p className="text-sm font-bold truncate w-24">{currentUser.nama}</p>
              <p className="text-xs text-slate-500">{currentUser.jabatan}</p>
            </div>
          </div>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-full flex items-center space-x-3 text-red-400 hover:text-red-300 transition"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-10 relative">
        {/* Mobile Header - no-print */}
        <div className="md:hidden flex items-center justify-between mb-8 no-print">
           <div className="flex items-center space-x-2">
              <RupiahLogo className="w-8 h-8" colorFiltered={false} />
              <h1 className="text-2xl font-black text-emerald-600">SIPUNGUT</h1>
           </div>
           <button onClick={() => setCurrentUser(null)} className="text-red-500"><LogOut className="w-6 h-6"/></button>
        </div>

        {/* Global Page Title */}
        <div className="mb-8 no-print">
          <h1 className="text-3xl font-extrabold text-slate-800 capitalize">
            {currentTab === 'dashboard' ? `Halaman ${currentUser.jabatan}` : 'Manajemen Pengguna'}
          </h1>
          <p className="text-slate-500">Selamat datang kembali, {currentUser.nama}.</p>
        </div>

        {/* Print Header */}
        <div className="print-only mb-8 text-center border-b-2 border-slate-900 pb-4">
          <div className="flex justify-center mb-4">
             <RupiahLogo className="w-16 h-16" colorFiltered={false} />
          </div>
          <h1 className="text-2xl font-bold uppercase">Laporan Administrasi PBB Desa Kemlakagede</h1>
          <p className="text-lg font-bold">SIPUNGUT (Sistem Pungutan Rupiah)</p>
          <p className="text-md font-medium mt-1">{new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
          <div className="mt-4 text-sm italic">Dicetak oleh: {currentUser.nama} ({currentUser.jabatan})</div>
        </div>

        {/* Tab Routing */}
        <div className="pb-20 md:pb-0">
          {currentTab === 'dashboard' && (
            currentUser.jabatan === Role.KOLEKTOR 
              ? <CollectorView user={currentUser} /> 
              : <DashboardReports user={currentUser} isAdmin={currentUser.jabatan === Role.KOORDINATOR} />
          )}
          {currentTab === 'users' && <UserManagement />}
        </div>
        
        {/* Mobile Nav - Fixed bottom no-print */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-around no-print shadow-xl">
           {filteredMenu.map(item => (
             <button 
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex flex-col items-center ${currentTab === item.id ? 'text-emerald-600' : 'text-slate-400'}`}
             >
                <item.icon className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-1 uppercase">{item.label}</span>
             </button>
           ))}
        </div>
      </main>
    </div>
  );
}
