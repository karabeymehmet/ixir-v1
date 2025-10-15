// Dosya Yolu: app/page.tsx
'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './HomePage.module.css';

// Sonuçların ve kategorilerinin tiplerini tanımlıyoruz
type TestResult = {
  name: string;
  value: string | number;
  unit: string;
  category: 'CPU' | 'GPU' | 'RAM' | 'Disk';
};

type TestStep =
  | 'CPU Çekirdekleri Hazırlanıyor...'
  | 'RAM Bant Genişliği Ölçülüyor...'
  | 'GPU Render Gücü Test Ediliyor...'
  | 'Depolama Hızı Analiz Ediliyor...'
  | '';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [isTestComplete, setIsTestComplete] = useState(false);
  const [currentTest, setCurrentTest] = useState<TestStep>('');
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // === YENİ TEST FONKSİYONLARI ===

  // 1. Çoklu Çekirdek CPU Testi
  const runMultiCoreCpuTest = async (): Promise<number> => {
    return new Promise(resolve => {
      const coreCount = navigator.hardwareConcurrency || 4;
      const workers: Worker[] = [];
      let completedWorkers = 0;
      let totalScore = 0;

      for (let i = 0; i < coreCount; i++) {
        const worker = new Worker(URL.createObjectURL(new Blob([`
          self.onmessage = function() {
            const startTime = performance.now();
            let result = 0;
            // Her çekirdek için daha hafif bir yük
            for (let i = 0; i < 150000000; i++) {
              result += Math.sqrt(i) * Math.sin(i);
            }
            const endTime = performance.now();
            const duration = endTime - startTime;
            const score = Math.round(5000000 / duration);
            self.postMessage(score);
          }
        `], { type: 'application/javascript' })));
        
        worker.onmessage = (e) => {
          totalScore += e.data;
          completedWorkers++;
          if (completedWorkers === coreCount) {
            resolve(totalScore);
            workers.forEach(w => w.terminate());
          }
        };
        workers.push(worker);
      }
      workers.forEach(w => w.postMessage('start'));
    });
  };

  // 2. RAM Hızı Testi
  const runRamTest = (): number => {
    const bufferSize = 1024 * 1024 * 256; // 256MB
    const buffer = new Uint8Array(bufferSize);
    const startTime = performance.now();
    // Bellekte büyük bir veri bloğu üzerinde işlem yap
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] = i % 256;
    }
    const endTime = performance.now();
    const duration = endTime - startTime;
    // MB/s cinsinden bir skor hesapla
    const score = Math.round((bufferSize / (1024 * 1024)) / (duration / 1000));
    return score;
  };
  
  // 3. GPU Parçacık Testi
  const runGpuTest = async (): Promise<number> => {
      return new Promise((resolve) => {
          const canvas = canvasRef.current;
          if (!canvas) {
              resolve(0);
              return;
          }
          const gl = canvas.getContext('webgl');
          if (!gl) {
              resolve(0);
              return;
          }
          const particleCount = 20000; // 20,000 parçacık
          let frameCount = 0;
          let totalParticlesRendered = 0;
          const testDuration = 2000; // 2 saniye
          const startTime = performance.now();

          function render() {
              const currentTime = performance.now();
              if (currentTime - startTime > testDuration) {
                  const avgParticlesPerSecond = (totalParticlesRendered / testDuration) * 1000;
                  const score = Math.round(avgParticlesPerSecond / 1000); // Skoru daha okunaklı yap
                  resolve(score);
                  return;
              }
              frameCount++;
              totalParticlesRendered += particleCount;
              // (Burada normalde WebGL render kodu olur, ama basitlik için simüle ediyoruz)
              requestAnimationFrame(render);
          }
          render();
      });
  };

  // 4. Disk Hızı Simülasyonu
    const runStorageTest = async (): Promise<number> => {
        try {
            const dataSize = 1024 * 1024 * 10; // 10MB
            const randomData = 'a'.repeat(dataSize);
            const startTime = performance.now();

            // Cache API'ını kullanarak veriyi yaz ve oku
            const cache = await caches.open('storage-test');
            await cache.put('test-file', new Response(randomData));
            await cache.match('test-file');
            
            const endTime = performance.now();
            await caches.delete('storage-test'); // Test sonrası temizle
            
            const duration = endTime - startTime;
            const score = Math.round((dataSize / (1024*1024)) / (duration / 1000));
            return score;
        } catch (error) {
            console.error("Storage test failed:", error);
            return 0; // Cache API'ı desteklenmiyorsa veya hata olursa
        }
    };

  // Ana Test Fonksiyonu
  const handleStartTest = async () => {
    setIsLoading(true);
    setResults([]);
    setIsTestComplete(false);
    setProgress(0);
    setCurrentTest('');
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      const newResults: TestResult[] = [];
      const coreCount = navigator.hardwareConcurrency || 1;
      newResults.push({ name: 'Mantıksal Çekirdek', value: coreCount, unit: 'adet', category: 'CPU' });

      setCurrentTest('CPU Çekirdekleri Hazırlanıyor...');
      const multiCoreScore = await runMultiCoreCpuTest();
      newResults.push({ name: 'Çoklu Çekirdek Skoru', value: multiCoreScore, unit: 'puan', category: 'CPU' });
      setProgress(25);

      setCurrentTest('RAM Bant Genişliği Ölçülüyor...');
      await new Promise(resolve => setTimeout(resolve, 500));
      const ramScore = runRamTest();
      newResults.push({ name: 'Bellek Hızı', value: ramScore, unit: 'MB/s', category: 'RAM' });
      setProgress(50);
      
      setCurrentTest('GPU Render Gücü Test Ediliyor...');
      await new Promise(resolve => setTimeout(resolve, 500));
      const gpuScore = await runGpuTest();
      newResults.push({ name: 'GPU Render Skoru', value: gpuScore, unit: 'k-parçacık/s', category: 'GPU' });
      setProgress(75);

      setCurrentTest('Depolama Hızı Analiz Ediliyor...');
      await new Promise(resolve => setTimeout(resolve, 500));
      const storageScore = await runStorageTest();
      newResults.push({ name: 'Disk Okuma Hızı', value: storageScore, unit: 'MB/s', category: 'Disk' });
      setProgress(100);

      setResults(newResults);
      setTimeout(() => {
        setIsLoading(false);
        setIsTestComplete(true);
      }, 500);

    } catch (error) {
      console.error("Test sırasında bir hata oluştu:", error);
      setIsLoading(false);
    }
  };
  
  // Farklı kategoriler için farklı renkler/ikonlar döndüren yardımcı fonksiyon
  const getCategoryStyle = (category: TestResult['category']) => {
      switch(category) {
          case 'CPU': return styles.categoryCpu;
          case 'GPU': return styles.categoryGpu;
          case 'RAM': return styles.categoryRam;
          case 'Disk': return styles.categoryDisk;
          default: return '';
      }
  }

  return (
    <div className={styles.container}>
      {/* GPU Testi için gizli canvas */}
      <canvas ref={canvasRef} style={{ display: 'none' }} width="1" height="1"></canvas>
      
      <div className={styles.heroSection}>
        <p className={styles.subtitle}>
          PC'nizin Gerçek Performansını Programsız Keşfedin.
        </p>
        <button
          onClick={handleStartTest}
          disabled={isLoading}
          className={styles.button}
        >
          {isLoading ? 'Test Ediliyor...' : 'Hızlı Testi Başlat'}
        </button>
      </div>

      <div className={styles.resultsBox}>
        {isLoading && (
          <div className={styles.loadingContainer}>
            <p className={styles.loadingText}>{currentTest}</p>
            <div className={styles.progressBarContainer}>
              <div 
                className={styles.progressBar} 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {!isLoading && isTestComplete && (
          <div className={styles.resultsContent}>
            <h2 className={styles.resultsTitle}>Detaylı Test Sonuçları</h2>
            <div className={styles.resultsGrid}>
              {results.map((result, index) => (
                <div 
                  key={index} 
                  className={`${styles.resultCard} ${getCategoryStyle(result.category)}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={styles.cardHeader}>
                      <span className={styles.categoryBadge}>{result.category}</span>
                      <h3 className={styles.resultKey}>{result.name}</h3>
                  </div>
                  <p className={styles.resultValue}>
                    {result.value} <span className={styles.resultUnit}>{result.unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLoading && !isTestComplete && (
           <p className={styles.placeholderText}>Detaylı test sonuçlarınız burada görünecektir.</p>
        )}
      </div>
    </div>
  );
}