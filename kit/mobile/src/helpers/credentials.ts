/**
 * Credentials come from environment variables ONLY, never from code, data or feature files.
 *   export APP_USER_EMAIL='<email>'
 *   export APP_USER_PASSWORD='<password>'
 * A role "admin" reads APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD, and so on. Single quotes stop the shell expanding "!".
 */
export interface Credentials {
    email: string;
    password: string;
}

export function credentialsFor(role = 'user'): Credentials {
    const prefix = `APP_${role.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
    const email = process.env[`${prefix}_EMAIL`];
    const password = process.env[`${prefix}_PASSWORD`];
    const missing = [!email && `${prefix}_EMAIL`, !password && `${prefix}_PASSWORD`].filter(Boolean);
    if (missing.length) {
        throw new Error(`Missing environment variable(s): ${missing.join(', ')}. Export them before running @signed-in scenarios.`);
    }
    return { email: email as string, password: password as string };
}
