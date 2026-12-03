export interface PasswordHasher {
  hash(value: string): Promise<string>;
  verify(value: string, hashedValue: string): Promise<boolean>;
}
