import { db } from './firebase';
import { collection, addDoc, query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import type { RankingEntry } from '../types';

export class RankingService {
  private collectionName = 'ranking_solo';

  async salvarPontuacao(entry: RankingEntry): Promise<void> {
    try {
      const col = collection(db, this.collectionName);
      await addDoc(col, { ...entry, data_jogo: new Date() });
      console.log('✅ Pontuação salva!');
    } catch (error) {
      console.error('❌ Erro:', error);
    }
  }

  async getRanking(): Promise<RankingEntry[]> {
    try {
      const col = collection(db, this.collectionName);
      const q = query(col, orderBy('pontuacao', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RankingEntry));
    } catch (error) {
      console.error('❌ Erro:', error);
      return [];
    }
  }

  async getRankingPorNivel(nivel: string): Promise<RankingEntry[]> {
    try {
      const col = collection(db, this.collectionName);
      const q = query(col, where('nivel', '==', nivel), orderBy('pontuacao', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RankingEntry));
    } catch (error) {
      console.error('❌ Erro:', error);
      return [];
    }
  }
}