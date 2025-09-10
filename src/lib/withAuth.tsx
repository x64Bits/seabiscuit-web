import { GetServerSideProps, GetServerSidePropsContext } from "next";
import { createServerClient } from "@supabase/ssr";

export interface AuthProps {
  user: {
    id: string;
    email?: string;
    [key: string]: any;
  };
}

export function withAuth<P extends Record<string, any> = {}>(
  getServerSidePropsFunc?: GetServerSideProps<P>
) {
  return async (context: GetServerSidePropsContext) => {
    const { req, res } = context;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Faltan variables de entorno de Supabase");
      return {
        redirect: {
          destination: "/login",
          permanent: false,
        },
      };
    }

    try {
      // Create Supabase client for server-side
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll: () => {
            const cookies = req.headers.cookie;
            if (!cookies) return [];

            return cookies
              .split(";")
              .map((cookie) => cookie.trim().split("="))
              .filter(([name]) => name.length > 0)
              .map(([name, ...value]) => ({
                name,
                value: value.join("="),
              }));
          },
          setAll: (cookies) => {
            cookies.forEach(({ name, value, options }) => {
              let cookieString = `${name}=${value}`;

              if (options?.expires) {
                cookieString += `; expires=${options.expires.toUTCString()}`;
              }
              if (options?.maxAge) {
                cookieString += `; max-age=${options.maxAge}`;
              }
              if (options?.domain) {
                cookieString += `; domain=${options.domain}`;
              }
              if (options?.path) {
                cookieString += `; path=${options.path}`;
              }
              if (options?.secure) {
                cookieString += `; secure`;
              }
              if (options?.httpOnly) {
                cookieString += `; httponly`;
              }
              if (options?.sameSite) {
                cookieString += `; samesite=${options.sameSite}`;
              }

              res.setHeader("Set-Cookie", cookieString);
            });
          },
        },
      });

      // Get the user from Supabase
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        // If no user or error, redirect to login with the current page as next
        const destination = `/login?next=${encodeURIComponent(
          context.resolvedUrl
        )}`;
        return {
          redirect: {
            destination,
            permanent: false,
          },
        };
      }

      // If there's a custom getServerSideProps function, call it with the user data
      if (getServerSidePropsFunc) {
        const result = await getServerSidePropsFunc(context);

        if ("props" in result) {
          return {
            props: {
              ...result.props,
              user,
            },
          };
        }

        return result;
      }

      // Default: just return the user
      return {
        props: {
          user,
        },
      };
    } catch (error) {
      console.error("Error en withAuth:", error);
      return {
        redirect: {
          destination: "/login",
          permanent: false,
        },
      };
    }
  };
}
