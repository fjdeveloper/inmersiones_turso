import { clerkMiddleware, createRouteMatcher } from '@clerk/astro/server';

const isProtectedRoute = createRouteMatcher([
  '/privado/libro',
  '/privado/nueva',
  '/privado/edicion/(.*)',
  '/privado/usuarios',
  '/privado/inmersiones/(.*)',
  '/api/inmersiones.json',
  '/api/usuarios.json',
  '/api/export-csv.csv',
]);

export const onRequest = clerkMiddleware((auth, context) => {
  // Check if the request is for a protected route
  const { userId, redirectToSignIn } = auth();

  // evita páginas protegidas cuando no está logeado
  if (!userId && isProtectedRoute(context.request)) {
    // If the user is not authenticated and the route is protected, redirect to the sign-in page
    return redirectToSignIn();
  }

  // evita páginas no protegidas cuando está logueado
  if (userId && !isProtectedRoute(context.request)) {
    return Response.redirect(
      new URL(`/privado/libro`, context.request.url),
      302
    );
  }

  // If the user is authenticated or the route is not protected, continue with the request
  return;
});
