import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'hospital-triage-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = new Database('./hospital.db');
console.log('Connected to SQLite database');

initializeDatabase();

// Initialize database tables
function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'doctor', 'nurse')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Patients table
  db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      ci TEXT UNIQUE NOT NULL,
      birth_date DATE NOT NULL,
      gender TEXT NOT NULL CHECK (gender IN ('M', 'F')),
      phone TEXT,
      address TEXT,
      emergency_contact TEXT,
      emergency_phone TEXT,
      blood_type TEXT,
      allergies TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Triage assessments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS triage_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      nurse_id INTEGER NOT NULL,
      assessment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      chief_complaint TEXT NOT NULL,
      pain_level INTEGER CHECK (pain_level BETWEEN 0 AND 10),
      temperature REAL,
      blood_pressure_systolic INTEGER,
      blood_pressure_diastolic INTEGER,
      heart_rate INTEGER,
      respiratory_rate INTEGER,
      oxygen_saturation REAL,
      triage_level TEXT NOT NULL CHECK (triage_level IN ('low', 'medium', 'high', 'critical')),
      ai_recommendation TEXT,
      ai_confidence REAL,
      notes TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients (id),
      FOREIGN KEY (nurse_id) REFERENCES users (id)
    )
  `);

  // Medical records table
  db.exec(`
    CREATE TABLE IF NOT EXISTS medical_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      record_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      diagnosis TEXT NOT NULL,
      treatment TEXT NOT NULL,
      medications TEXT,
      observations TEXT,
      follow_up_required BOOLEAN DEFAULT 0,
      follow_up_date DATE,
      status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'cancelled')),
      FOREIGN KEY (patient_id) REFERENCES patients (id),
      FOREIGN KEY (doctor_id) REFERENCES users (id)
    )
  `);

  // Vital signs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS vital_signs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      nurse_id INTEGER NOT NULL,
      measurement_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      temperature REAL,
      blood_pressure_systolic INTEGER,
      blood_pressure_diastolic INTEGER,
      heart_rate INTEGER,
      respiratory_rate INTEGER,
      oxygen_saturation REAL,
      weight REAL,
      height REAL,
      bmi REAL,
      notes TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients (id),
      FOREIGN KEY (nurse_id) REFERENCES users (id)
    )
  `);

  // Insert default admin user
  const defaultAdmin = {
    username: 'admin',
    password: 'admin123',
    name: 'Administrador del Sistema',
    email: 'admin@hospital.com',
    role: 'admin'
  };

  const adminHash = bcrypt.hashSync(defaultAdmin.password, 10);
  db.prepare('INSERT OR IGNORE INTO users (username, password, name, email, role) VALUES (?, ?, ?, ?, ?)').run(
    defaultAdmin.username, adminHash, defaultAdmin.name, defaultAdmin.email, defaultAdmin.role
  );

  // Insert default doctor
  const defaultDoctor = {
    username: 'doctor',
    password: 'doctor123',
    name: 'Dr. Juan Pérez',
    email: 'doctor@hospital.com',
    role: 'doctor'
  };

  const doctorHash = bcrypt.hashSync(defaultDoctor.password, 10);
  db.prepare('INSERT OR IGNORE INTO users (username, password, name, email, role) VALUES (?, ?, ?, ?, ?)').run(
    defaultDoctor.username, doctorHash, defaultDoctor.name, defaultDoctor.email, defaultDoctor.role
  );

  // Insert default nurse
  const defaultNurse = {
    username: 'nurse',
    password: 'nurse123',
    name: 'Enf. María García',
    email: 'nurse@hospital.com',
    role: 'nurse'
  };

  const nurseHash = bcrypt.hashSync(defaultNurse.password, 10);
  db.prepare('INSERT OR IGNORE INTO users (username, password, name, email, role) VALUES (?, ?, ?, ?, ?)').run(
    defaultNurse.username, nurseHash, defaultNurse.name, defaultNurse.email, defaultNurse.role
  );

  console.log('Database initialized successfully');
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    req.user = user;
    next();
  });
}

// Routes

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const result = bcrypt.compareSync(password, user.password);

    if (!result) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error del servidor' });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// Patients routes
app.get('/api/patients', authenticateToken, (req, res) => {
  try {
    const patients = db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all();
    res.json(patients);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener pacientes' });
  }
});

