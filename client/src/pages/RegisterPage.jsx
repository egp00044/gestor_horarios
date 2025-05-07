import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useNavigate, Link} from 'react-router-dom';

function RegisterPage() {
    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm();
    
    const { 
        signup, 
        isAuthenticated, 
        errors: RegisterErrors 
    } = useAuth();  
    
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated) navigate('/tasks');
    }, [isAuthenticated, navigate]);

    const onSubmit = handleSubmit(async (values) => {
        await signup(values);
    });

    return (
        <div className="contenedor-principal-login">
            <div className="caja-contenido-login">

                {RegisterErrors.map((error, i) => (
                    <div key={i} className="caja-mensaje-error">
                        {error}
                    </div>
                ))}


                <form onSubmit={onSubmit}>
                    <h1 className="titulo-texto-principal">Registro</h1>
                    <h1 className="subtitulo-texto-secundario">Saca el máximo partido a tu vida universitaria</h1>

                    <input
                        type="text"
                        {...register("username", { required: true })}
                        className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                        placeholder='Username'
                    />
                    {errors.username && <p className="texto-rojo">Username es requerido</p>}

                    <input
                        type="email"
                        {...register("email", { required: true })}
                        className="input-estilo"
                        placeholder='Email'
                    />
                    {errors.email && <p className="text-red-500">Email es requerido</p>}

                    <input
                        type="password"
                        {...register("password", { required: true })}
                        className="input-estilo"
                        placeholder='Password'
                    />
                    {errors.password && <p className="texto-rojo">Password es requerido</p>}

                    <button type="submit" className="boton-azul">
                        Register
                    </button>
                    
                </form>

                <p className="flex-espaciado">
                    ¿Ya tienes una cuenta?
                    <Link to="/login" className="enlace-azul">Inicia sesion</Link>
                </p>

            </div>
        </div>

    );
}

export default RegisterPage;
