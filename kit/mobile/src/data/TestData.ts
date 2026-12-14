/**
 * Inputs and expected UI text, by id. Feature files refer to rows by id; steps look them up with TestData.byId().
 * Credentials never go here: roles name the account, and credentials.ts reads it from environment variables.
 * Check each row against the live app before adding it. Mark unverified rows `// TODO verify`.
 */
export interface DataSet {
    id: string;
    /** Account role whose credentials to use (APP_<ROLE>_EMAIL / _PASSWORD), when the row signs in. */
    role?: string;
    email?: string;
    password?: string;
    expected: Record<string, string>;
}

const SIGN_IN: DataSet[] = [
    { id: 'valid-user', role: 'user', expected: { greetingStartsWith: 'Hi' } },
    { id: 'wrong-password', role: 'user', password: 'not-the-password-1', expected: { error: 'Email or password is incorrect' } },
    { id: 'unknown-email', email: 'nobody@example.com', password: 'whatever-1', expected: { error: 'Email or password is incorrect' } },
];

const ALL = [...SIGN_IN];

export const TestData = {
    byId(id: string): DataSet {
        const row = ALL.find(d => d.id === id);
        if (!row) throw new Error(`No test data with id "${id}". Add it to src/data/TestData.ts.`);
        return row;
    },
    signIn: SIGN_IN,
};
