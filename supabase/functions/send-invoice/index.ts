
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify the caller's authenticated user.
    const authResponse = await fetch(
      `${supabaseUrl}/auth/v1/user`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: authHeader,
        },
      }
    );

    if (!authResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const user = await authResponse.json();

    // Verify admin role from the database.
    const profileResponse = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}`,
      {
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
      }
    );

    if (!profileResponse.ok) {
      throw new Error("Could not verify admin permissions.");
    }

    const profiles = await profileResponse.json();

    if (!profiles?.length || profiles[0].role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { invoiceId } = await req.json();

    if (!invoiceId) {
      throw new Error("Invoice ID is required.");
    }

    // Fetch invoice and client using server-side credentials.
    const invoiceResponse = await fetch(
      `${supabaseUrl}/rest/v1/invoices?select=*&id=eq.${encodeURIComponent(invoiceId)}`,
      {
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
      }
    );

    if (!invoiceResponse.ok) {
      throw new Error("Could not fetch invoice.");
    }

    const invoiceRows = await invoiceResponse.json();
    const invoice = invoiceRows?.[0];

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    const clientResponse = await fetch(
      `${supabaseUrl}/rest/v1/clients?select=name,email,business_name&id=eq.${encodeURIComponent(invoice.client_id)}`,
      {
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
      }
    );

    if (!clientResponse.ok) {
      throw new Error("Could not fetch client.");
    }

    const clientRows = await clientResponse.json();
    const client = clientRows?.[0];

    if (!client?.email) {
      throw new Error("Client email address is missing.");
    }

    const resend = new Resend(resendApiKey);

    const amount = Number(invoice.package_price).toFixed(2);
    const currency = invoice.currency || "INR";

    const { data, error } = await resend.emails.send({
      from: "CollabConnect <invoices@collabconnect.co.in>",
      to: [client.email],
      subject: `Invoice ${invoice.invoice_number} from CollabConnect`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#222">
          <div style="background:#552632;padding:25px;color:white">
            <h1 style="margin:0">COLLABCONNECT</h1>
            <p style="margin-bottom:0">Invoice ${invoice.invoice_number}</p>
          </div>
          <div style="padding:25px;border:1px solid #eee">
            <p>Hi ${client.name},</p>
            <p>Please find your invoice details below.</p>
            <h2 style="color:#552632">${currency} ${amount}</h2>
            <p><strong>Package:</strong> ${invoice.package_name}</p>
            <p><strong>Billing Period:</strong> ${invoice.billing_period_start} to ${invoice.billing_period_end}</p>
            <p><strong>Issue Date:</strong> ${invoice.issue_date}</p>
            <p><strong>Due Date:</strong> ${invoice.due_date}</p>
            <p>Thank you for choosing CollabConnect.</p>
          </div>
        </div>
      `,
    });

    if (error) {
      throw new Error(error.message || "Email delivery failed.");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Invoice email sent successfully.",
        emailId: data?.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

