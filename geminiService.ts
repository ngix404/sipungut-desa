
import { GoogleGenAI } from "@google/genai";
import { Transaction, User } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getDailyBriefing(transactions: Transaction[], collectors: User[]) {
  const total = transactions.reduce((acc, curr) => acc + curr.jumlah_bayar, 0);
  const count = transactions.length;
  
  const collectorPerf = collectors
    .filter(c => c.jabatan === 'Kolektor')
    .map(c => {
      const txs = transactions.filter(t => t.id_kolektor === c.id);
      return {
        nama: c.nama,
        total: txs.reduce((acc, curr) => acc + curr.jumlah_bayar, 0),
        count: txs.length
      };
    })
    .filter(p => p.count > 0);

  const prompt = `
    Analisis data setoran PBB Desa Kemlakagede hari ini:
    - Total Uang Masuk: Rp ${total.toLocaleString('id-ID')}
    - Total Transaksi: ${count}
    - Performa Kolektor: ${JSON.stringify(collectorPerf)}

    Berikan ringkasan singkat dalam Bahasa Indonesia yang profesional dan memberi semangat untuk Kuwu (Rusli) dan Koordinator (Wahid Hasyim). Sebutkan kolektor dengan performa terbaik hari ini.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gagal memuat ringkasan cerdas. Silakan periksa koneksi internet.";
  }
}
