import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware simplu pentru NextAuth v5
// Pentru protecție avansată, verificările se fac în fiecare route individual
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Permite accesul la rutele publice
  if (
    path.startsWith('/auth') ||
    path.startsWith('/_next') ||
    path.startsWith('/api/auth')
  ) {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
