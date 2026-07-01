import bcrypt from "bcryptjs";

// Функція для хешування пароля
export const hashValue = async (value: string, saltRounds: number = 10) => {
  return await bcrypt.hash(value, saltRounds);
};

// Функція для порівняння пароля з хешем
export const compareValue = async (value: string, hashedValue: string) => {
  return await bcrypt.compare(value, hashedValue);
};
