# Sistema Inteligente de Triage Hospitalario

Un sistema web moderno para la gestión inteligente de triage hospitalario basado en interacción hombre-máquina y sistemas expertos.

## 🏥 Características Principales

- **Sistema de Autenticación** con roles y permisos diferenciados
- **Dashboard Interactivo** con métricas en tiempo real
- **Registro de Pacientes** con formulario completo
- **Sistema de Triage Inteligente** con IA y reglas expertas
- **Historial Médico** completo y gestionable
- **Sistema de Reportes** con gráficos y estadísticas
- **Gestión de Usuarios** para administradores
- **Diseño Responsive** y profesional hospitalario

## 🎯 Roles y Permisos

### Administrador
- ✅ Crear, editar y eliminar usuarios
- ✅ Gestionar permisos del sistema
- ✅ Acceso total a todos los módulos
- ✅ Aceptar y gestionar registros

### Médico
- ✅ Crear y editar registros médicos
- ✅ Ver historiales de pacientes
- ✅ Aceptar recomendaciones de IA
- ✅ Actualizar evaluaciones de triage

### Enfermero
- ✅ Registrar nuevos pacientes
- ✅ Ingresar signos vitales
- ✅ Realizar evaluaciones de triage
- ✅ Ver estado de pacientes

## 🧠 Sistema Experto de Triage

El sistema incluye un motor de inferencia basado en reglas como:

```
IF dolor_pecho AND presion_alta THEN urgencia_alta
IF dificultad_respirar AND saturacion_baja THEN urgencia_critica
IF fiebre_alta AND dolor_severo THEN urgencia_media
```

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** con Vite
- **TailwindCSS** para estilos
- **React Router** para navegación
- **Lucide React** para iconos
- **Recharts** para gráficos
- **Axios** para API calls

### Backend
- **Node.js** con Express
- **SQLite3** como base de datos
- **JWT** para autenticación
- **bcryptjs** para encriptación
- **CORS** para comunicación frontend-backend

## 📦 Instalación

### Prerrequisitos
- Node.js 16+ 
- npm o yarn

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd hospital-triage-system
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Iniciar el servidor backend**
```bash
npm run server
```

4. **Iniciar el frontend** (en otra terminal)
```bash
npm run dev
```

5. **Acceder a la aplicación**
- Frontend: http://localhost:3001
- Backend API: http://localhost:5000

## 🌐 Acceso desde Red Local

Para que otros usuarios en la misma red puedan acceder al sistema:

1. **Iniciar los servicios**
```bash
npm run server  # Backend
npm run dev     # Frontend (en otra terminal)
```

2. **Acceso desde otros dispositivos**
- Frontend: http://172.20.236.229:3001
- Backend API: http://172.20.236.229:5000

3. **Configuración de Firewall**
- Asegúrate de que los puertos 3001 y 5000 estén permitidos en el firewall
- En Windows: Configuración -> Seguridad -> Firewall -> Permitir una aplicación

4. **Para encontrar tu IP local**
```bash
ipconfig  # Windows
ifconfig  # Linux/Mac
```

## 🔑 Cuentas de Demostración

### Administrador
- **Usuario:** admin
- **Contraseña:** admin123

### Médico
- **Usuario:** doctor
- **Contraseña:** doctor123

### Enfermero
- **Usuario:** nurse
- **Contraseña:** nurse123

## 📁 Estructura del Proyecto

```
hospital-triage-system/
├── public/
├── src/
│   ├── components/          # Componentes React
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── PatientRegistration.jsx
│   │   ├── TriageSystem.jsx
│   │   ├── MedicalHistory.jsx
│   │   ├── Reports.jsx
│   │   ├── UserManagement.jsx
│   │   ├── Sidebar.jsx
│   │   └── Header.jsx
│   ├── contexts/           # Contextos de React
│   │   └── AuthContext.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── server/
│   └── index.js           # Servidor backend
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🗄️ Base de Datos

El sistema utiliza SQLite con las siguientes tablas:

- **users** - Usuarios del sistema
- **patients** - Pacientes registrados
- **triage_assessments** - Evaluaciones de triage
- **medical_records** - Registros médicos
- **vital_signs** - Signos vitales

## 🚀 Funcionalidades

### 🔐 Autenticación
- Login seguro con JWT
- Gestión de sesiones
- Control de acceso por roles

### 📊 Dashboard
- Métricas en tiempo real
- Gráficos interactivos
- Estado del sistema

### 👥 Registro de Pacientes
- Formulario completo
- Validaciones
- Búsqueda y filtrado

### 🏥 Sistema de Triage
- Evaluación inteligente con IA
- Sistema de reglas experto
- Clasificación automática
- Recomendaciones

### 📋 Historial Médico
- Registros completos
- Seguimiento de tratamientos
- Estados y observaciones

### 📈 Reportes
- Estadísticas detalladas
- Gráficos y tendencias
- Exportación de datos

### 👤 Gestión de Usuarios
- CRUD completo
- Asignación de roles
- Permisos diferenciados

## 🎨 Diseño y UX

- **Interfaz moderna** y profesional
- **Diseño responsive** para todos los dispositivos
- **Colores hospitalarios** (azul, verde, rojo)
- **Iconos intuitivos** y navegación clara
- **Accesibilidad** y usabilidad

## 🔧 Configuración

### Variables de Entorno
```bash
PORT=5000
JWT_SECRET=tu-secreto-jwt
```

### Personalización
- Modificar `tailwind.config.js` para colores
- Editar `server/index.js` para reglas de triage
- Ajustar componentes en `src/components/`

## 🚀 Despliegue

### Desarrollo
```bash
npm run dev      # Frontend desarrollo
npm run server   # Backend desarrollo
```

### Producción
```bash
npm run build    # Build frontend
npm start        # Iniciar producción
```

## 🤝 Contribución

1. Fork del proyecto
2. Crear feature branch
3. Commit de cambios
4. Push al branch
5. Pull Request

## 📄 Licencia

Este proyecto está bajo licencia MIT.

## 🆘 Soporte

Para reportar issues o solicitar ayuda:
- Crear un issue en GitHub
- Contactar al equipo de desarrollo

## 🔄 Futuras Mejoras

- [ ] Integración con sistemas hospitalarios reales
- [ ] Módulo de citas y agendamiento
- [ ] Sistema de notificaciones
- [ ] Integración con dispositivos médicos
- [ ] App móvil companion
- [ ] Telemedicina

---

**Desarrollado con ❤️ para el sistema de salud**
