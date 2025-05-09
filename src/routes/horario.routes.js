import {Router} from "express";
import { authRequired } from "../middlewares/validateToken.js";
import {
    getHorarios,
    getHorariosPorUsuario,
    createHorario,
    getHorario,
    updateHorario,
    deleteHorario,
} from "../controllers/horario.controller.js";

const router = Router();

router.get('/horarios', authRequired, getHorarios);
router.get('/horarios/usuario', authRequired, getHorariosPorUsuario);
router.post('/horario', authRequired, createHorario);
router.get('/horario/:id', authRequired ,getHorario);
router.put('/horario/:id', authRequired, updateHorario);
router.delete('/horario/:id', authRequired, deleteHorario);

export default router;