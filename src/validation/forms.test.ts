import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './forms';

const valid = {
  firstName: 'Ali',
  lastName: 'Valiyev',
  email: ' ali@example.com ',
  phone: '+998 90 123 45 67',
  dateOfBirth: '',
  gender: 'male' as const,
  password: 'secret1',
  confirmPassword: 'secret1',
};

const errorsOf = (values: Record<string, unknown>) =>
  Object.fromEntries(
    (registerSchema.safeParse(values).error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message])
  );

describe('registerSchema', () => {
  it('accepts a complete sign-up and trims the email', () => {
    const result = registerSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('ali@example.com');
  });

  it('explains each wrong field in Uzbek', () => {
    expect(errorsOf({ ...valid, firstName: 'A' }).firstName).toBe("Ism kamida 2 ta harfdan iborat bo'lishi kerak");
    expect(errorsOf({ ...valid, email: 'ali@' }).email).toBe("Email noto'g'ri yozilgan");
    expect(errorsOf({ ...valid, email: '' }).email).toBe('Emailni kiriting');
    expect(errorsOf({ ...valid, phone: 'abc' }).phone).toMatch(/^Telefon/);
    expect(errorsOf({ ...valid, password: '123', confirmPassword: '123' }).password).toBe(
      "Parol kamida 6 ta belgidan iborat bo'lishi kerak"
    );
  });

  it('puts the password mismatch on the confirmation field', () => {
    expect(errorsOf({ ...valid, confirmPassword: 'other' })).toEqual({ confirmPassword: 'Parollar bir xil emas' });
  });

  it('accepts an empty or past birth date but not a future one', () => {
    expect(registerSchema.safeParse({ ...valid, dateOfBirth: '1995-05-17' }).success).toBe(true);
    expect(errorsOf({ ...valid, dateOfBirth: '2999-01-01' }).dateOfBirth).toBe("Tug'ilgan sanani to'g'ri tanlang");
  });
});

describe('loginSchema', () => {
  it('needs an email and a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.uz', password: 'x' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'a@b.uz', password: '' }).error?.issues[0].message).toBe('Parolni kiriting');
  });
});
