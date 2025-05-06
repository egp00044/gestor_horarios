import {Router} from "express";
import { authRequired } from "../middlewares/validateToken.js";
import {
    getAsignaturas,
    createAsignatura,
    getAsignatura,
    updateAsignatura,
    deleteAsignatura,
} from "../controllers/asignatura.controller.js";

const router = Router();

router.get('/asignaturas', getAsignaturas);
router.post('/asignatura', authRequired, createAsignatura);
router.get('/asignatura/:id', getAsignatura);
router.put('/asignatura/:id', authRequired, updateAsignatura);
router.delete('/asignatura/:id', authRequired, deleteAsignatura);

export default router;