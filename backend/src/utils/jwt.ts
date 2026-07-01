import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";
import { envConfig } from "../config/env.config";

const Env = envConfig();

// Які одиниці часу можна використовувати в expiresIn
type TimeUnit = "s" | "m" | "h" | "d" | "w" | "y";
type TimeString = `${number}${TimeUnit}`;

// Payload токена
export type AccessTokenPayload = {
  userId: string;
};

// Тип для опцій підпису токена
type SignOptionsWithSecret = SignOptions & {
  secret: string;
  expiresIn?: TimeString | number;
};

// Дефолтні параметри JWT
const defaults: SignOptions = {
  audience: "user",
};

// Опції для access-токена
const accessTokenOptions: SignOptionsWithSecret = {
  secret: Env.JWT_SECRET,
  expiresIn: Env.JWT_EXPIRES_IN as TimeString,
};

/**
 * Підписує JWT токен
 */
export function signJwtToken(
  payload: AccessTokenPayload,
  options?: SignOptionsWithSecret
) {
  const opts = options || accessTokenOptions;
  const { secret, ...jwtOptions } = opts;

  // Створюємо токен
  const token = jwt.sign(payload, secret, {
    ...defaults,
    ...jwtOptions,
  });

  // Якщо це access-токен, повертаємо дату закінчення
  let expiresAt: number | undefined;

  const decoded = jwt.decode(token) as JwtPayload | null;

  if (decoded?.exp) {
    expiresAt = decoded.exp * 1000; // переводимо в мс
  }

  return {
    token,
    expiresAt,
  };
}
