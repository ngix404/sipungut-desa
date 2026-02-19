
export enum Role {
  KUWU = 'Kuwu',
  KOORDINATOR = 'Koordinator',
  KOLEKTOR = 'Kolektor'
}

export interface User {
  id: string;
  nama: string;
  username: string;
  jabatan: Role;
  password?: string;
  active: boolean;
}

export interface Transaction {
  id: string;
  tanggal: string; // ISO Date YYYY-MM-DD
  nama_wp: string;
  nop: string;
  tahun_pajak: number;
  jumlah_bayar: number;
  id_kolektor: string;
  timestamp: number;
}

export interface CollectorPerformance {
  id_kolektor: string;
  nama_kolektor: string;
  jumlah_transaksi: number;
  total_penerimaan: number;
}
