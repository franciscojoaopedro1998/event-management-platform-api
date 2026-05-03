



export async function generate_password(password: string): Promise<string> {

    const hash = await Bun.password.hash(password)
    return hash;
}
export async function verify_password(password: string, hash: string): Promise<boolean> {

    const isValid = await Bun.password.verify(hash, password)
    return isValid;
}