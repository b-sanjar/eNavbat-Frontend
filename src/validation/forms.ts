import { z } from 'zod';

/**
 * Form rules shared by the pages. They match the API's own validation (or are
 * a little stricter), so people see what is wrong next to the field before
 * anything is sent.
 */

const email = z.string().trim().min(1, { error: 'Emailni kiriting' }).pipe(z.email({ error: "Email noto'g'ri yozilgan" }));

const password = z.string().min(6, { error: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" });

const name = (label: string) =>
  z.string().trim().min(2, { error: `${label} kamida 2 ta harfdan iborat bo'lishi kerak` });

const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{7,20}$/, { error: "Telefon raqamini to'g'ri kiriting, masalan +998 90 123 45 67" });

/** Empty is allowed; otherwise a real day that is not in the future. */
const dateOfBirth = z
  .string()
  .refine(
    (value) => {
      if (value === '') return true;
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && date <= new Date();
    },
    { error: "Tug'ilgan sanani to'g'ri tanlang" }
  );

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: 'Parolni kiriting' }),
});

export const registerSchema = z
  .object({
    firstName: name('Ism'),
    lastName: name('Familiya'),
    email,
    phone,
    dateOfBirth,
    gender: z.enum(['male', 'female']),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: 'Parollar bir xil emas',
    path: ['confirmPassword'],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
