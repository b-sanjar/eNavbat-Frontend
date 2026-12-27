import { describe, expect, it } from 'vitest';
import { describeApiError } from './apiErrors';

const FALLBACK = 'Xatolik yuz berdi';

describe('describeApiError', () => {
  it.each([
    [{ status: 401, message: 'Invalid credentials' }, "Email yoki parol noto'g'ri"],
    [
      { status: 409, message: 'The doctor already has an appointment at this time' },
      'Shifokorda bu vaqtda boshqa navbat bor. Boshqa vaqtni tanlang',
    ],
    [
      { status: 409, message: 'Cannot change status from completed to confirmed' },
      'Navbat holatini "bajarilgan"dan "tasdiqlangan"ga o\'zgartirib bo\'lmaydi',
    ],
    [{ status: 409, message: 'email already exists' }, 'Bu email allaqachon mavjud'],
    [{ status: 400, message: 'time: must be a time in HH:mm format' }, "Vaqt: 09:30 ko'rinishida bo'lishi kerak"],
    [
      { status: 400, message: 'date: must be a real calendar date, time: must be a time in HH:mm format' },
      "Sana: bunday sana yo'q; Vaqt: 09:30 ko'rinishida bo'lishi kerak",
    ],
    [{ status: 403, message: 'Only admins can change price, rating' }, "Bu ma'lumotlarni faqat admin o'zgartira oladi"],
  ])('translates %j', (info, expected) => {
    expect(describeApiError(info, FALLBACK)).toBe(expected);
  });

  it('falls back by status when the message is unknown', () => {
    expect(describeApiError({ status: 400, message: 'something odd' }, FALLBACK)).toBe(FALLBACK);
    expect(describeApiError({ status: 429 }, FALLBACK)).toBe("So'rovlar juda ko'p. Birozdan keyin qayta urinib ko'ring");
    expect(describeApiError({ status: 503, message: 'Server error' }, FALLBACK)).toBe(
      "Serverda xatolik yuz berdi. Birozdan keyin qayta urinib ko'ring"
    );
  });

  it('tells a lost connection from a slow server', () => {
    expect(describeApiError({}, FALLBACK)).toBe("Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring");
    expect(describeApiError({ timedOut: true }, FALLBACK)).toBe(
      "Server javob bermadi. Birozdan keyin qayta urinib ko'ring"
    );
  });
});
