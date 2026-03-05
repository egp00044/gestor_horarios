import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js'
import taskRoutes from './routes/task.routes.js'
import asignaturaRoutes from './routes/asignatura.routes.js'
import horarioRoutes from './routes/horario.routes.js'
import itinerarioRoutes from './routes/itinerario.routes.js'

// initialzing packages
const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, true); // Permitir cualquier origen durante desarrollo (incluyendo ngrok)
    },
  credentials: true // si usas cookies o auth con sesiones
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser()); 

// Rutas API
app.use("/api", authRoutes);
app.use("/api", taskRoutes);
app.use("/api", asignaturaRoutes);
app.use("/api", horarioRoutes);
app.use("/api", itinerarioRoutes);


// NUEVO  
if (process.env.NODE_ENV === "production") {
  const path = await import("path");
  app.use(express.static("client/dist"));

  app.get("*", (req, res) => {
    console.log(path.resolve("client", "dist", "index.html") );
    res.sendFile(path.resolve("client", "dist", "index.html"));
  });
}

export default app;