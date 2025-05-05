import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.routes.js'
import taskRoutes from './routes/task.routes.js'
import asignaturaRoutes from './routes/asignatura.routes.js'

// initialzing packages
const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

app.use("/api", authRoutes);
app.use("/api", taskRoutes);


export default app;