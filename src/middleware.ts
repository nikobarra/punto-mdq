

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
// import { adminAuth } from '@/lib/firebase-server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  // Server-side token verification will now be handled in Server Actions/Components
  // to avoid running firebase-admin in the edge runtime.

  // const token = request.cookies.get('firebaseIdToken')?.value;
  // if (token) {
  //   try {
  //     // This will fail in the edge runtime
  //     // const decodedToken = await adminAuth.verifyIdToken(token);
  //     // const claims = {
  //     //   uid: decodedToken.uid,
  //     //   email: decodedToken.email,
  //     //   name: decodedToken.name,
  //     //   customClaims: decodedToken
  //     // };
  //     // const encodedClaims = Buffer.from(JSON.stringify(claims)).toString('base64');
  //     // response.headers.set('Authorization', `Bearer ${encodedClaims}`);
  //   } catch (error) {
  //     // Token is invalid, clear the cookie
  //     response.cookies.delete('firebaseIdToken');
  //   }
  // }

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
