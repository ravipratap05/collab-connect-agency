
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "./server";

export const getAdminSession = createServerFn({
  method: "GET",
}).handler(async () => {
  try {
    const supabase = createClient();

    const { data: claimsData, error: claimsError } =
      await supabase.auth.getClaims();

    if (claimsError || !claimsData?.claims?.sub) {
      return false;
    }

    const userId = claimsData.claims.sub;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();

    if (profileError || profile?.role !== "admin") {
      return false;
    }

    return true;
  } catch {
    return false;
  }
});
