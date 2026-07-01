import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt, StrategyOptions } from "passport-jwt";
import { envConfig } from "./env.config";
import { findByIdUserService } from "../services/user.service";

const Env = envConfig();

interface JwtPayload {
  userId: string;
}

const options: StrategyOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: Env.JWT_SECRET,
  audience: ["user"],
  algorithms: ["HS256"],
};

passport.use(
  new JwtStrategy(options, async (payload: JwtPayload, done) => {
    try {
      if (!payload.userId) {
        return done(null, false, { message: "Invalid token payload" });
      }

      const user = await findByIdUserService(payload.userId);

      if (!user) {
        return done(null, false);
      }

      return done(null, user as any); // ← FIX
    } catch (error) {
      return done(error, false);
    }
  })
);

// FIX: Do not require password type inside serialization
passport.serializeUser((user: any, done) => {
  done(null, user);
});

passport.deserializeUser((user: any, done) => {
  done(null, user);
});

export const passportAuthenticateJwt = passport.authenticate("jwt", {
  session: false,
});

export default passport;
