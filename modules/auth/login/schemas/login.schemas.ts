import {useTranslations} from 'next-intl';
import {z} from 'zod';

/** Esquema del login con mensajes traducidos. Es un hook (usa useTranslations): llamarlo solo desde componentes. */
export const useLoginValidation = () => {
  const intl = useTranslations('Form');

  const validationSchema = z.object({
    username: z.string().min(15, {message: intl('requiredField')}),
    password: z.string().min(4, {message: intl('requiredField')}),
  });

  return validationSchema;
};
