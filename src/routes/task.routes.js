import {Router} from "express";
import { authRequired } from "../middlewares/validateToken.js";
import {
    getTasks,
    createdTask,
    getTask,
    updateTask,
    deleteTask,
} from "../controllers/task.controller.js";

const router = Router();

router.get('/tasks', authRequired, getTasks);
router.post('/task', authRequired, createdTask);
router.get('/task/:id', authRequired, getTask);
router.put('/task/:id', authRequired, updateTask);
router.delete('/task/:id', authRequired, deleteTask);

export default router;