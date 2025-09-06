
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { adminAuth } from '@/lib/firebase-server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const token = request.cookies.get('firebaseIdToken')?.value;

  if (token) {
    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      // We encode the user's claims into a simple base64 string to pass in headers.
      // This is a "trick" to pass user data to server components without needing to re-verify the token everywhere.
      const claims = { 
        uid: decodedToken.uid, 
        email: decodedToken.email,
        name: decodedToken.name,
        customClaims: decodedToken
      };
      const encodedClaims = Buffer.from(JSON.stringify(claims)).toString('base64');
      response.headers.set('Authorization', `Bearer ${encodedClaims}`);
    } catch (error) {
      // Token is invalid, clear the cookie
      response.cookies.delete('firebaseIdToken');
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
