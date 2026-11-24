export const MAX_FILE: number;
export const MAX_BODY: number;
export function validPdf(name: string, type: string, bytes: Buffer): boolean;
export function tokenId(token: string): string;
export function readLimited(request: Request): Promise<FormData>;
