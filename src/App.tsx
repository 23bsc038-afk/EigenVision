import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { 
  Upload, 
  Camera, 
  Brain, 
  BarChart3, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw,
  User,
  Zap,
  ChevronRight,
  Eye,
  EyeOff,
  Binary
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { useDropzone } from "react-dropzone";

// --- Components ---

const TabButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-6 py-4 text-sm font-semibold transition-all duration-300 relative group outline-none w-full ${
      active 
        ? "text-white" 
        : "text-slate-500 hover:text-slate-300"
    }`}
  >
    <motion.div
      animate={active ? { x: 4 } : { x: 0 }}
      className="relative z-10 flex items-center gap-3"
    >
      <Icon size={18} className={active ? "text-violet-500" : "group-hover:text-slate-400 transition-colors"} />
      <span>{label}</span>
    </motion.div>
    {active && (
      <motion.div 
        layoutId="activeTab"
        className="absolute inset-y-2 left-2 right-2 bg-violet-500/10 border border-violet-500/20 rounded-2xl z-0"
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      />
    )}
  </button>
);

const Card = ({ children, title, subtitle, className = "", delay = 0 }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    className={`glass-card overflow-hidden group/card ${className}`}
  >
    {(title || subtitle) && (
      <div className="px-8 py-6 border-b border-white/5 bg-white/[0.01] relative">
        {title && <h3 className="text-sm font-bold tracking-tight text-white flex items-center gap-2 relative z-10">
          {title}
        </h3>}
        {subtitle && <p className="text-xs text-slate-500 mt-1 font-semibold relative z-10">{subtitle}</p>}
      </div>
    )}
    <div className="p-8 relative z-10">{children}</div>
  </motion.div>
);

// --- Sub-Views ---

function TrainingView({ onTrained }: { onTrained: () => void }) {
  const [files, setFiles] = useState<any[]>([]);
  const [training, setTraining] = useState(false);
  const [status, setStatus] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setFiles(prev => [...prev, { name: file.name.split(".")[0], data: reader.result, file }]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] } 
  });

  const handleTrain = async () => {
    if (files.length < 2) return;
    setTraining(true);
    setStatus("Processing neural patterns...");
    try {
      await axios.post("/api/train", { images: files.map(f => ({ name: f.name, data: f.data })) });
      setStatus("Neural engine synchronized.");
      onTrained();
    } catch (err) {
      setStatus("Synchronization failed.");
      console.error(err);
    } finally {
      setTraining(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card title="Neural Dataset Input" subtitle="Feed the system with high-fidelity facial data" delay={0.1}>
            <div 
              {...getRootProps()} 
              className={`border border-dashed p-16 text-center transition-all duration-500 group relative overflow-hidden rounded-3xl ${
                isDragActive 
                  ? "bg-violet-500/5 border-violet-500/30" 
                  : "border-white/5 hover:bg-white/[0.02] hover:border-white/10"
              }`}
            >
              <input {...getRootProps().onKeyDown ? {} : getInputProps()} />
              <div className="flex flex-col items-center gap-6">
                <motion.div 
                  animate={isDragActive ? { scale: 1.1 } : {}}
                  className="w-20 h-20 bg-violet-500/10 rounded-3xl flex items-center justify-center text-violet-500 border border-violet-500/20 group-hover:border-violet-500/40 transition-all"
                >
                  <Upload size={32} />
                </motion.div>
                <div>
                  <p className="text-white text-lg font-bold tracking-tight">Initialize Data Stream</p>
                  <p className="text-slate-500 text-sm mt-1 font-semibold">Drag & drop neural patterns or click to browse</p>
                </div>
              </div>
            </div>

            {files.length > 0 && (
              <div className="mt-12">
                <div className="flex justify-between items-end mb-6 border-b border-white/5 pb-4">
                  <div>
                    <h4 className="font-bold text-white text-base tracking-tight">Active Buffer</h4>
                    <p className="text-xs text-violet-500 mt-1 font-semibold">{files.length} Nodes Loaded</p>
                  </div>
                  <button 
                    onClick={() => setFiles([])} 
                    className="text-xs font-bold text-slate-500 hover:text-rose-500 transition-colors"
                  >
                    Purge Buffer
                  </button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
                  <AnimatePresence>
                    {files.map((f, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative group aspect-square overflow-hidden rounded-2xl border border-white/5 bg-slate-900"
                      >
                        <img src={f.data} className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" />
                        <div className="absolute inset-0 border-2 border-violet-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-8">
          <Card title="Engine Config" subtitle="Neural Processing Parameters" delay={0.2}>
            <div className="space-y-6">
              <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl relative overflow-hidden group">
                <p className="text-xs font-bold text-slate-500 mb-4">Algorithm Core</p>
                <div className="flex items-center gap-4 text-white font-bold text-sm">
                  <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center text-violet-500 border border-violet-500/10">
                    <Zap size={20} />
                  </div>
                  Eigenface PCA v6.0
                </div>
              </div>
              
              <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl relative overflow-hidden group">
                <p className="text-xs font-bold text-slate-500 mb-4">Resolution Matrix</p>
                <div className="flex items-center gap-4 text-white font-bold text-sm">
                  <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center text-violet-500 border border-violet-500/10">
                    <BarChart3 size={20} />
                  </div>
                  100x100px (10k Dim)
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={files.length < 2 || training}
                onClick={handleTrain}
                className={`w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-3 ${
                  files.length < 2 || training 
                    ? "bg-slate-800 text-slate-600 cursor-not-allowed border border-white/5" 
                    : "bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-600"
                }`}
              >
                {training ? <RefreshCw className="animate-spin" size={18} /> : <Brain size={18} />}
                {training ? "Processing..." : "Sync Engine"}
              </motion.button>
              
              {status && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`text-center p-4 text-xs font-bold rounded-2xl border ${
                    status.includes("failed") 
                      ? "text-rose-500 border-rose-500/20 bg-rose-500/5" 
                      : "text-violet-500 border-violet-500/20 bg-violet-500/5"
                  }`}
                >
                  {status}
                </motion.div>
              )}
            </div>
          </Card>

          <Card title="System Protocol" delay={0.3}>
            <ul className="space-y-6 text-xs text-slate-500 font-bold uppercase tracking-wider">
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-500 shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <p className="leading-relaxed">Upload high-contrast facial captures for optimal node generation.</p>
              </li>
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-500 shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <p className="leading-relaxed">Minimum of 2 unique subjects required for covariance matrix calculation.</p>
              </li>
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-500 shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <p className="leading-relaxed">Engine will automatically derive Mean Face and Eigenvectors.</p>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}

function RecognitionView({ isTrained }: { isTrained: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [result, setResult] = useState<any>(null);
  const [recognizing, setRecognizing] = useState(false);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [faceBox, setFaceBox] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera error", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Permission denied. Please allow camera access in your browser settings.");
      } else {
        setCameraError("Failed to access camera. Please ensure it is connected and not in use by another app.");
      }
    }
  };

  const takeSnapshot = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const context = canvasRef.current.getContext("2d");
    if (context) {
      context.drawImage(videoRef.current, 0, 0, 300, 300);
      const dataUrl = canvasRef.current.toDataURL("image/png");
      setSnapshot(dataUrl);
      setIsScanning(true);

      // Simulate a brief scanning delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));

      // Try native FaceDetector API (available in Chrome)
      try {
        if ('FaceDetector' in window) {
          const faceDetector = new (window as any).FaceDetector();
          const faces = await faceDetector.detect(canvasRef.current);
          if (faces.length > 0) {
            const { x, y, width, height } = faces[0].boundingBox;
            setFaceBox({
              top: `${(y / 300) * 100}%`,
              left: `${(x / 300) * 100}%`,
              width: `${(width / 300) * 100}%`,
              height: `${(height / 300) * 100}%`
            });
            setIsScanning(false);
            return;
          }
        }
      } catch (e) {
        console.warn("Native FaceDetector failed", e);
      }

      // Fallback to center box if detection fails or is unsupported
      setFaceBox({
        top: "20%",
        left: "20%",
        width: "60%",
        height: "60%"
      });
      setIsScanning(false);
    }
  };

  const identifySnapshot = async () => {
    if (!snapshot) return;
    setRecognizing(true);
    
    try {
      const res = await axios.post("/api/recognize", { image: snapshot });
      setResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setRecognizing(false);
    }
  };

  useEffect(() => {
    if (isTrained) startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [isTrained]);

  if (!isTrained) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-slate-700 mb-8 border border-white/10"
        >
          <AlertCircle size={48} />
        </motion.div>
        <h2 className="text-3xl font-black text-white mb-3 tracking-tighter">ENGINE OFFLINE</h2>
        <p className="text-slate-500 max-w-md font-medium">Neural patterns must be synchronized before recognition protocols can be initialized.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-8"
    >
      <Card title="Neural Capture" subtitle="Live stream from primary optical sensor" delay={0.1}>
        <div className="relative aspect-video overflow-hidden bg-slate-950 rounded-2xl border border-white/5 group/camera">
          <div className="absolute inset-0 tech-grid-bg opacity-20 pointer-events-none" />
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className={`w-full h-full object-cover opacity-40 transition-opacity duration-1000 group-hover/camera:opacity-60 ${snapshot ? 'hidden' : 'block'}`} 
          />
          {snapshot && <img src={snapshot} className="w-full h-full object-cover opacity-90" />}
          <canvas ref={canvasRef} width={300} height={300} className="hidden" />
          
          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-8 text-center z-40">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mb-6 border border-rose-500/20">
                <AlertCircle size={32} />
              </div>
              <h4 className="text-white font-bold mb-2">Camera Access Restricted</h4>
              <p className="text-slate-500 text-sm mb-8 max-w-xs">{cameraError}</p>
              <button 
                onClick={startCamera}
                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-sm font-bold transition-all"
              >
                Retry Connection
              </button>
            </div>
          )}

          {isScanning && (
            <motion.div 
              initial={{ top: 0 }}
              animate={{ top: "100%" }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-px bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,1)] z-20"
            />
          )}

          {snapshot && faceBox && !isScanning && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute border border-violet-500 rounded-2xl z-20"
              style={faceBox}
            >
              <div className="absolute -top-6 left-0 bg-violet-500 text-white text-[10px] px-2 py-0.5 rounded-lg font-bold tracking-tight whitespace-nowrap">
                NODE DETECTED
              </div>
            </motion.div>
          )}

          <div className="absolute bottom-6 left-6 right-6 flex gap-3 z-30">
            {!snapshot ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={takeSnapshot}
                className="flex-1 py-4 bg-violet-500 text-white font-bold tracking-tight text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20"
              >
                <Camera size={18} />
                Capture Node
              </motion.button>
            ) : (
              <>
                <motion.button
                  whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSnapshot(null);
                    setResult(null);
                    setFaceBox(null);
                  }}
                  disabled={recognizing}
                  className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold tracking-tight text-sm rounded-2xl transition-all disabled:opacity-50"
                >
                  Reset
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={identifySnapshot}
                  disabled={recognizing}
                  className="flex-1 py-4 bg-violet-500 text-white font-bold tracking-tight text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50"
                >
                  {recognizing ? <RefreshCw className="animate-spin" size={18} /> : <Brain size={18} />}
                  {recognizing ? "Analyzing..." : "Identify"}
                </motion.button>
              </>
            )}
          </div>
        </div>
      </Card>

      <div className="space-y-8">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.9, x: 20 }} 
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -20 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <Card title="Neural Analysis" subtitle="Pattern matching results from PCA core" delay={0}>
                <div className="flex items-center gap-10 mb-12">
                <div className={`w-32 h-32 rounded-3xl flex items-center justify-center text-white relative group overflow-hidden border ${
                  result.match === "Unknown" || result.match === "Non-Face Detected" ? "bg-slate-900 border-white/5" : "bg-violet-500/5 border-violet-500 shadow-[0_0_40px_rgba(139,92,246,0.1)]"
                }`}>
                  <User size={64} strokeWidth={1} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-500 mb-2">Subject Identity</p>
                  <h3 className="text-4xl font-bold text-white tracking-tight mb-4">{result.match}</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-bold text-violet-500">
                      <span>Confidence Level</span>
                      <span>{Math.round(result.confidence)}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.confidence}%` }}
                        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.5)]" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-12">
                <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl group/stat">
                  <p className="text-xs font-bold text-slate-500 mb-2 group-hover/stat:text-violet-500 transition-colors">Euclidean Dist</p>
                  <p className="text-3xl font-mono font-bold text-white">{result.distance.toFixed(2)}</p>
                </div>
                <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl group/stat">
                  <p className="text-xs font-bold text-slate-500 mb-2 group-hover/stat:text-violet-500 transition-colors">Recon. Error</p>
                  <p className="text-3xl font-mono font-bold text-slate-500">{result.reconstructionError?.toFixed(2) || "N/A"}</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <p className="text-xs font-bold text-slate-500 mb-8">Projection Vector (Eigen-Coefficients)</p>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.projection.map((val: number, i: number) => ({ name: `EF${i+1}`, val }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontWeight: 700 }} />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: 'rgba(139,92,246,0.02)' }}
                      contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }}
                      itemStyle={{ color: '#8b5cf6', fontWeight: '700', fontSize: '10px' }}
                    />
                    <Bar dataKey="val" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div 
            key="placeholder"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <Card className="h-full border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-center p-16" delay={0}>
              <motion.div 
                animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-slate-600 mb-6 border border-white/5 shadow-inner"
              >
                <Brain size={40} />
              </motion.div>
              <h3 className="text-white font-bold text-lg mb-2 uppercase tracking-widest">Awaiting Neural Input</h3>
              <p className="text-slate-500 text-sm max-w-xs font-medium leading-relaxed">Initialize the optical sensor and capture a subject node to begin PCA decomposition.</p>
            </Card>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function VisualizationView({ isTrained }: { isTrained: boolean }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isTrained) {
      setLoading(true);
      axios.get("/api/eigenfaces")
        .then(res => setData(res.data))
        .finally(() => setLoading(false));
    }
  }, [isTrained]);

  if (!isTrained) return (
    <Card className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-24 h-24 bg-white/[0.02] border border-white/5 rounded-3xl flex items-center justify-center text-slate-700 mb-10">
        <EyeOff size={40} />
      </div>
      <h3 className="text-xl font-bold text-white tracking-tight mb-4">Visualizer Offline</h3>
      <p className="text-slate-500 text-sm font-semibold max-w-xs">Initialize neural sync to generate principal components</p>
    </Card>
  );

  if (loading || !data) return (
    <Card className="flex flex-col items-center justify-center py-32 text-center">
      <RefreshCw className="animate-spin text-violet-500 mb-8" size={40} />
      <p className="text-sm font-bold text-slate-500">Reconstructing Eigen-Matrix...</p>
    </Card>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <Card title="The Mean Face (μ)" subtitle="The average of all training images" className="lg:col-span-1" delay={0.1}>
          <div className="aspect-square bg-slate-950 border border-white/5 relative group overflow-hidden rounded-2xl">
            <img src={data.meanFace} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 opacity-60 group-hover:opacity-100" />
            <div className="absolute inset-0 border-2 border-violet-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </div>
          <p className="mt-8 text-xs text-slate-500 leading-relaxed font-semibold">
            This represents the common features shared across all faces in your dataset. PCA centers the data by subtracting this from every image.
          </p>
        </Card>

        <Card title="Top Eigenfaces (u_i)" subtitle="Principal components of the face space" className="lg:col-span-3" delay={0.2}>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {data.eigenfaces.map((ef: string, i: number) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="space-y-4"
              >
                <div className="aspect-square bg-slate-950 border border-white/5 relative group overflow-hidden rounded-2xl">
                  <img src={ef} className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" />
                  <div className="absolute inset-0 border-2 border-violet-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
                <p className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">Node {i+1}</p>
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-12 p-10 bg-violet-500/5 border border-violet-500/10 rounded-3xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Zap size={100} className="text-violet-500" />
            </div>
            <h4 className="text-sm font-bold text-violet-500 mb-6 flex items-center gap-4 tracking-tight">
              <Zap size={20} />
              Dimensionality Reduction
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold max-w-2xl">
              These are the eigenvectors of the covariance matrix. Each eigenface captures a specific "direction" of variance in the dataset—like lighting, face shape, or features. Any face can be reconstructed as a weighted sum of these images.
            </p>
          </motion.div>
        </Card>
      </div>
    </motion.div>
  );
}

function MathView() {
  const steps = [
    {
      title: "1. Image Vectorization",
      content: "An image of size 100 x 100 is treated as a vector x in R^10,000. A dataset of N images forms a matrix A = [x1, x2, ..., xN]."
    },
    {
      title: "2. Data Centering",
      content: "We compute the mean face μ = (1/N) Σ xi and subtract it from each image to get the centered data: Φi = xi - μ"
    },
    {
      title: "3. The Covariance Trick",
      content: "The covariance matrix C = Φ Φ^T is 10,000 x 10,000, which is too large to solve. Instead, we solve the eigenvalues of L = Φ^T Φ (an N x N matrix). If v is an eigenvector of L, then u = Φ v is an eigenvector of C."
    },
    {
      title: "4. Recognition via Projection",
      content: "A new face x is projected into \"face space\" by computing weights wi = ui^T (x - μ). Recognition is performed by finding the training image whose weights w_train minimize the Euclidean distance: d = ||w - w_train||"
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-5xl mx-auto space-y-12"
    >
      <Card title="The Mathematics of Eigenfaces" subtitle="Theoretical framework of the PCA algorithm" delay={0.1}>
        <div className="space-y-12">
          {steps.map((step, i) => (
            <motion.section 
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="relative pl-12 border-l border-white/5"
            >
              <div className="absolute -left-[3px] top-0 w-[6px] h-[6px] bg-violet-500 shadow-[0_0_15px_rgba(139,92,246,1)]" />
              <h3 className="text-base font-bold text-white mb-4 tracking-tight flex items-center gap-5">
                <span className="text-violet-500/30 font-mono text-xs">0{i+1}</span>
                {step.title}
              </h3>
              <p className="text-slate-500 leading-relaxed font-semibold text-xs">
                {step.content}
              </p>
            </motion.section>
          ))}
        </div>
      </Card>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex items-center gap-10 p-10 bg-violet-500/5 border border-violet-500/10 rounded-3xl relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
          <Info size={120} className="text-violet-500" />
        </div>
        <div className="w-16 h-16 bg-violet-500/10 flex items-center justify-center text-violet-500 shrink-0 border border-violet-500/20 rounded-2xl">
          <Info size={32} />
        </div>
        <p className="text-xs text-slate-500 italic font-semibold leading-relaxed relative z-10 max-w-3xl">
          "The eigenface approach provides a way to represent faces that is both efficient and captures the essential features for recognition."
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("train");
  const [modelInfo, setModelInfo] = useState<any>(null);

  const fetchModelInfo = async () => {
    try {
      const res = await axios.get("/api/model-info");
      setModelInfo(res.data);
    } catch (err) {
      console.error("Failed to fetch model info", err);
    }
  };

  useEffect(() => {
    fetchModelInfo();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-400 font-sans selection:bg-violet-500/30 flex">
      {/* Sidebar Navigation */}
      <aside className="w-72 border-r border-white/5 bg-slate-950 sticky top-0 h-screen flex flex-col z-50">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-4">
            <motion.div 
              whileHover={{ rotate: 90 }}
              className="w-10 h-10 bg-violet-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-violet-500/20"
            >
              <Brain size={24} />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">Eigen<span className="text-violet-500">Vision</span></h1>
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-600 mt-0.5">Neural PCA v6.0</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 py-8 px-4 space-y-1">
          <TabButton active={activeTab === "train"} onClick={() => setActiveTab("train")} icon={Upload} label="Training Core" />
          <TabButton active={activeTab === "recognize"} onClick={() => setActiveTab("recognize")} icon={Camera} label="Recognition" />
          <TabButton active={activeTab === "visualize"} onClick={() => setActiveTab("visualize")} icon={Eye} label="Visualization" />
          <TabButton active={activeTab === "math"} onClick={() => setActiveTab("math")} icon={Binary} label="Mathematics" />
        </nav>

        <div className="p-8 border-t border-white/5">
          {modelInfo?.isTrained ? (
            <div className="flex items-center gap-3 text-emerald-500">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold">System Online</span>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-slate-600">
              <div className="w-2 h-2 bg-slate-600 rounded-full" />
              <span className="text-xs font-bold">Awaiting Sync</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-950/50">
        <header className="h-20 border-b border-white/5 bg-slate-950/50 backdrop-blur-3xl flex items-center px-10 justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              {activeTab === "train" && "Neural Dataset Synchronization"}
              {activeTab === "recognize" && "Optical Pattern Recognition"}
              {activeTab === "visualize" && "Principal Component Analysis"}
              {activeTab === "math" && "Theoretical Framework"}
            </h2>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Active Nodes</p>
              <p className="text-base font-mono font-bold text-white">{modelInfo?.numPeople || 0}</p>
            </div>
            <div className="w-px h-8 bg-white/5" />
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Engine Status</p>
              <p className={`text-base font-mono font-bold ${modelInfo?.isTrained ? 'text-violet-500' : 'text-slate-600'}`}>
                {modelInfo?.isTrained ? 'READY' : 'IDLE'}
              </p>
            </div>
          </div>
        </header>

        <div className="p-10 max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === "train" && <TrainingView key="train" onTrained={fetchModelInfo} />}
            {activeTab === "recognize" && <RecognitionView key="recognize" isTrained={modelInfo?.isTrained} />}
            {activeTab === "visualize" && <VisualizationView key="visualize" isTrained={modelInfo?.isTrained} />}
            {activeTab === "math" && <MathView key="math" />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
