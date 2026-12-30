"use client"
import {SubmitHandler} from 'react-hook-form';
import {signIn} from 'next-auth/react';
import {useRouter} from 'next/navigation';
import {useState} from 'react';
import {useLoginValidation} from '../schemas/login.schemas';
import {ILogin} from '../models/login';
import {FormLogin} from '@modules/auth/login/scenes';
import {useFormStatus} from 'react-dom';
import {Buttons} from '@repo/ui/buttons/scenes';
import {HiArrowRight, HiOutlineLockClosed} from 'react-icons/hi2';
import {iniciarSesionOidc} from '@/server/domains/auth/contexto';
import {AuthShell, AvisoSesionVencida} from './auth-shell';

function BotonContinuar() {
  const {pending} = useFormStatus();
  return (
    <Buttons type='submit' size='lg' loading={pending} className='group w-full'>
      {pending ? (
        'Redirigiendo…'
      ) : (
        <>
          Continuar con Essenza
          <HiArrowRight className='h-4 w-4 transition-transform group-hover:translate-x-0.5' aria-hidden='true' />
        </>
      )}
    </Buttons>
  );
}

/**
 * Con OIDC (AUTH_ACCESS_CONTROL_SECRET definida) essenza-perseo no pide la contraseña: manda al
 * usuario a access_control, que autentica, muestra el selector de empresa y devuelve.
 */
export const Login = ({
  oidc = false,
  callbackUrl,
  expirada = false,
}: {
  oidc?: boolean;
  callbackUrl?: string;
  expirada?: boolean;
}) => {
  const router = useRouter();
  // Error del último intento, mostrado dentro del formulario (antes era un modal de sweetalert2,
  // que agregaba ~60 kB a la primera carga de la aplicación).
  const [errorLogin, setErrorLogin] = useState<string | null>(null);
  const initialValues: ILogin = {
    username: '',
    password: '',
  };

  // Login real contra access_control (via next-auth, ver auth.ts). La
  // credencial NO debe registrarse en ningún log.
  const onSubmit: SubmitHandler<ILogin> = async (values: ILogin, event) => {
    setErrorLogin(null);
    const result = await signIn('credentials', {
      username: values.username,
      password: values.password,
      redirect: false,
    });

    if (!result || result.error) {
      setErrorLogin('Usuario o contraseña incorrectos.');
      return;
    }

    event?.target.reset();
    router.push(callbackUrl ?? '/');
    router.refresh();
  };

  const validationSchema = useLoginValidation();
  if (oidc) {
    return (
      <AuthShell>
        <div className='space-y-2'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Bienvenido de nuevo</h1>
          <p className='text-sm text-muted-foreground'>Inicia sesión para entrar a la plataforma.</p>
        </div>
        {expirada && <AvisoSesionVencida />}
        <form action={iniciarSesionOidc} className='space-y-4'>
          <input type='hidden' name='callbackUrl' value={callbackUrl ?? '/'} />
          <BotonContinuar />
        </form>
        <div className='flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-xs text-muted-foreground'>
          <HiOutlineLockClosed className='mt-0.5 h-4 w-4 shrink-0 text-primary' aria-hidden='true' />
          <p>
            Escribirás tu usuario y contraseña en el portal seguro de Essenza. Si trabajas en varias
            empresas, allí eliges con cuál entrar.
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      {expirada && <AvisoSesionVencida />}
      {errorLogin && (
        <div
          role='alert'
          className='rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-text'>
          <p className='font-medium'>No se pudo iniciar sesión</p>
          <p>{errorLogin}</p>
        </div>
      )}
      <FormLogin onSubmit={onSubmit} initialValues={initialValues} validationSchema={validationSchema} />
    </AuthShell>
  );
};
