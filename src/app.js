import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js'
import taskRoutes from './routes/task.routes.js'
import asignaturaRoutes from './routes/asignatura.routes.js'
import horarioRoutes from './routes/horario.routes.js'

// initialzing packages
const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

app.use("/api", authRoutes);
app.use("/api", taskRoutes);
app.use("/api", asignaturaRoutes);
app.use("/api", horarioRoutes);


export default app;