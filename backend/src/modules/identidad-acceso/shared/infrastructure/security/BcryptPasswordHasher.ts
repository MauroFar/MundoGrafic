import bcrypt from "bcryptjs";
import type { PasswordHasher } from "../../../application/ports/PasswordHasher";

export class BcryptPasswordHasher implements PasswordHasher {
  async hash(value: string): Promise<string> {
    return bcrypt.hash(value, 10);
  }

  async verify(value: string, hashedValue: string): Promise<boolean> {
    return bcrypt.compare(value, hashedValue);
  }
}