app.post('/api/patients', authenticateToken, (req, res) => {
  const {
    first_name, last_name, ci, birth_date, gender, phone, address,
    emergency_contact, emergency_phone, blood_type, allergies
  } = req.body;

  try {
    const result = db.prepare(`
      INSERT INTO patients (
        first_name, last_name, ci, birth_date, gender, phone, address,
        emergency_contact, emergency_phone, blood_type, allergies
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(first_name, last_name, ci, birth_date, gender, phone, address,
          emergency_contact, emergency_phone, blood_type, allergies);
    
    res.json({ id: result.lastInsertRowid, message: 'Paciente creado exitosamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear paciente' });
  }
});

// Triage routes
app.post('/api/triage', authenticateToken, (req, res) => {
  const {
    patient_id, chief_complaint, pain_level, temperature,
    blood_pressure_systolic, blood_pressure_diastolic, heart_rate,
    respiratory_rate, oxygen_saturation, notes
  } = req.body;

  // AI Triage System - Expert Rules
  const triageResult = calculateTriageLevel({
    chief_complaint,
    pain_level,
    temperature,
    blood_pressure_systolic,
    blood_pressure_diastolic,
    heart_rate,
    respiratory_rate,
    oxygen_saturation
  });

  try {
    const result = db.prepare(`
      INSERT INTO triage_assessments (
        patient_id, nurse_id, chief_complaint, pain_level, temperature,
        blood_pressure_systolic, blood_pressure_diastolic, heart_rate,
        respiratory_rate, oxygen_saturation, triage_level, ai_recommendation,
        ai_confidence, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      patient_id, req.user.id, chief_complaint, pain_level, temperature,
      blood_pressure_systolic, blood_pressure_diastolic, heart_rate,
      respiratory_rate, oxygen_saturation, triageResult.level,
      triageResult.recommendation, triageResult.confidence, notes
    );
    
    res.json({
      id: result.lastInsertRowid,
      triage_level: triageResult.level,
      ai_recommendation: triageResult.recommendation,
      ai_confidence: triageResult.confidence,
      message: 'Triage guardado exitosamente'
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error al guardar triage' });
  }
});

// AI Triage Expert System
function calculateTriageLevel(vitals) {
  const {
    chief_complaint, pain_level, temperature, blood_pressure_systolic,
    blood_pressure_diastolic, heart_rate, respiratory_rate, oxygen_saturation
  } = vitals;

  let score = 0;
  let recommendations = [];

  // Expert Rules
  const complaint = chief_complaint.toLowerCase();

  // Critical conditions
  if (complaint.includes('dolor') && complaint.includes('pecho')) {
    score += 40;
    recommendations.push('Posible infarto - atención inmediata');
  }
  if (complaint.includes('dificultad') && complaint.includes('respirar')) {
    score += 35;
    recommendations.push('Problema respiratorio grave');
  }
  if (complaint.includes('hemorragia') || complaint.includes('sangrado')) {
    score += 30;
    recommendations.push('Hemorragia activa');
  }

  // Vital signs analysis
  if (temperature >= 39) {
    score += 15;
    recommendations.push('Fiebre alta');
  } else if (temperature >= 38) {
    score += 10;
    recommendations.push('Fiebre moderada');
  }

  if (blood_pressure_systolic >= 180 || blood_pressure_diastolic >= 110) {
    score += 20;
    recommendations.push('Hipertensión severa');
  } else if (blood_pressure_systolic <= 90 || blood_pressure_diastolic <= 60) {
    score += 25;
    recommendations.push('Hipotensión - posible shock');
  }

  if (heart_rate >= 120) {
    score += 15;
    recommendations.push('Taquicardia');
  } else if (heart_rate <= 50) {
    score += 20;
    recommendations.push('Bradicardia');
  }

  if (oxygen_saturation <= 90) {
    score += 30;
    recommendations.push('Hipoxia severa');
  } else if (oxygen_saturation <= 94) {
    score += 15;
    recommendations.push('Hipoxia moderada');
  }

  if (pain_level >= 8) {
    score += 20;
    recommendations.push('Dolor severo');
  } else if (pain_level >= 6) {
    score += 10;
    recommendations.push('Dolor moderado-severo');
  }

  // Determine triage level
  let level, confidence;
  if (score >= 60) {
    level = 'critical';
    confidence = 0.95;
  } else if (score >= 35) {
    level = 'high';
    confidence = 0.85;
  } else if (score >= 15) {
    level = 'medium';
    confidence = 0.75;
  } else {
    level = 'low';
    confidence = 0.65;
  }

  return {
    level,
    confidence,
    recommendation: recommendations.join('; ') || 'Sin complicaciones aparentes'
  };
}

// Medical records routes
app.get('/api/medical-records/:patientId', authenticateToken, (req, res) => {
  const patientId = req.params.patientId;
  
  try {
    const records = db.prepare('SELECT * FROM medical_records WHERE patient_id = ? ORDER BY record_date DESC').all(patientId);
    
    // Convert follow_up_required from number to boolean
    const formattedRecords = records.map(record => ({
      ...record,
      follow_up_required: Boolean(record.follow_up_required)
    }));
    
    res.json(formattedRecords);
  } catch (error) {
    console.error('Error fetching medical records:', error);
    return res.status(500).json({ message: 'Error al obtener historial médico' });
  }
});

app.post('/api/medical-records', authenticateToken, (req, res) => {
  const {
    patient_id, diagnosis, treatment, medications, observations,
    follow_up_required, follow_up_date, status
  } = req.body;

  try {
    const result = db.prepare(`
      INSERT INTO medical_records (
        patient_id, doctor_id, diagnosis, treatment, medications,
        observations, follow_up_required, follow_up_date, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      patient_id, req.user.id, diagnosis, treatment, medications,
      observations, follow_up_required ? 1 : 0, follow_up_date || null, status
    );
    
    res.json({ id: result.lastInsertRowid, message: 'Registro médico creado exitosamente' });
  } catch (error) {
    console.error('Error creating medical record:', error);
    return res.status(500).json({ message: 'Error al crear registro médico: ' + error.message });
  }
});

// Users management (admin only)
app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  try {
    const users = db.prepare('SELECT id, username, name, email, role, created_at FROM users ORDER BY created_at DESC').all();
    res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener usuarios' });
  }
});

app.post('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  const { username, password, name, email, role } = req.body;

  try {
    const hash = bcrypt.hashSync(password, 10);
    const result = db.prepare('INSERT INTO users (username, password, name, email, role) VALUES (?, ?, ?, ?, ?)').run(username, hash, name, email, role);
    res.json({ id: result.lastInsertRowid, message: 'Usuario creado exitosamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear usuario' });
  }
});

// Critical patients endpoint
app.get('/api/patients/critical', authenticateToken, (req, res) => {
  try {
    const criticalPatients = db.prepare(`
      SELECT 
        ta.*,
        p.first_name,
        p.last_name,
        p.ci,
        p.phone,
        p.emergency_contact,
        p.emergency_phone
      FROM triage_assessments ta
      JOIN patients p ON ta.patient_id = p.id
      WHERE ta.triage_level IN ('critical', 'high')
      AND DATE(ta.assessment_date) = DATE('now')
      ORDER BY ta.assessment_date DESC
      LIMIT 10
    `).all();
    
    res.json(criticalPatients);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener pacientes críticos' });
  }
});

// Admin specific endpoints
app.get('/api/admin/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  try {
    const stats = {};
    
    // Total users by role
    const usersByRole = db.prepare('SELECT role, COUNT(*) as count FROM users GROUP BY role').all();
    stats.usersByRole = usersByRole;
    
    // Total patients
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get();
    stats.totalPatients = totalPatients.count;
    
    // Patients today
    const patientsToday = db.prepare('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = DATE("now")').get();
    stats.patientsToday = patientsToday.count;
    
    // System health (simulated)
    stats.systemHealth = 98;
    
    // Recent activity
    const recentActivity = db.prepare(`
      SELECT 
        'user_created' as type,
        username as description,
        created_at as timestamp
      FROM users 
      WHERE DATE(created_at) = DATE('now')
      ORDER BY created_at DESC
      LIMIT 5
    `).all();
    
    stats.recentActivity = recentActivity;
    
    res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener estadísticas administrativas' });
  }
});

app.get('/api/admin/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  try {
    const users = db.prepare('SELECT id, username, name, email, role, created_at FROM users ORDER BY created_at DESC').all();
    res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener usuarios' });
  }
});

// Doctor specific endpoints
app.get('/api/doctor/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'doctor') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  try {
    const stats = {};
    
    // Today's patients (simulated - would filter by doctor_id)
    stats.todayPatients = 12;
    
    // Critical cases
    const criticalCases = db.prepare('SELECT COUNT(*) as count FROM triage_assessments WHERE triage_level IN ("critical", "high") AND DATE(assessment_date) = DATE("now")').get();
    stats.criticalCases = criticalCases.count;
    
    // Pending diagnoses (simulated)
    stats.pendingDiagnoses = 5;
    
    // Average consultation time (simulated)
    stats.avgConsultTime = 25;
    
    res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener estadísticas médicas' });
  }
});

// Nurse specific endpoints
app.get('/api/nurse/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'nurse') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }

  try {
    const stats = {};
    
    // Today's patients
    const patientsToday = db.prepare('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = DATE("now")').get();
    stats.patientsToday = patientsToday.count;
    
    // Vital signs taken today
    const vitalSignsToday = db.prepare('SELECT COUNT(*) as count FROM vital_signs WHERE DATE(measurement_date) = DATE("now")').get();
    stats.vitalSignsTaken = vitalSignsToday.count;
    
    // Pending tasks (simulated)
    stats.pendingTasks = 7;
    
    // Average response time (simulated)
    stats.avgResponseTime = 8;
    
    res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener estadísticas de enfermería' });
  }
});

// Reports and statistics
app.get('/api/stats/dashboard', authenticateToken, (req, res) => {
  try {
    const stats = {};

    // Total patients
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get();
    stats.totalPatients = totalPatients.count;
    
    // Patients today
    const patientsToday = db.prepare('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = DATE("now")').get();
    stats.patientsToday = patientsToday.count;
    
    // Urgent cases today
    const urgentCases = db.prepare('SELECT COUNT(*) as count FROM triage_assessments WHERE DATE(assessment_date) = DATE("now") AND triage_level IN ("high", "critical")').get();
    stats.urgentCases = urgentCases.count;
    
    // Average wait time (simulated)
    stats.avgWaitTime = 15;
    stats.availableBeds = 12;
    
    res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Accessible at: http://0.0.0.0:${PORT}`);
});
