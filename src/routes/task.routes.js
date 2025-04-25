import {Router} from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import {
    getTasks,
    createdTask,
    getTask,
    updateTask,
    deleteTask,
} from '../controllers/task.controller.js';

const router = Router();

router.get('/tasks', authRequired, getTasks);
router.get('/task/:id', authRequired, getTask);
router.post('/task', authRequired, createdTask);
router.delete('/task/:id', authRequired, deleteTask);
router.put('/task/:id', authRequired, updateTask);


export default router;