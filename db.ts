
import { User, Transaction, Role } from './types';

const USERS_KEY = 'sipungut_users';
const TRANSACTIONS_KEY = 'sipungut_transactions';

// Seed initial data
const INITIAL_USERS: User[] = [
  { id: '1', nama: 'Rusli', username: 'kuwu', jabatan: Role.KUWU, password: 'password', active: true },
  { id: '2', nama: 'Wahid Hasyim', username: 'wacid', jabatan: Role.KOORDINATOR, password: 'Racun2020', active: true },
  { id: '3', nama: 'Ahmad Hermanto', username: 'herman', jabatan: Role.KOLEKTOR, password: 'password', active: true },
  { id: '4', nama: 'Burhanudin', username: 'burhan', jabatan: Role.KOLEKTOR, password: 'password', active: true },
  { id: '5', nama: 'Agus Priyadi', username: 'agus', jabatan: Role.KOLEKTOR, password: 'password', active: true },
  { id: '6', nama: 'Hasanuddin', username: 'sanudin', jabatan: Role.KOLEKTOR, password: 'password', active: true },
  { id: '7', nama: 'Suharno', username: 'suharno', jabatan: Role.KOLEKTOR, password: 'password', active: true },
  { id: '8', nama: 'Ikwansi', username: 'ikwansi', jabatan: Role.KOLEKTOR, password: 'password', active: true },
];

export const db = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    
    const users: User[] = JSON.parse(data);
    
    // Proactively update Koordinator credentials if they differ from the request
    // to ensure the user can log in with the new 'wacid' credentials immediately.
    const adminIndex = users.findIndex(u => u.jabatan === Role.KOORDINATOR);
    if (adminIndex !== -1 && (users[adminIndex].username !== 'wacid' || users[adminIndex].password !== 'Racun2020')) {
      users[adminIndex].username = 'wacid';
      users[adminIndex].password = 'Racun2020';
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    return users;
  },

  saveUser: (user: User) => {
    const users = db.getUsers();
    const existingIndex = users.findIndex(u => u.id === user.id);
    if (existingIndex > -1) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => {
    const txs = db.getTransactions();
    const newTx: Transaction = {
      ...tx,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    txs.push(newTx);
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(txs));
    return newTx;
  },

  getCollectorTransactions: (collectorId: string): Transaction[] => {
    return db.getTransactions().filter(t => t.id_kolektor === collectorId);
  },

  getDailyTransactions: (date: string): Transaction[] => {
    return db.getTransactions().filter(t => t.tanggal === date);
  }
};
