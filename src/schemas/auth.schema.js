import { z } from 'zod';

export const registerSchema = z.object({
    username: z
        .string({required_error: 'Usuario requerido'}),
    email: z
        .string({required_error: 'Email requerido'})
        .email({message: 'Email inválido'}),
    password: z
        .string({required_error: 'Contraseña requerida'})
        .min(6, { message: 'La contraseña debe tener al menos 6 caracteres'}),
});

export const loginSchema = z.object({
    email: z
        .string({required_error: 'Email requerido'})
        .email({message: 'Email inválido'}),
    password: z
        .string({required_error: 'Contraseña requerida'})
        .min(6, { message: 'La contraseña debe tener al menos 6 caracteres'}),
});

export const asignaturaSchema = z.object({
    nombre: z
        .string({required_error: 'Nombre requerido' })
        .min(1, {message: 'El nombre no puede estar vacío' }),
    curso: z
        .number({ required_error: 'Curso requerido' })
        .min(1, { message: 'El curso debe ser mayor que 0' })
        .max(4, { message: 'El curso debe ser entre 1 y 4' }),
    creditos: z
        .number({required_error: 'Créditos requeridos'})
        .min(1, { message: 'La asignatura debe valer el menos 1 crédito'}),
    dificultad: z
        .string({ required_error: 'Dificultad requerida' })
        .enum(['baja', 'media', 'moderada', 'alta', 'critica'], { message: 'La dificultad debe ser una de las opciones válidas: baja, media, moderada, alta, critica' }),
    cuatrimestre: z
        .string({ required_error: 'Cuatrimestre requerido' })
        .enum(['primero', 'segundo'], { message: 'El cuatrimestre debe ser "primero" o "segundo"' })
});
