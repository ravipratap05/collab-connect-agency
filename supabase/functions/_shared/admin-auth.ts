
import { createClient } from "npm:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

type AuthorizedAdmin = {
  user: {
    id: string;
    email?: string;
  };
  adminClient: ReturnType<typeof createClient>;
};

type AuthResult =
  | { authorized: true; data: AuthorizedAdmin }
  | { authorized: false; response: Response };

export async function authorizeAdmin(
  req: Request,
): Promise<AuthResult> {
  try {
    const authHeader = req.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return {
        authorized: false,
        response: jsonResponse(
          { success: false, error: "Authentication required" },
          401,
        ),
      };
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return {
        authorized: false,
        response: jsonResponse(
          { success: false, error: "Invalid authorization token" },
          401,
        ),
      };
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("Required Supabase environment variables missing");

      return {
        authorized: false,
        response: jsonResponse(
          { success: false, error: "Server configuration error" },
          500,
        ),
      };
    }

    // Verify the actual user using Supabase Auth.
    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser(token);

    if (authError || !user) {
      return {
        authorized: false,
        response: jsonResponse(
          { success: false, error: "Invalid or expired session" },
          401,
        ),
      };
    }

    // Reuse the existing public.is_admin() authorization logic.
    const { data: isAdmin, error: adminError } =
      await userClient.rpc("is_admin");

    if (adminError || isAdmin !== true) {
      return {
        authorized: false,
        response: jsonResponse(
          { success: false, error: "Admin access required" },
          403,
        ),
      };
    }

    // Create privileged client only after admin verification.
    const adminClient = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    return {
      authorized: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
        },
        adminClient,
      },
    };
  } catch (error) {
    console.error("Admin authorization error:", error);

    return {
      authorized: false,
      response: jsonResponse(
        { success: false, error: "Authorization failed" },
        500,
      ),
    };
  }
}
