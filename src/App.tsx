import React, { useState, useEffect, useMemo } from 'react';
import { 
  AlertTriangle, 
  Navigation, 
  Activity, 
  History, 
  Settings, 
  Sun, 
  Moon, 
  Vibrate, 
  ShieldCheck,
  Github,
  Database,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

// --- Types ---
interface Incident {
  id: number;
  device_id: number;
  type: string;
  distance: number;
  timestamp: string;
  device_name: string;
  user_name: string;
}

interface Stat {
  type: string;
  count: number;
}

// --- Components ---

const StatusBadge = ({ type }: { type: string }) => {
  const colors = {
    Critical: 'bg-red-500/20 text-red-400 border-red-500/50',
    Warning: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    Clear: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border uppercase tracking-wider ${colors[type as keyof typeof colors] || colors.Clear}`}>
      {type}
    </span>
  );
};

export default function App() {
  const [distance, setDistance] = useState(150);
  const [lightLevel, setLightLevel] = useState(500);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [activeTab, setActiveTab] = useState<'demo' | 'analytics' | 'code'>('demo');
  const [isLogging, setIsLogging] = useState(false);

  // Constants from USIU-A Specs
  const CRITICAL_DISTANCE = 20;
  const WARNING_DISTANCE = 50;
  const DARK_THRESHOLD = 300;

  // Derived States
  const status = useMemo(() => {
    if (distance <= CRITICAL_DISTANCE) return 'Critical';
    if (distance <= WARNING_DISTANCE) return 'Warning';
    return 'Clear';
  }, [distance]);

  const vibrationIntensity = useMemo(() => {
    if (status === 'Critical') return 100;
    if (status === 'Warning') return 60;
    return 0;
  }, [status]);

  const isLedOn = lightLevel < DARK_THRESHOLD;

  // Effects
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [incRes, statRes] = await Promise.all([
        fetch('/api/incidents'),
        fetch('/api/stats')
      ]);
      setIncidents(await incRes.json());
      setStats(await statRes.json());
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  const logIncident = async () => {
    if (status === 'Clear' || isLogging) return;
    setIsLogging(true);
    try {
      await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: status, distance })
      });
      fetchData();
    } finally {
      setTimeout(() => setIsLogging(false), 1000);
    }
  };

  // Trigger log on critical
  useEffect(() => {
    if (status === 'Critical') {
      logIncident();
    }
  }, [status]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-300 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Navigation className="w-5 h-5 text-black" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">SMART CAP-KOFIA</h1>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">USIU-A APT 3090 Prototype</p>
            </div>
          </div>
          
          <nav className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
            {[
              { id: 'demo', icon: Activity, label: 'Simulator' },
              { id: 'analytics', icon: Database, label: '3NF Logs' },
              { id: 'code', icon: Terminal, label: 'Firmware' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'demo' && (
            <motion.div 
              key="demo"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Simulator Controls */}
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Navigation className="w-32 h-32 rotate-45" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-xl font-semibold text-white">Environment Simulator</h2>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 uppercase">
                          <div className={`w-2 h-2 rounded-full ${isLedOn ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'}`} />
                          LED Status: {isLedOn ? 'Active' : 'Standby'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-12">
                      {/* Distance Slider */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Obstacle Distance (cm)</label>
                          <span className="text-3xl font-mono font-bold text-white">{distance}cm</span>
                        </div>
                        <input 
                          type="range" 
                          min="5" 
                          max="200" 
                          value={distance} 
                          onChange={(e) => setDistance(parseInt(e.target.value))}
                          className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                          <span>5cm</span>
                          <span className="text-orange-500/50">20cm (Critical)</span>
                          <span className="text-emerald-500/50">50cm (Warning)</span>
                          <span>200cm</span>
                        </div>
                      </div>

                      {/* Light Slider */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Ambient Light Level (LDR)</label>
                          <div className="flex items-center gap-2 text-white font-mono font-bold">
                            {lightLevel < DARK_THRESHOLD ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-yellow-400" />}
                            {lightLevel}
                          </div>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="1023" 
                          value={lightLevel} 
                          onChange={(e) => setLightLevel(parseInt(e.target.value))}
                          className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Haptic Visualization */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center">
                    <div className="relative">
                      <motion.div 
                        animate={status !== 'Clear' ? { scale: [1, 1.1, 1], rotate: [0, 2, -2, 0] } : {}}
                        transition={{ repeat: Infinity, duration: status === 'Critical' ? 0.2 : 0.5 }}
                        className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 ${
                          status === 'Critical' ? 'border-red-500 text-red-500 bg-red-500/10' :
                          status === 'Warning' ? 'border-orange-500 text-orange-500 bg-orange-500/10' :
                          'border-zinc-800 text-zinc-600'
                        }`}
                      >
                        <Vibrate className="w-10 h-10" />
                      </motion.div>
                      {vibrationIntensity > 0 && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1.2 }}
                          className="absolute -top-2 -right-2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded-md"
                        >
                          {vibrationIntensity}%
                        </motion.div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-widest">Haptic Intensity</h3>
                      <p className="text-xs text-zinc-500 mt-1">PWM Output based on proximity</p>
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-colors duration-500 ${
                      isLedOn ? 'border-emerald-500 bg-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]' : 'border-zinc-800'
                    }`}>
                      <Sun className={`w-10 h-10 transition-colors duration-500 ${isLedOn ? 'text-emerald-400' : 'text-zinc-800'}`} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-widest">Safety LED</h3>
                      <p className="text-xs text-zinc-500 mt-1">Auto-trigger in dark environments</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar: Real-time Feed */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 h-full flex flex-col">
                  <div className="flex items-center gap-2 mb-6">
                    <History className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest">Live Incident Log</h3>
                  </div>
                  
                  <div className="flex-1 space-y-4 overflow-y-auto max-h-[500px] pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
                    {incidents.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                        <ShieldCheck className="w-12 h-12 mb-4" />
                        <p className="text-xs font-mono uppercase">No incidents logged</p>
                      </div>
                    ) : (
                      incidents.map((inc) => (
                        <div key={inc.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-3">
                          <div className="flex justify-between items-start">
                            <StatusBadge type={inc.type} />
                            <span className="text-[10px] font-mono text-zinc-500">
                              {new Date(inc.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-xs font-bold text-white">{inc.device_name}</p>
                              <p className="text-[10px] text-zinc-500 font-mono">{inc.user_name}</p>
                            </div>
                            <p className="text-lg font-mono font-bold text-emerald-500">{inc.distance}cm</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div 
              key="analytics"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {['Critical', 'Warning', 'Total'].map((label) => {
                  const count = label === 'Total' 
                    ? stats.reduce((acc, s) => acc + s.count, 0)
                    : stats.find(s => s.type === label)?.count || 0;
                  return (
                    <div key={label} className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6">
                      <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">{label} Incidents</p>
                      <p className="text-4xl font-bold text-white tracking-tight">{count}</p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                <h3 className="text-lg font-bold text-white mb-8 uppercase tracking-widest">Incident Distribution</h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis 
                        dataKey="type" 
                        stroke="#71717a" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="#71717a" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ color: '#10b981' }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                        {stats.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.type === 'Critical' ? '#ef4444' : '#f97316'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'code' && (
            <motion.div 
              key="code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="space-y-6">
                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Github className="w-6 h-6 text-white" />
                    <h3 className="text-lg font-bold text-white uppercase tracking-widest">GitHub Deployment</h3>
                  </div>
                  <div className="space-y-4 text-sm text-zinc-400 leading-relaxed">
                    <p>To upload your project to GitHub directly from your terminal:</p>
                    <div className="bg-black rounded-xl p-4 font-mono text-xs text-emerald-500 space-y-2 overflow-x-auto">
                      <p>git init</p>
                      <p>git add .</p>
                      <p>git commit -m "Initial Smart Cap Prototype"</p>
                      <p>git branch -M main</p>
                      <p>git remote add origin https://github.com/YOUR_USERNAME/smart-cap-kofia.git</p>
                      <p>git push -u origin main</p>
                    </div>
                    <div className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 mt-6">
                      <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-emerald-400">
                        <strong>Pro Tip:</strong> Include a <code>README.md</code> with your USIU-A documentation to make your project stand out to recruiters and supervisors.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Terminal className="w-6 h-6 text-white" />
                    <h3 className="text-lg font-bold text-white uppercase tracking-widest">Enhanced Firmware</h3>
                  </div>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(ENHANCED_ARDUINO_CODE);
                      alert("Code copied to clipboard!");
                    }}
                    className="text-[10px] font-bold bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full border border-white/10 transition-colors"
                  >
                    COPY CODE
                  </button>
                </div>
                <pre className="bg-black rounded-2xl p-6 font-mono text-[10px] text-zinc-500 overflow-y-auto max-h-[600px] scrollbar-thin scrollbar-thumb-zinc-800 leading-relaxed">
                  {ENHANCED_ARDUINO_CODE}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <p className="text-xs font-bold text-white uppercase tracking-widest">Smart Cap-Kofia</p>
            <p className="text-[10px] text-zinc-500 mt-1">Developed for USIU-A APT 3090 • 2024</p>
          </div>
          <div className="flex gap-8">
            <a href="#" className="text-[10px] font-mono text-zinc-500 hover:text-emerald-500 transition-colors uppercase tracking-widest">Documentation</a>
            <a href="#" className="text-[10px] font-mono text-zinc-500 hover:text-emerald-500 transition-colors uppercase tracking-widest">Research Paper</a>
            <a href="#" className="text-[10px] font-mono text-zinc-500 hover:text-emerald-500 transition-colors uppercase tracking-widest">Hardware Specs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const ENHANCED_ARDUINO_CODE = `/**
 * Smart Cap-Kofia Firmware V1.1
 * Adhering to USIU-A APT 3090 Design Specifications
 * Enhanced with Non-Blocking Logic & Robust Logging
 */

#include <Arduino.h>

// --- Pin Definitions ---
const int TRIG_PIN = 9;
const int ECHO_PIN = 10;
const int MOTOR_PIN = 11; // PWM for Haptic Feedback
const int LDR_PIN = A0;
const int LED_PIN = 13;   // Safety Visibility LED

// --- Thresholds (USIU-A Requirements) ---
const int MAX_DISTANCE = 200;      // cm
const int WARNING_DISTANCE = 50;   // cm
const int CRITICAL_DISTANCE = 20;  // cm
const int DARK_THRESHOLD = 300;    // LDR Value

// --- State Variables ---
unsigned long lastLogTime = 0;
const int LOG_INTERVAL = 2000; // Log critical incidents max every 2s

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(MOTOR_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  
  Serial.println("SYSTEM_INIT: Smart Cap-Kofia Active");
}

void loop() {
  float distance = readDistance();
  int lightLevel = analogRead(LDR_PIN);

  // 1. Haptic Feedback Logic (PWM Hierarchy)
  if (distance > 0 && distance <= CRITICAL_DISTANCE) {
    analogWrite(MOTOR_PIN, 255); // Max Intensity
    handleLogging("Critical", distance);
  } 
  else if (distance > CRITICAL_DISTANCE && distance <= WARNING_DISTANCE) {
    // Linear scaling for warning zone
    int intensity = map(distance, WARNING_DISTANCE, CRITICAL_DISTANCE, 100, 200);
    analogWrite(MOTOR_PIN, intensity);
  } 
  else {
    analogWrite(MOTOR_PIN, 0); // Clear Path
  }

  // 2. Ambient Light Logic
  if (lightLevel < DARK_THRESHOLD) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }

  delay(50); // High responsiveness (<100ms requirement)
}

float readDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout
  if (duration == 0) return 999; // No obstacle
  
  return (duration * 0.0343) / 2;
}

void handleLogging(String type, float dist) {
  if (millis() - lastLogTime > LOG_INTERVAL) {
    // Structured format for 3NF Database Integration
    Serial.print("INCIDENT_LOG: ");
    Serial.print(type);
    Serial.print(" | Distance: ");
    Serial.print(dist);
    Serial.print(" | Timestamp: ");
    Serial.println(millis());
    
    lastLogTime = millis();
  }
}
`;
