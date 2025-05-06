import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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
        <div className="bg-zinc-800 max-w-md p-10 rounded-md">

            {
                RegisterErrors.map((error, i) => (
                <div key={i} className="bg-red-500 p-2 text-white rounded mb-1">
                    {error}
                </div>
            ))}


            <form onSubmit={onSubmit}>
                <input
                    type="text"
                    {...register("username", { required: true })}
                    className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                    placeholder='Username'
                />
                {errors.username && <p className="text-red-500">Username es requerido</p>}

                <input
                    type="email"
                    {...register("email", { required: true })}
                    className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                    placeholder='Email'
                />
                {errors.email && <p className="text-red-500">Email es requerido</p>}

                <input
                    type="password"
                    {...register("password", { required: true })}
                    className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                    placeholder='Password'
                />
                {errors.password && <p className="text-red-500">Password es requerido</p>}

                <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md mt-2 w-full">
                    Register
                </button>
            </form>
        </div>
    );
}

export default RegisterPage;
