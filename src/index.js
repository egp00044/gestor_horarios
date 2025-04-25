import app from './app.js';
import {connectDB} from  './db.js';

// Conectamos la base de datos 
connectDB();

// Conectamos el servidor
app.listen(3000);
console.log('Server on port, 3000')