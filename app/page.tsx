// Dosya Yolu: app/page.tsx
'use client';
import { useState, useRef } from 'react';
import styles from './HomePage.module.css';

// === YENİ VERİ TİPLERİ ===
type Category = 'CPU' | 'GPU' | 'RAM' | 'Disk' | 'System' | 'Network' | 'Display' | 'Power';

// Genel sistem bilgileri
type SystemInfo = {
  os: string;
  architecture: string;
  logicalCores: number;
  touchScreen: string;
};

// Performans test sonuçları
type BenchmarkResult = {
  name: string;
  value: string | number;
  unit: string;
  category: Category;
};

// Ağ bilgileri
type NetworkInfo = {
  effectiveType: string;
  downlink: number;
};

// Ekran bilgileri
type DisplayInfo = {
    resolution: string;
    colorDepth: number;
    gpuRenderer: string;
};

// Pil durumu
type PowerInfo = {
    level: string;
    charging: string;
};

// Tüm test adımları için enum
enum TestStep {
  GATHERING_INFO = 'Sistem Bilgileri Toplanıyor...',
  CPU = 'CPU Çekirdekleri Test Ediliyor...',
  RAM = 'RAM Bant Genişliği Ölçülüyor...',
  GPU = 'GPU Render Gücü Test Ediliyor...',
  Disk = 'Depolama Hızı Analiz Ediliyor...',
  ANALYZING = 'Sonuçlar Analiz Ediliyor...',
  IDLE = '',
}

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isTestComplete, setIsTestComplete] = useState(false);
  const [currentTest, setCurrentTest] = useState<TestStep>(TestStep.IDLE);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Tüm rapor verilerini tek bir state'te tutuyoruz
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([]);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [displayInfo, setDisplayInfo] = useState<DisplayInfo | null>(null);
  const [powerInfo, setPowerInfo] = useState<PowerInfo | null>(null);
  const [bottleneck, setBottleneck] = useState<string | null>(null);


  // === BİLGİ TOPLAMA FONKSİYONLARI ===

  const getSystemAndDisplayInfo = async (): Promise<{ system: SystemInfo, display: DisplayInfo }> => {
    // GPU Renderer Bilgisi
    const canvas = canvasRef.current;
    let gpuRenderer = 'Bilgi Alınamadı';
    if (canvas) {
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (gl) {
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                gpuRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
            }
        }
    }

    // User Agent Data API
    let os = 'Bilinmiyor';
    let architecture = 'Bilinmiyor';
    if ('userAgentData' in navigator) {
      const uaData = await (navigator as any).userAgentData.getHighEntropyValues(['platform', 'architecture']);
      os = uaData.platform || 'Bilinmiyor';
      architecture = uaData.architecture || 'Bilinmiyor';
    }

    return {
        system: {
            os: os,
            architecture: architecture,
            logicalCores: navigator.hardwareConcurrency || 1,
            touchScreen: navigator.maxTouchPoints > 0 ? 'Var' : 'Yok',
        },
        display: {
            resolution: `${window.screen.width}x${window.screen.height}`,
            colorDepth: window.screen.colorDepth,
            gpuRenderer: gpuRenderer,
        }
    };
  };

  const getNetworkInfo = async (): Promise<NetworkInfo> => {
    const connection = (navigator as any).connection;
    if (!connection) {
        return { effectiveType: 'Bilinmiyor', downlink: 0 };
    }
    return {
        effectiveType: connection.effectiveType || 'Bilinmiyor',
        downlink: connection.downlink || 0,
    };
  };
  
  const getPowerInfo = async (): Promise<PowerInfo> => {
    try {
        const battery = await (navigator as any).getBattery();
        return {
            level: `${Math.round(battery.level * 100)}%`,
            charging: battery.charging ? 'Şarj Oluyor' : 'Pilde Çalışıyor',
        };
    } catch (error) {
        return { level: 'Ulaşılamadı', charging: 'Ulaşılamadı' };
    }
  };


  // === PERFORMANS TESTİ FONKSİYONLARI (Mevcut testlerinizle aynı) ===
  const runMultiCoreCpuTest = async (): Promise<number> => { /* ... önceki kod ... */ 
    return new Promise(resolve => {
      const coreCount = navigator.hardwareConcurrency || 4;
      let totalScore = 0;
      if (typeof Worker === 'undefined') {
        resolve(0);
        return;
      }
      const workers: Worker[] = [];
      let completedWorkers = 0;
      for (let i = 0; i < coreCount; i++) {
        const worker = new Worker(URL.createObjectURL(new Blob([`
          self.onmessage = function() {
            const startTime = performance.now();
            let result = 0;
            for (let i = 0; i < 150000000; i++) { result += Math.sqrt(i) * Math.sin(i); }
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
  const runRamTest = (): number => { /* ... önceki kod ... */ 
    const bufferSize = 1024 * 1024 * 256; // 256MB
    const buffer = new Uint8Array(bufferSize);
    const startTime = performance.now();
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] = i % 256;
    }
    const endTime = performance.now();
    const duration = endTime - startTime;
    return Math.round((bufferSize / (1024 * 1024)) / (duration / 1000));
  };
  const runGpuTest = async (): Promise<number> => { /* ... önceki kod ... */ 
      return new Promise((resolve) => {
          const canvas = canvasRef.current;
          if (!canvas) return resolve(0);
          const gl = canvas.getContext('webgl');
          if (!gl) return resolve(0);
          const particleCount = 20000;
          let totalParticlesRendered = 0;
          const testDuration = 2000;
          const startTime = performance.now();
          function render() {
              if (performance.now() - startTime > testDuration) {
                  const score = Math.round(((totalParticlesRendered / testDuration) * 1000) / 1000);
                  resolve(score);
                  return;
              }
              totalParticlesRendered += particleCount;
              requestAnimationFrame(render);
          }
          render();
      });
  };
  const runStorageTest = async (): Promise<number> => { /* ... önceki kod ... */ 
        try {
            if (!('caches' in window)) return 0;
            const dataSize = 1024 * 1024 * 10; // 10MB
            const randomData = 'a'.repeat(dataSize);
            const startTime = performance.now();
            const cache = await caches.open('storage-test');
            await cache.put('test-file', new Response(randomData));
            await cache.match('test-file');
            const endTime = performance.now();
            await caches.delete('storage-test');
            const duration = endTime - startTime;
            return Math.round((dataSize / (1024*1024)) / (duration / 1000));
        } catch (error) { return 0; }
  };

  // === ANA TEST FONKSİYONU ===
  const handleStartTest = async () => {
    // Reset
    setIsLoading(true);
    setBenchmarks([]);
    setIsTestComplete(false);
    setProgress(0);
    setCurrentTest(TestStep.IDLE);
    setBottleneck(null);

    // Adım 1: Statik Bilgileri Topla
    setCurrentTest(TestStep.GATHERING_INFO);
    const [sysInfo, netInfo, powInfo] = await Promise.all([
        getSystemAndDisplayInfo(),
        getNetworkInfo(),
        getPowerInfo()
    ]);
    setSystemInfo(sysInfo.system);
    setDisplayInfo(sysInfo.display);
    setNetworkInfo(netInfo);
    setPowerInfo(powInfo);
    setProgress(10);

    // Adım 2: Performans Testlerini Sırayla Çalıştır
    const newBenchmarks: BenchmarkResult[] = [];

    setCurrentTest(TestStep.CPU);
    const multiCoreScore = await runMultiCoreCpuTest();
    newBenchmarks.push({ name: 'Çoklu Çekirdek Skoru', value: multiCoreScore, unit: 'puan', category: 'CPU' });
    setProgress(30);

    setCurrentTest(TestStep.RAM);
    await new Promise(resolve => setTimeout(resolve, 200));
    const ramScore = runRamTest();
    newBenchmarks.push({ name: 'Bellek Hızı', value: ramScore, unit: 'MB/s', category: 'RAM' });
    setProgress(50);
    
    setCurrentTest(TestStep.GPU);
    await new Promise(resolve => setTimeout(resolve, 200));
    const gpuScore = await runGpuTest();
    newBenchmarks.push({ name: 'GPU Render Skoru', value: gpuScore, unit: 'k-parçacık/s', category: 'GPU' });
    setProgress(70);

    setCurrentTest(TestStep.Disk);
    await new Promise(resolve => setTimeout(resolve, 200));
    const storageScore = await runStorageTest();
    newBenchmarks.push({ name: 'Disk Okuma Hızı', value: storageScore, unit: 'MB/s', category: 'Disk' });
    setProgress(90);

    // Adım 3: Analiz ve Tamamlama
    setCurrentTest(TestStep.ANALYZING);
    // Basit darboğaz analizi
    const scoredBenchmarks = newBenchmarks.filter(b => typeof b.value === 'number' && b.value > 0);
    if(scoredBenchmarks.length > 1) {
        const minScore = Math.min(...scoredBenchmarks.map(b => b.value as number));
        const bottleneckComponent = scoredBenchmarks.find(b => b.value === minScore);
        if(bottleneckComponent) setBottleneck(bottleneckComponent.category);
    }
    setBenchmarks(newBenchmarks);
    setProgress(100);

    setTimeout(() => {
      setIsLoading(false);
      setIsTestComplete(true);
    }, 500);
  };
  
  const getCategoryStyle = (category: Category) => {
      switch(category) {
          case 'CPU': return styles.categoryCpu;
          case 'GPU': return styles.categoryGpu;
          case 'RAM': return styles.categoryRam;
          case 'Disk': return styles.categoryDisk;
          default: return '';
      }
  }

  // === RENDER BÖLÜMÜ ===
  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} style={{ display: 'none' }} width="1" height="1"></canvas>
      
      {!isTestComplete && (
        <div className={styles.heroSection}>
          <p className={styles.subtitle}>
            PC'nizin Gerçek Performansını ve Potansiyelini Keşfedin.
          </p>
          <button onClick={handleStartTest} disabled={isLoading} className={styles.button}>
            {isLoading ? 'Test Ediliyor...' : 'Detaylı Analizi Başlat'}
          </button>
        </div>
      )}

      <div className={styles.resultsBox}>
        {isLoading && (
          <div className={styles.loadingContainer}>
            <p className={styles.loadingText}>{currentTest}</p>
            <div className={styles.progressBarContainer}>
              <div className={styles.progressBar} style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {!isLoading && isTestComplete && systemInfo && displayInfo && (
           <div className={styles.reportContainer}>
            <h2 className={styles.resultsTitle}>Detaylı Sistem Analiz Raporu</h2>
            
            {/* --- DONANIM ÖZETİ BÖLÜMÜ --- */}
            <section className={styles.reportSection}>
                <h3 className={styles.reportSectionTitle}>Donanım Özeti</h3>
                <div className={styles.summaryGrid}>
                    <div className={styles.summaryCard}><h4>İşletim Sistemi</h4><p>{systemInfo.os}</p></div>
                    <div className={styles.summaryCard}><h4>İşlemci Mimarisi</h4><p>{systemInfo.architecture}</p></div>
                    <div className={styles.summaryCard}><h4>Mantıksal Çekirdek</h4><p>{systemInfo.logicalCores} Çekirdek</p></div>
                    <div className={styles.summaryCard}><h4>Ekran Kartı</h4><p className={styles.gpuText}>{displayInfo.gpuRenderer}</p></div>
                </div>
            </section>

            {/* --- PERFORMANS SKORLARI BÖLÜMÜ --- */}
            <section className={styles.reportSection}>
                <h3 className={styles.reportSectionTitle}>Performans Skorları</h3>
                {bottleneck && <p className={styles.analysisText}>Analiz: Performansınızı en çok etkileyen bileşen <strong>{bottleneck}</strong> olabilir.</p>}
                <div className={styles.resultsGrid}>
                {benchmarks.map((result, index) => (
                    <div key={index} className={`${styles.resultCard} ${getCategoryStyle(result.category)}`}>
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
            </section>

            {/* --- EK BİLGİLER BÖLÜMÜ --- */}
            <section className={styles.reportSection}>
                <h3 className={styles.reportSectionTitle}>Ek Sistem Bilgileri</h3>
                <div className={styles.infoGrid}>
                    {/* Ağ & Bağlantı */}
                    {networkInfo && <div className={styles.infoCard}>
                        <h4>Ağ & Bağlantı</h4>
                        <div className={styles.infoRow}><span className={styles.infoKey}>Bağlantı Türü</span><span className={styles.infoValue}>{networkInfo.effectiveType}</span></div>
                        <div className={styles.infoRow}><span className={styles.infoKey}>İndirme Hızı</span><span className={styles.infoValue}>{networkInfo.downlink} Mbps</span></div>
                    </div>}
                    {/* Ekran & Görüntü */}
                    <div className={styles.infoCard}>
                        <h4>Ekran & Görüntü</h4>
                        <div className={styles.infoRow}><span className={styles.infoKey}>Çözünürlük</span><span className={styles.infoValue}>{displayInfo.resolution}</span></div>
                        <div className={styles.infoRow}><span className={styles.infoKey}>Renk Derinliği</span><span className={styles.infoValue}>{displayInfo.colorDepth}-bit</span></div>
                    </div>
                     {/* Güç Durumu */}
                    {powerInfo && <div className={styles.infoCard}>
                        <h4>Güç Durumu</h4>
                        <div className={styles.infoRow}><span className={styles.infoKey}>Pil Seviyesi</span><span className={styles.infoValue}>{powerInfo.level}</span></div>
                        <div className={styles.infoRow}><span className={styles.infoKey}>Şarj Durumu</span><span className={styles.infoValue}>{powerInfo.charging}</span></div>
                    </div>}
                </div>
            </section>
           </div>
        )}

        {!isLoading && !isTestComplete && (
           <p className={styles.placeholderText}>Detaylı sistem analiz raporunuz burada görünecektir.</p>
        )}
      </div>
    </div>
  );
}