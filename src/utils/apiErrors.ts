/**
 * Turns an API error into a short Uzbek message for the user.
 *
 * The API answers in English (`{ message }`), and validation errors name the
 * field, e.g. "time: must be a time in HH:mm format". Known messages are
 * translated; anything else falls back to a message chosen by HTTP status, so
 * people never see raw English or technical text.
 */

export interface ApiErrorInfo {
  /** HTTP status, or undefined when the server could not be reached. */
  status?: number;
  /** The API's own message, if it sent one. */
  message?: string;
  /** True when the request timed out. */
  timedOut?: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'kutilmoqda',
  confirmed: 'tasdiqlangan',
  completed: 'bajarilgan',
  cancelled: 'bekor qilingan',
  no_show: 'kelmagan',
};

const FIELD_LABELS: Record<string, string> = {
  email: 'Email',
  password: 'Parol',
  phone: 'Telefon',
  firstName: 'Ism',
  lastName: 'Familiya',
  date: 'Sana',
  dateFrom: 'Boshlanish sanasi',
  dateTo: 'Tugash sanasi',
  time: 'Vaqt',
  duration: 'Davomiylik',
  doctorId: 'Shifokor',
  patientId: 'Bemor',
  departmentId: "Bo'lim",
  specialization: 'Mutaxassislik',
  price: 'Narx',
  rating: 'Baho',
  experience: 'Tajriba',
  workingHours: 'Ish vaqti',
  startTime: 'Boshlanish vaqti',
  endTime: 'Tugash vaqti',
  name: 'Nomi',
  pageSize: 'Sahifa hajmi',
};

/** Exact API messages and their Uzbek text. */
const EXACT_MESSAGES: Record<string, string> = {
  'Invalid credentials': "Email yoki parol noto'g'ri",
  'Email already registered': "Bu email bilan hisob allaqachon ochilgan",
  'Email already exists': "Bu email bilan hisob allaqachon ochilgan",
  'Role is reserved': "Bu rol bilan ro'yxatdan o'tib bo'lmaydi",
  'Only admins can change roles': "Rolni faqat admin o'zgartira oladi",
  'Only completed visits can be rated': 'Faqat yakunlangan qabulni baholash mumkin',
  'The doctor already has an appointment at this time':
    "Shifokorda bu vaqtda boshqa navbat bor. Boshqa vaqtni tanlang",
  'The patient already has an appointment at this time':
    "Bemorda bu vaqtda boshqa navbat bor. Boshqa vaqtni tanlang",
  'Appointment not found': 'Navbat topilmadi',
  'Doctor not found': 'Shifokor topilmadi',
  'Doctor profile not found': 'Shifokor profili topilmadi',
  'Department not found': "Bo'lim topilmadi",
  'User not found': 'Foydalanuvchi topilmadi',
  'Notification not found': 'Bildirishnoma topilmadi',
  Forbidden: "Bu amal uchun ruxsatingiz yo'q",
  Unauthorized: 'Qaytadan tizimga kiring',
  'Invalid token': 'Qaytadan tizimga kiring',
};

/** Validation rules as the API words them, and their Uzbek text. */
const RULE_MESSAGES: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
  [/^must be a date in YYYY-MM-DD format$/, () => "2026-12-20 ko'rinishida bo'lishi kerak"],
  [/^must be a real calendar date$/, () => "bunday sana yo'q"],
  [/^must be a time in HH:mm format$/, () => "09:30 ko'rinishida bo'lishi kerak"],
  [/^must be a valid id$/, () => "noto'g'ri tanlangan"],
  [/^must be at most (\d+)$/, (m) => `ko'pi bilan ${m[1]} bo'lishi mumkin`],
  [/^must be at least (\d+)$/, (m) => `kamida ${m[1]} bo'lishi kerak`],
  [/^String must contain at least (\d+) character\(s\)$/, (m) => `kamida ${m[1]} ta belgidan iborat bo'lishi kerak`],
  [/^Password must be at least (\d+) characters$/, (m) => `kamida ${m[1]} ta belgidan iborat bo'lishi kerak`],
  [/^Invalid email$/, () => "email noto'g'ri yozilgan"],
  [/^Required$/, () => "to'ldirilishi shart"],
  [/^startTime must be before endTime$/, () => 'boshlanish vaqti tugash vaqtidan oldin bo\'lishi kerak'],
  [/^the break must fit inside the working hours$/, () => "tanaffus ish vaqti ichida bo'lishi kerak"],
  [/^each day of the week can appear only once$/, () => 'har bir hafta kuni bir marta kiritiladi'],
];

const translateFieldError = (part: string): string | null => {
  const separator = part.indexOf(': ');
  const path = separator > 0 ? part.slice(0, separator) : '';
  const rule = separator > 0 ? part.slice(separator + 2) : part;

  for (const [pattern, toUzbek] of RULE_MESSAGES) {
    const match = rule.match(pattern);
    if (match) {
      // "workingHours.0.endTime" -> the last named field.
      const field = path.split('.').filter((segment) => !/^\d+$/.test(segment)).pop();
      const label = field ? FIELD_LABELS[field] ?? field : '';
      return label ? `${label}: ${toUzbek(match)}` : toUzbek(match);
    }
  }
  return null;
};

const translateMessage = (message: string): string | null => {
  const exact = EXACT_MESSAGES[message];
  if (exact) return exact;

  const status = message.match(/^Cannot change status from (\w+) to (\w+)$/);
  if (status) {
    return `Navbat holatini "${STATUS_LABELS[status[1]] ?? status[1]}"dan "${
      STATUS_LABELS[status[2]] ?? status[2]
    }"ga o'zgartirib bo'lmaydi`;
  }
  const already = message.match(/^Appointment is already (\w+)$/);
  if (already) {
    return `Navbat allaqachon ${STATUS_LABELS[already[1]] ?? already[1]}`;
  }
  const duplicate = message.match(/^(\w+) already exists$/);
  if (duplicate) {
    return `Bu ${(FIELD_LABELS[duplicate[1]] ?? duplicate[1]).toLowerCase()} allaqachon mavjud`;
  }
  if (/^Only admins can change /.test(message)) {
    return "Bu ma'lumotlarni faqat admin o'zgartira oladi";
  }

  // Validation: one or more "field: rule" parts joined by ", ".
  const parts = message.split(/, (?=\w[\w.]*: )/);
  const translated = parts.map(translateFieldError);
  if (translated.every((part): part is string => part !== null)) {
    return translated.join('; ');
  }
  return null;
};

const byStatus = (info: ApiErrorInfo, fallback: string): string => {
  if (info.timedOut) return "Server javob bermadi. Birozdan keyin qayta urinib ko'ring";
  if (info.status === undefined) return "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring";
  if (info.status === 401) return 'Qaytadan tizimga kiring';
  if (info.status === 403) return "Bu amal uchun ruxsatingiz yo'q";
  if (info.status === 404) return 'Ma\'lumot topilmadi';
  if (info.status === 413) return 'Yuborilgan fayl yoki matn juda katta';
  if (info.status === 429) return "So'rovlar juda ko'p. Birozdan keyin qayta urinib ko'ring";
  if (info.status >= 500) return "Serverda xatolik yuz berdi. Birozdan keyin qayta urinib ko'ring";
  return fallback;
};

/** Picks the Uzbek message to show for an API error. */
export const describeApiError = (info: ApiErrorInfo, fallback: string): string => {
  if (info.message) {
    const translated = translateMessage(info.message.trim());
    if (translated) return translated;
  }
  return byStatus(info, fallback);
};
