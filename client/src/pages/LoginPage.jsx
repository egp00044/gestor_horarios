import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import {Link} from 'react-router-dom';

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const { 
      signin,
      isAuthenticated, 
      errors: SigninErrors 
  } = useAuth(); 

  const navigate = useNavigate();

  useEffect(() => {
      if (isAuthenticated) navigate('/tasks');
  }, [isAuthenticated, navigate]);

  const onSubmit = handleSubmit(async (values) => {
      await signin(values);
  });

  return (
    <div className="contenedor-principal-login">
      <div className="caja-contenido-login">

        {SigninErrors.map((error, i) => (
            <div key={i} className="caja-mensaje-error">
                {error}
            </div>
        ))}

        <form onSubmit={onSubmit}>
          <h1 className="titulo-texto-principal">Iniciar de sesión</h1>
          <h1 className="subtitulo-texto-secundario">Saca el máximo partido a tu vida universitaria</h1>

          <input
              type="text"
              {...register("username", { required: true })}
              className="input-estilo"
              placeholder='Username'
          />
          {errors.username && <p className="texto-rojo">Username es requerido</p>}

          <input
              type="password"
              {...register("password", { required: true })}
              className="input-estilo"
              placeholder='Password'
          />
          {errors.password && <p className="texto-rojo">Password es requerido</p>}

          <button type="submit" className="boton-azul">
              Iniciar sesión
          </button>

        </form>

        <p className="flex-espaciado">
          ¿No tienes una cuenta aún? 
          <Link to="/register" className="enlace-azul">Registrate</Link>
        </p>

      </div>
    </div>
  )
}

export default LoginPage