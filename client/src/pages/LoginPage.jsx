import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const { 
      signin,
      //isAuthenticated, 
      errors: SigninErrors 
  } = useAuth(); 



  const onSubmit = handleSubmit((data) => {
    signin(data);
  });


  return (
    <div className="flex h-[calc(100vh-100px)] items-center justify-center">
      <div className="bg-zinc-800 max-w-md w-full p-10 rounded-md">

        {
            SigninErrors.map((error, i) => (
            <div key={i} className="bg-red-500 p-2 text-white rounded mb-1">
                {error}
            </div>
        ))}



        <form onSubmit={onSubmit}>

          <h1 className="text-2xl font-bold">Login</h1>

          <input
              type="text"
              {...register("username", { required: true })}
              className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
              placeholder='Username'
          />
          {errors.username && <p className="text-red-500">Username es requerido</p>}

          <input
              type="password"
              {...register("password", { required: true })}
              className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
              placeholder='Password'
          />
          {errors.password && <p className="text-red-500">Password es requerido</p>}

          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md mt-2 w-full">
              Iniciar sesión
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage