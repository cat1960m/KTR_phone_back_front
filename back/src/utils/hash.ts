import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

export const checkPassword = async(password: string, hashedPassword: string)=> {
    return await bcrypt.compare(password, hashedPassword);
}