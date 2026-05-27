import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { 
  User, 
  Lock, 
  Heart, 
  Activity, 
  Brain, 
  Shield, 
  Zap,
  Monitor,
  Cpu,
  Wifi,
  Database,
  Sun,
  Moon,
  Music,
  Users,
  GitBranch,
  Radio
} from 'lucide-react';

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const { login } = useAuth();

  // Generate particles
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(credentials);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className={`min-h-screen relative overflow-hidden ${darkMode ? 'bg-slate-950' : 'bg-gray-100'}`}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Background */}
        <div className={`absolute inset-0 ${darkMode ? 'bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950' : 'bg-gradient-to-br from-gray-100 via-purple-100 to-gray-100'}`}></div>
        
        {/* Synchronization Waves - Orchestra Metaphor */}
        <svg className="absolute inset-0 w-full h-full opacity-30 wave-animation" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="syncWave1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6"/>
              <stop offset="50%" stopColor="#06b6d4"/>
              <stop offset="100%" stopColor="#8b5cf6"/>
            </linearGradient>
            <linearGradient id="syncWave2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4"/>
              <stop offset="50%" stopColor="#8b5cf6"/>
              <stop offset="100%" stopColor="#06b6d4"/>
            </linearGradient>
          </defs>
          {/* Primary Synchronization Wave */}
          <path d="M 0 300 Q 150 250 300 300 T 600 300 Q 750 250 900 300 T 1200 300 Q 1350 250 1500 300 T 1800 300 Q 1950 250 2100 300 T 2400 300" 
                stroke="url(#syncWave1)" strokeWidth="3" fill="none" className="animate-pulse"/>
          {/* Secondary Synchronization Wave */}
          <path d="M 0 350 Q 150 400 300 350 T 600 350 Q 750 400 900 350 T 1200 350 Q 1350 400 1500 350 T 1800 350 Q 1950 400 2100 350 T 2400 350" 
                stroke="url(#syncWave2)" strokeWidth="2" fill="none" className="animate-pulse" style={{ animationDelay: '0.3s' }}/>
          {/* Tertiary Synchronization Wave */}
          <path d="M 0 400 Q 150 350 300 400 T 600 400 Q 750 350 900 400 T 1200 400 Q 1350 350 1500 400 T 1800 400 Q 1950 350 2100 400 T 2400 400" 
                stroke="url(#syncWave1)" strokeWidth="1.5" fill="none" className="animate-pulse" style={{ animationDelay: '0.6s' }}/>
        </svg>

        {/* Heart Pulse Waves - Medical Rhythm */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pulseGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444"/>
              <stop offset="50%" stopColor="#f97316"/>
              <stop offset="100%" stopColor="#ef4444"/>
            </linearGradient>
          </defs>
          <path d="M 0 500 L 100 500 L 120 480 L 140 520 L 160 470 L 180 530 L 200 500 L 300 500 L 320 480 L 340 520 L 360 470 L 380 530 L 400 500 L 500 500 L 520 480 L 540 520 L 560 470 L 580 530 L 600 500 L 700 500 L 720 480 L 740 520 L 760 470 L 780 530 L 800 500 L 900 500 L 920 480 L 940 520 L 960 470 L 980 530 L 1000 500 L 1100 500 L 1120 480 L 1140 520 L 1160 470 L 1180 530 L 1200 500 L 1300 500 L 1320 480 L 1340 520 L 1360 470 L 1380 530 L 1400 500 L 1500 500 L 1520 480 L 1540 520 L 1560 470 L 1580 530 L 1600 500 L 1700 500 L 1720 480 L 1740 520 L 1760 470 L 1780 530 L 1800 500 L 1900 500 L 1920 480 L 1940 520 L 1960 470 L 1980 530 L 2000 500 L 2100 500 L 2120 480 L 2140 520 L 2160 470 L 2180 530 L 2200 500 L 2300 500 L 2320 480 L 2340 520 L 2360 470 L 2380 530 L 2400 500" 
                stroke="url(#pulseGradient)" strokeWidth="2" fill="none" className="animate-pulse"/>
        </svg>

        {/* Floating Particles - Musical Notes */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute particle"
            style={{
              left: `${particle.x}%`,
              width: particle.size,
              height: particle.size,
              background: darkMode ? 'rgba(139, 92, 246, 0.6)' : 'rgba(139, 92, 246, 0.4)',
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`
            }}
          />
        ))}

        {/* Digital Grid - Musical Staff */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="staff" width="100" height="20" patternUnits="userSpaceOnUse">
                <line x1="0" y1="4" x2="100" y2="4" stroke={darkMode ? '#8b5cf6' : '#06b6d4'} strokeWidth="0.5"/>
                <line x1="0" y1="8" x2="100" y2="8" stroke={darkMode ? '#8b5cf6' : '#06b6d4'} strokeWidth="0.5"/>
                <line x1="0" y1="12" x2="100" y2="12" stroke={darkMode ? '#8b5cf6' : '#06b6d4'} strokeWidth="0.5"/>
                <line x1="0" y1="16" x2="100" y2="16" stroke={darkMode ? '#8b5cf6' : '#06b6d4'} strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#staff)" />
          </svg>
        </div>

        {/* Glowing Orbs - Musical Instruments Glow */}
        <motion.div 
          className="absolute top-20 left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Panel - Orchestra Metaphor */}
          <motion.div 
            className="hidden lg:block space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Logo - Conductor */}
            <motion.div 
              className="flex items-center gap-6 mb-12"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="relative">
                <motion.div 
                  className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center neon-border"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Music className="w-10 h-10 text-white" />
                </motion.div>
                <motion.div 
                  className="absolute -top-3 -right-3 w-5 h-5 bg-cyan-400 rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                {/* Conductor Baton */}
                <motion.div 
                  className="absolute -bottom-2 -right-2 w-12 h-1 bg-gradient-to-r from-cyan-400 to-purple-400 transform rotate-45"
                  animate={{ rotate: [45, 60, 45] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <div>
                <h1 className="text-4xl font-bold neon-text mb-2" style={{ color: darkMode ? '#06b6d4' : '#8b5cf6' }}>
                  La Orquesta Médica
                </h1>
                <h2 className="text-2xl font-semibold text-purple-400 mb-2">
                  Sincronizada
                </h2>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  IA como Director de Orquesta
                </p>
              </div>
            </motion.div>

            {/* Medical Stats Cards - Musical Instruments */}
            <div className="grid grid-cols-3 gap-4">
              <motion.div 
                className="glass-card-dark rounded-2xl p-4 float-animation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{ animationDelay: '0s' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="w-5 h-5 text-red-400" />
                  <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>PA</span>
                </div>
                <motion.div 
                  className="text-2xl font-bold text-cyan-400"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  120/80
                </motion.div>
                <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>mmHg</div>
              </motion.div>

              <motion.div 
                className="glass-card-dark rounded-2xl p-4 float-animation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                style={{ animationDelay: '0.5s' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-green-400" />
                  <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>SpO2</span>
                </div>
                <motion.div 
                  className="text-2xl font-bold text-purple-400"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                >
                  98%
                </motion.div>
                <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>Saturación</div>
              </motion.div>

              <motion.div 
                className="glass-card-dark rounded-2xl p-4 float-animation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{ animationDelay: '1s' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-pink-400" />
                  <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>FC</span>
                </div>
                <motion.div 
                  className="text-2xl font-bold text-green-400"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                >
                  72
                </motion.div>
                <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>bpm</div>
              </motion.div>
            </div>

            {/* Holographic Orchestra - Medical Roles as Musicians */}
            <motion.div 
              className="glass-card-dark rounded-2xl p-6 hologram"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className={`font-semibold text-lg ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  🎼 Músicos Médicos Sincronizados
                </h3>
                <motion.div 
                  className="flex items-center gap-2"
                  animate={{ opacity: [1, 0.7, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Radio className="w-4 h-4 text-green-400" />
                  <span className="text-xs text-green-400">En vivo</span>
                </motion.div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/30 to-purple-500/30 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>IA Director</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sincronización</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                    <Users className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Médicos</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Violines</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500/30 to-cyan-500/30 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Enfermeros</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Arpas</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500/30 to-orange-500/30 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Admin</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Piano</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Digital Connections - Harmony Lines */}
            <motion.div 
              className="glass-card-dark rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                🔗 Conexiones de Armonía
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <GitBranch className="w-5 h-5 text-cyan-400" />
                  <div className="flex-1">
                    <div className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Sincronización en tiempo real</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>98.7% coordinado</div>
                  </div>
                  <motion.div 
                    className="w-2 h-2 bg-green-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Wifi className="w-5 h-5 text-purple-400" />
                  <div className="flex-1">
                    <div className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Red médica conectada</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Todas las áreas activas</div>
                  </div>
                  <motion.div 
                    className="w-2 h-2 bg-green-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
                  />
                </div>
              </div>
            </motion.div>

            {/* Floating Panels - Real-time Coordination */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                className="glass-card-dark rounded-xl p-4 float-animation"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                style={{ animationDelay: '0.5s' }}
              >
                <Monitor className="w-6 h-6 text-cyan-400 mb-2" />
                <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Monitoreo 24/7</div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Ritmo constante</div>
              </motion.div>
              <motion.div 
                className="glass-card-dark rounded-xl p-4 float-animation"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                style={{ animationDelay: '1s' }}
              >
                <Zap className="w-6 h-6 text-purple-400 mb-2" />
                <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Respuesta Sincronizada</div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Armonía perfecta</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Panel - Login Form */}
          <motion.div 
            className="w-full max-w-md mx-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {/* Glassmorphism Login Card */}
            <div className="glass-card-dark rounded-3xl p-8 neon-border relative overflow-hidden">
              {/* Scan Line Effect */}
              <div className="absolute inset-0 scan-line opacity-10 pointer-events-none">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
              </div>

              {/* Header */}
              <motion.div 
                className="text-center mb-8"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.div 
                  className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                >
                  <Music className="w-8 h-8 text-white" />
                </motion.div>
                <h2 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Únete a la Orquesta
                </h2>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                  Ingresa tus credenciales para sincronizarte
                </p>
              </motion.div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username Input */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Músico (Usuario)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400 group-focus-within:text-cyan-400 transition-colors" />
                    </div>
                    <input
                      type="text"
                      name="username"
                      value={credentials.username}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 ${
                        darkMode 
                          ? 'bg-slate-800/50 border-purple-500/30 focus:border-cyan-400 focus:ring-cyan-400/20 text-white placeholder-gray-500' 
                          : 'bg-white/50 border-gray-300 focus:border-purple-400 focus:ring-purple-400/20 text-gray-900 placeholder-gray-400'
                      }`}
                      placeholder="Tu nombre de músico"
                      required
                    />
                  </div>
                </motion.div>

                {/* Password Input */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Partitura (Contraseña)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={credentials.password}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 ${
                        darkMode 
                          ? 'bg-slate-800/50 border-purple-500/30 focus:border-purple-400 focus:ring-purple-400/20 text-white placeholder-gray-500' 
                          : 'bg-white/50 border-gray-300 focus:border-cyan-400 focus:ring-cyan-400/20 text-gray-900 placeholder-gray-400'
                      }`}
                      placeholder="Tu partitura secreta"
                      required
                    />
                  </div>
                </motion.div>

                {/* Options */}
                <motion.div 
                  className="flex items-center justify-between"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <label className="flex items-center cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 mr-2"/>
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Mantener sincronizado</span>
                  </label>
                  <a href="#" className={`text-sm hover:underline ${darkMode ? 'text-cyan-400' : 'text-purple-600'}`}>
                    ¿Olvidaste tu partitura?
                  </a>
                </motion.div>

                {/* Error Message */}
                {error && (
                  <motion.div 
                    className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {error}
                  </motion.div>
                )}

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 relative overflow-hidden group"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="absolute inset-0 shimmer"></div>
                  <span className="relative flex items-center justify-center">
                    {loading ? (
                      <>
                        <motion.div 
                          className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        Sincronizando...
                      </>
                    ) : (
                      <>
                        <Music className="w-5 h-5 mr-2" />
                        Iniciar Sinfonía
                      </>
                    )}
                  </span>
                </motion.button>
              </form>

              {/* Demo Credentials */}
              <motion.div 
                className="mt-6 pt-6 border-t border-purple-500/20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
              >
                <p className={`text-xs font-medium mb-3 text-center uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Músicos de Demostración
                </p>
                <div className="space-y-2 text-sm">
                  <div className={`flex justify-between items-center py-2 px-3 rounded-lg ${darkMode ? 'bg-slate-800/50' : 'bg-gray-100'}`}>
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>🎹 Director (Admin)</span>
                    <span className={`font-mono text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>admin / admin123</span>
                  </div>
                  <div className={`flex justify-between items-center py-2 px-3 rounded-lg ${darkMode ? 'bg-slate-800/50' : 'bg-gray-100'}`}>
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>🎻 Médico (Violín)</span>
                    <span className={`font-mono text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>doctor / doctor123</span>
                  </div>
                  <div className={`flex justify-between items-center py-2 px-3 rounded-lg ${darkMode ? 'bg-slate-800/50' : 'bg-gray-100'}`}>
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>🎵 Enfermero (Arpa)</span>
                    <span className={`font-mono text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>nurse / nurse123</span>
                  </div>
                </div>
              </motion.div>

              {/* Dark Mode Toggle */}
              <motion.button
                onClick={() => setDarkMode(!darkMode)}
                className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${darkMode ? 'bg-slate-800/50 hover:bg-slate-700/50 text-gray-400' : 'bg-gray-200/50 hover:bg-gray-300/50 text-gray-600'}`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.button>
            </div>

            {/* Footer */}
            <motion.div 
              className="mt-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                🎼 La Orquesta Médica Sincronizada © 2024
              </p>
              <p className={`text-xs ${darkMode ? 'text-gray-600' : 'text-gray-500'} mt-1`}>
                Donde cada profesional es un instrumento esencial
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
