import app from './app.js';
import {connectDB} from  './db.js';
import createRootUser from './scripts/createRootUser.js';
import createInvitadoUser from './scripts/createInvitedUser.js';

// Conectamos la base de datos 
connectDB();

// Creamos el usuario Root (si no lo está ya)
createRootUser();
createInvitadoUser();

// Conectamos el servidor
app.listen(3000);
console.log('Server on port, 3000')