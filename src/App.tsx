import { Suspense, useState, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, RoundedBox } from '@react-three/drei';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { Heart, ChevronDown, RotateCcw, X, ChevronRight, ChevronLeft, Zap, Trophy, Smile, Terminal, Cpu, Infinity as InfinityIcon, Activity, Wind, Layers, MousePointer2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import * as THREE from 'three';

// --- Global Visual Effects (10 New Ultra Effects) ---

const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX - 10}px, ${e.clientY - 10}px)`;
      }
    };
    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, []);
  return <div ref={cursorRef} className="custom-cursor hidden md:block" />;
};

const HyperVisualEffects = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-black">
      {/* 1. Aurora Background */}
      <div className="absolute inset-0 opacity-20 animate-aurora blur-[100px]"></div>
      
      {/* 2. Scanning Line */}
      <div className="scanline-effect"></div>

      {/* 3. Deep Space Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-blue-500/10 rounded-full blur-[180px] animate-blob-ultra"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] bg-purple-500/10 rounded-full blur-[180px] animate-blob-ultra" style={{ animationDelay: '5s' }}></div>

      {/* 4. Floating Tech Elements */}
      {[Cpu, Terminal, Layers, Wind, Activity].map((Icon, i) => (
        <motion.div
          key={`tech-${i}`}
          className="absolute text-blue-500/5"
          initial={{ x: Math.random() * 100 + '%', y: '110%', rotate: 0 }}
          animate={{ y: '-20%', rotate: 360 }}
          transition={{ duration: Math.random() * 30 + 30, repeat: Infinity, ease: "linear", delay: i * 6 }}
        >
          <Icon size={Math.random() * 100 + 50} />
        </motion.div>
      ))}

      {/* 5. Grid Pattern (Subtle) */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
    </div>
  );
};

const RainEffect = ({ type }: { type: 'heart' | 'star' | 'gift' }) => {
  const icons = { heart: '❤️', star: '⭐', gift: '🎁' };
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={`${type}-${i}`}
          className="absolute opacity-30 text-2xl"
          initial={{ top: '-10%', left: Math.random() * 100 + '%' }}
          animate={{ top: '110%', left: (Math.random() * 100) + '%' }}
          transition={{ duration: Math.random() * 5 + 5, repeat: Infinity, ease: "linear", delay: Math.random() * 10 }}
        >
          {icons[type]}
        </motion.div>
      ))}
    </div>
  );
};

const HyperCandle = ({ className }: { className?: string }) => (
  <div className={`flex flex-col items-center group ${className}`}>
    <div className="relative">
      <div className="candle-flame-pro mb-2 group-hover:scale-150 transition-transform duration-500" />
      <div className="absolute -inset-4 bg-orange-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </div>
    <div className="w-8 h-24 bg-gradient-to-b from-white/90 to-slate-400 rounded-t-xl glass-hyper shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 skew-y-12 translate-y-2"></div>
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1.5 h-3 bg-slate-900 rounded-full" />
    </div>
  </div>
);

// --- 3D Hyper Rubik ---

const HyperCubePiece = ({ position, isHighlighted }: { position: [number, number, number], isHighlighted: boolean }) => {
  return (
    <group position={position}>
      <RoundedBox args={[0.95, 0.95, 0.95]} radius={0.08} smoothness={6}>
        <meshPhysicalMaterial 
          color={isHighlighted ? "#00f2fe" : "#111827"}
          emissive={isHighlighted ? "#4facfe" : "#000"}
          emissiveIntensity={isHighlighted ? 4 : 0}
          transparent={true}
          opacity={isHighlighted ? 0.95 : 0.1}
          roughness={0}
          metalness={1}
          reflectivity={1}
          clearcoat={1}
          wireframe={!isHighlighted}
        />
      </RoundedBox>
      {isHighlighted && (
        <mesh>
          <boxGeometry args={[1.1, 1.1, 1.1]} />
          <meshBasicMaterial color="#4facfe" transparent opacity={0.1} />
        </mesh>
      )}
    </group>
  );
};

const HyperRubiksCube = ({ currentMove = '' }: { currentMove?: string }) => {
  const activeGroupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (activeGroupRef.current) {
      const speed = 2;
      const t = state.clock.getElapsedTime();
      if (currentMove.includes('R') || currentMove.includes('L')) {
        activeGroupRef.current.rotation.x = t * speed * (currentMove.includes('L') ? 1 : -1);
      } else if (currentMove.includes('F') || currentMove.includes('B')) {
        activeGroupRef.current.rotation.z = t * speed * (currentMove.includes('B') ? 1 : -1);
      } else if (currentMove.includes('E')) {
        activeGroupRef.current.rotation.y = t * speed;
      }
    }
  });

  const { hp, op } = useMemo(() => {
    const h = [], o = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          let isH = false;
          if (currentMove.includes('R') && x === 1) isH = true;
          else if (currentMove.includes('L') && x === -1) isH = true;
          else if (currentMove.includes('F') && z === 1) isH = true;
          else if (currentMove.includes('B') && z === -1) isH = true;
          else if (currentMove.includes('E') && y === 0) isH = true;
          const p = <HyperCubePiece key={`${x}-${y}-${z}`} position={[x, y, z]} isHighlighted={isH} />;
          isH ? h.push(p) : o.push(p);
        }
      }
    }
    return { hp: h, op: o };
  }, [currentMove]);

  return (
    <group rotation={[0.4, -0.5, 0]}>
      <group>{op}</group>
      <group ref={activeGroupRef}>{hp}</group>
    </group>
  );
};

// --- Modal & Sections ---

const RubikModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const formula = useMemo(() => ['R', 'L', 'F', 'B', 'R', 'L', 'F', 'B', 'R', 'L', 'F', 'B', 'E2'], []);
  const [step, setStep] = useState(0);
  const moveInfo: Record<string, { fa: string, icon: any }> = {
    'R': { fa: 'سمت راست به سمت بالا ⬆️', icon: ChevronRight },
    'L': { fa: 'سمت چپ به سمت پایین ⬇️', icon: ChevronLeft },
    'F': { fa: 'صفحه جلو به سمت راست ↻', icon: Zap },
    'B': { fa: 'صفحه پشت به سمت چپ ↺', icon: Zap },
    'E2': { fa: 'لایه وسط افقی رو ۲ بار بچرخان ⇄', icon: RotateCcw }
  };

  if (!isOpen) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-center justify-center bg-black/98 backdrop-blur-[50px]">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-transparent to-purple-900/20 pointer-events-none"></div>
      <button onClick={onClose} className="fixed top-8 right-8 z-[210] p-4 rounded-full glass-hyper text-white hover:bg-white/10 transition-all hover:scale-110"><X size={32} /></button>
      
      <div className="w-full max-w-7xl p-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center overflow-y-auto max-h-screen lg:max-h-none">
        <div className="h-[50vh] lg:h-[700px] relative neon-glow-card rounded-[3rem] overflow-hidden">
          <Canvas shadows dpr={[1, 2]}>
            <PerspectiveCamera makeDefault position={[0, 0, 8]} />
            <ambientLight intensity={0.2} />
            <pointLight position={[10, 10, 10]} intensity={3} color="#00f2fe" />
            <spotLight position={[-10, 20, 10]} angle={0.3} penumbra={1} intensity={3} color="#4facfe" />
            <Environment preset="night" />
            <Suspense fallback={null}>
              <HyperRubiksCube currentMove={formula[step]} />
              <ContactShadows opacity={0.8} scale={20} blur={3} far={15} color="#000" />
            </Suspense>
            <OrbitControls enableZoom={false} />
          </Canvas>
          <div className="absolute bottom-8 left-8 glass-hyper px-6 py-3 rounded-2xl border-blue-500/30 text-blue-400 font-mono text-lg">STEP {step + 1} OF {formula.length}</div>
        </div>

        <div className="space-y-12 text-right">
          <motion.div initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
            <h2 className="text-6xl md:text-8xl font-black text-hyper-shimmer uppercase tracking-tighter">ALGORITHM</h2>
            <div className="p-12 rounded-[4rem] glass-hyper border-white/10 relative overflow-hidden">
              <div className="text-[10rem] md:text-[15rem] font-black text-white/5 absolute -right-10 -top-20 italic select-none">{formula[step]}</div>
              <div className="relative z-10">
                <div className="text-9xl md:text-[12rem] font-black text-white font-mono tracking-tighter mb-8">{formula[step]}</div>
                <p className="text-4xl md:text-5xl font-bold text-blue-400 mb-4">{moveInfo[formula[step]].fa}</p>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-blue-500" initial={{ width: 0 }} animate={{ width: `${((step + 1) / formula.length) * 100}%` }} transition={{ duration: 0.5 }} />
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex gap-6">
            <button disabled={step === 0} onClick={() => setStep(s => s - 1)} className="flex-1 py-8 rounded-3xl glass-hyper border-white/5 hover:bg-white/5 disabled:opacity-10 text-2xl font-bold flex items-center justify-center gap-4 transition-all"><ChevronRight size={32} /> قبلی</button>
            {step < formula.length - 1 ? (
              <button onClick={() => { setStep(s => s + 1); if(step === formula.length-2) confetti({ particleCount: 200, spread: 120 }); }} className="flex-[2] py-8 rounded-3xl bg-blue-600 hover:bg-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.5)] text-2xl font-black flex items-center justify-center gap-4 transition-all">مرحله بعد <ChevronLeft size={32} /></button>
            ) : (
              <button onClick={onClose} className="flex-[2] py-8 rounded-3xl bg-gradient-to-r from-green-500 to-emerald-600 shadow-[0_0_50px_rgba(16,185,129,0.5)] text-2xl font-black flex items-center justify-center gap-4 animate-pulse">پایان چالش <Trophy size={32} /></button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const FireworkEffect = () => {
  return (
    <div className="fixed inset-x-0 top-0 h-40 pointer-events-none z-[60] overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={`firework-${i}`}
          className="absolute w-1 h-1 bg-white rounded-full"
          initial={{ top: '100%', left: Math.random() * 100 + '%' }}
          animate={{ 
            top: [null, Math.random() * 50 + '%'],
            scale: [1, 2, 0],
            opacity: [1, 1, 0],
            boxShadow: [
              '0 0 0px #fff',
              `0 0 20px ${['#f00', '#0f0', '#00f', '#ff0', '#f0f'][Math.floor(Math.random() * 5)]}`
            ]
          }}
          transition={{ 
            duration: Math.random() * 2 + 1, 
            repeat: Infinity, 
            delay: Math.random() * 5 
          }}
        />
      ))}
    </div>
  );
};

const TopGlowEffect = () => (
  <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_30px_rgba(59,130,246,0.8)] z-[70]"></div>
);

export default function App() {
  const [modal, setModal] = useState(false);
  const { scrollYProgress } = useScroll();
  const scale = useSpring(useTransform(scrollYProgress, [0, 0.2], [1, 0.8]));

  return (
    <div className="min-h-screen bg-black text-white relative">
      <CustomCursor />
      <HyperVisualEffects />
      <RainEffect type="heart" />
      <RainEffect type="star" />
      <RainEffect type="gift" />
      <FireworkEffect />
      <TopGlowEffect />

      {/* Hero Section */}
      <section className="h-screen flex flex-col items-center justify-center text-center px-6 relative z-10 overflow-hidden">
        <motion.div style={{ scale }} className="space-y-12">
          <h1 className="text-8xl md:text-[14rem] font-black leading-none tracking-[calc(-0.05em)]">
            <span className="text-hyper-shimmer block">روز پدر</span>
            <span className="text-white block opacity-90 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">مبارک</span>
          </h1>
        </motion.div>
        <motion.div animate={{ y: [0, 30, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute bottom-16 opacity-30"><ChevronDown size={64} /></motion.div>
      </section>

      {/* Message Section */}
      <section className="py-60 px-6 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="lg:col-span-8 glass-hyper p-12 md:p-24 rounded-[5rem] relative group border-blue-500/20">
            <div className="absolute -top-20 -left-20 opacity-10 group-hover:opacity-20 transition-opacity"><Heart size={300} className="text-red-500" /></div>
            <div className="flex items-center gap-8 mb-16">
              <div className="w-24 h-24 rounded-[2rem] bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 animate-float-complex"><Smile size={48} /></div>
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter italic">از طرف رایبد با 💖💗</h2>
            </div>
            <div className="text-3xl md:text-5xl leading-[1.8] text-slate-200 text-right space-y-12 font-light">
              <p>بابای قهرمانم، این هدیه کوچک با عشق فراوان برای تو ساخته شده.</p>
              <p>تو همیشه با صبوری و دانش‌ت راه رو بهم نشون دادی. ممنونم که بهترین بابای دنیایی.</p>
              <div className="h-1 w-40 bg-blue-600 rounded-full mb-8"></div>
              <p className="text-7xl md:text-8xl font-black text-hyper-shimmer not-italic">خیلی دوستت دارم! ❤️</p>
            </div>
          </motion.div>

          <div className="lg:col-span-4 flex flex-col items-center gap-16">
            <div className="flex justify-center items-end h-60 gap-10">
              <HyperCandle className="scale-90 opacity-40" />
              <HyperCandle className="scale-[1.8] drop-shadow-[0_0_50px_rgba(255,152,0,0.6)]" />
              <HyperCandle className="scale-110 opacity-60" />
            </div>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="text-blue-500/20"><InfinityIcon size={150} /></motion.div>
          </div>
        </div>
      </section>

      {/* Rubik CTA Section */}
      <section className="py-60 px-6 relative z-10">
        <motion.div initial={{ y: 100, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="max-w-5xl mx-auto neon-glow-card">
          <div className="glass-hyper p-20 md:p-32 text-center space-y-16 rounded-[6rem] border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-600/5 animate-pulse"></div>
            <div className="w-40 h-40 mx-auto rounded-[3rem] bg-blue-600/10 flex items-center justify-center border border-blue-600/30 group animate-float-complex"><MousePointer2 className="text-blue-500 group-hover:scale-125 transition-transform" size={80} /></div>
            <h2 className="text-7xl md:text-9xl font-black text-white tracking-tighter uppercase">Rubik's Master</h2>
            <p className="text-2xl md:text-3xl text-slate-400 leading-relaxed max-w-3xl mx-auto font-light">
              بابا، وقتشه مهارتت رو نشون بدی! با فرمول اختصاصی من، یه طرح جادویی روی روبیکت بساز. وارد دنیای سه‌بعدی شو.
            </p>
            <button onClick={() => setModal(true)} className="group relative px-20 py-10 bg-white text-black font-black text-3xl rounded-[2.5rem] overflow-hidden hover:shadow-[0_0_80px_rgba(255,255,255,0.4)] transition-all active:scale-95">
              <span className="relative z-10 flex items-center gap-6">شروع چالش جادویی <Zap size={40} fill="black" /></span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-40 text-center border-t border-white/5 relative z-10 bg-black">
        <div className="flex justify-center gap-12 mb-16 opacity-20">
          <Activity size={32} /> <Wind size={32} /> <Layers size={32} /> <Cpu size={32} />
        </div>
        <p className="text-slate-500 text-xl tracking-[1em] uppercase mb-8">Happy Father's Day 2026</p>
        <div className="text-blue-400/50 font-black text-sm tracking-widest flex items-center justify-center gap-4 uppercase">
          <div className="h-[1px] w-20 bg-blue-400/20"></div>
          Created by Raybod with Ultra Tech
          <div className="h-[1px] w-20 bg-blue-400/20"></div>
        </div>
      </footer>

      <AnimatePresence>
        {modal && <RubikModal isOpen={modal} onClose={() => setModal(false)} />}
      </AnimatePresence>
    </div>
  );
}
