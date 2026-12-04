
import {
  authorizeAdmin,
  corsHeaders,
  jsonResponse,
} from "../_shared/admin-auth.ts";

type InputRow = Record<string, unknown>;

type ImportRequest = {
  sourceType: "google_sheets" | "csv" | "excel";
  sourceName: string;
  spreadsheetId?: string;
  sheetId?: string;
  sourceUrl?: string;
  fileName?: string;
  rows: InputRow[];
  consentConfirmed?: boolean;
  columnMapping?: {
    name?: string;
    phone?: string;
    consent?: string;
  };
};

const NAME_HEADERS = [
  "name",
  "full name",
  "fullname",
  "contact name",
  "customer name",
  "first name",
];

const PHONE_HEADERS = [
  "phone",
  "mobile",
  "mobile number",
  "phone number",
  "contact number",
  "whatsapp",
  "whatsapp number",
];

const CONSENT_HEADERS = [
  "consent",
  "opt in",
  "opt-in",
  "whatsapp consent",
  "whatsapp opt in",
  "permission",
  "subscribed",
];

function normalizeHeader(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function findColumn(
  rows: InputRow[],
  candidates: string[],
  manual?: string,
): string | null {
  const keys = Object.keys(rows[0] || {});

  if (manual) {
    return keys.find(
      (key) =>
        normalizeHeader(key) === normalizeHeader(manual),
    ) || null;
  }

  return (
    keys.find((key) =>
      candidates.includes(normalizeHeader(key))
    ) || null
  );
}

function normalizePhone(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  let phone = String(value).trim();

  if (!phone) return null;

  phone = phone.replace(/[\s\-().]/g, "");

  if (phone.startsWith("00")) {
    phone = "+" + phone.slice(2);
  }

  if (phone.startsWith("+")) {
    phone = "+" + phone.slice(1).replace(/\D/g, "");
  } else {
    phone = phone.replace(/\D/g, "");

    // Default country for 10-digit local numbers: India.
    if (phone.length === 10) {
      phone = "+91" + phone;
    } else if (
      phone.length === 12 &&
      phone.startsWith("91")
    ) {
      phone = "+" + phone;
    } else {
      return null;
    }
  }

  // E.164 format validation.
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return null;
  }

  return phone;
}

function isOptedOut(value: unknown): boolean {
  const normalized = String(value ?? "")
    .toLowerCase()
    .trim();

  return [
    "no",
    "false",
    "0",
    "opted out",
    "opt-out",
    "optout",
    "unsubscribed",
    "declined",
  ].includes(normalized);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      {
        success: false,
        error: "Method not allowed",
      },
      405,
    );
  }

  const auth = await authorizeAdmin(req);

  if (!auth.authorized) {
    return auth.response;
  }

  const { adminClient, user } = auth.data;

  let importId: string | null = null;

  try {
    const body = await req.json() as ImportRequest;

    const allowedSources = [
      "google_sheets",
      "csv",
      "excel",
    ];

    if (!allowedSources.includes(body.sourceType)) {
      return jsonResponse(
        {
          success: false,
          error: "Invalid source type",
        },
        400,
      );
    }

    if (!body.sourceName?.trim()) {
      return jsonResponse(
        {
          success: false,
          error: "Import name is required",
        },
        400,
      );
    }

    if (body.consentConfirmed !== true) {
      return jsonResponse(
        {
          success: false,
          error:
            "Please confirm that all imported contacts have opted in to receive WhatsApp messages.",
        },
        400,
      );
    }

    if (
      !Array.isArray(body.rows) ||
      body.rows.length === 0
    ) {
      return jsonResponse(
        {
          success: false,
          error: "No contact rows provided",
        },
        400,
      );
    }

    if (body.rows.length > 10000) {
      return jsonResponse(
        {
          success: false,
          error: "Maximum 10,000 rows per import",
        },
        400,
      );
    }

    const rows = body.rows.filter(
      (row) =>
        row &&
        typeof row === "object" &&
        !Array.isArray(row),
    );

    if (rows.length === 0) {
      return jsonResponse(
        {
          success: false,
          error: "No valid spreadsheet rows found",
        },
        400,
      );
    }

    const nameColumn = findColumn(
      rows,
      NAME_HEADERS,
      body.columnMapping?.name,
    );

    const phoneColumn = findColumn(
      rows,
      PHONE_HEADERS,
      body.columnMapping?.phone,
    );

    // Consent column is optional.
    const consentColumn = findColumn(
      rows,
      CONSENT_HEADERS,
      body.columnMapping?.consent,
    );

    if (!phoneColumn) {
      return jsonResponse(
        {
          success: false,
          error:
            "Phone column not detected. Provide columnMapping.phone.",
          availableColumns: Object.keys(rows[0]),
        },
        400,
      );
    }

    // Create import record first.
    const { data: importRecord, error: importError } =
      await adminClient
        .from("outreach_imports")
        .insert({
          source_type: body.sourceType,
          source_name: body.sourceName.trim(),
          spreadsheet_id: body.spreadsheetId || null,
          sheet_id: body.sheetId || null,
          source_url: body.sourceUrl || null,
          file_name: body.fileName || null,
          imported_by: user.id,
          status: "processing",
          total_rows: rows.length,
          snapshot: {
            column_mapping: {
              name: nameColumn,
              phone: phoneColumn,
              consent: consentColumn,
            },
            consent_confirmed: true,
            consent_confirmed_by: user.id,
            imported_at: new Date().toISOString(),
            original_row_count: rows.length,
          },
        })
        .select("id")
        .single();

    if (importError || !importRecord) {
      throw importError ||
        new Error("Could not create import record");
    }

    importId = importRecord.id;

    const normalizedRows = rows.map((row, index) => {
      const rawName = nameColumn
        ? row[nameColumn]
        : null;

      const rawPhone = row[phoneColumn];

      const name =
        rawName === null || rawName === undefined
          ? null
          : String(rawName).trim() || null;

      const phone =
        rawPhone === null || rawPhone === undefined
          ? ""
          : String(rawPhone).trim();

      return {
        rowNumber: index + 2,
        rawData: row,
        name,
        phone,
        normalizedPhone: normalizePhone(rawPhone),
        consentValue: consentColumn
          ? row[consentColumn]
          : undefined,
      };
    });

    const seenPhones = new Set<string>();

    const uniquePhones = [
      ...new Set(
        normalizedRows
          .map((row) => row.normalizedPhone)
          .filter(
            (phone): phone is string =>
              Boolean(phone),
          ),
      ),
    ];

    const existingContacts = new Map<string, any>();

    // Fetch existing contacts in safe batches.
    for (
      let i = 0;
      i < uniquePhones.length;
      i += 500
    ) {
      const batch = uniquePhones.slice(i, i + 500);

      const { data, error } = await adminClient
        .from("outreach_contacts")
        .select(
          "id,phone_normalized,opted_out,last_contacted_at,metadata",
        )
        .in("phone_normalized", batch);

      if (error) throw error;

      for (const contact of data || []) {
        existingContacts.set(
          contact.phone_normalized,
          contact,
        );
      }
    }

    const contactInsertMap = new Map<string, any>();
    const preparedRows: any[] = [];

    let eligibleCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;
    let alreadyContactedCount = 0;
    let optedOutCount = 0;

    for (const row of normalizedRows) {
      const phone = row.normalizedPhone;

      let rowStatus = "eligible";
      let reason: string | null = null;
      let contactId: string | null = null;

      if (!phone) {
        rowStatus = "invalid";
        reason = "Invalid phone number";
        invalidCount++;
      } else if (seenPhones.has(phone)) {
        rowStatus = "duplicate_in_file";
        reason = "Duplicate number in this import";
        duplicateCount++;
      } else {
        seenPhones.add(phone);

        const existing = existingContacts.get(phone);

        const rowOptedOut = isOptedOut(
          row.consentValue,
        );

        if (existing?.opted_out || rowOptedOut) {
          rowStatus = "opted_out";
          reason = "Contact has previously opted out";
          optedOutCount++;
        } else if (existing?.last_contacted_at) {
          rowStatus = "already_contacted";
          reason = "Contact was contacted previously";
          alreadyContactedCount++;
        } else if (existing) {
          rowStatus = "global_duplicate";
          reason =
            "Contact already exists in another import";
          duplicateCount++;
        }

        if (existing) {
          contactId = existing.id;
        } else {
          contactInsertMap.set(phone, {
            name: row.name,
            phone: row.phone,
            phone_normalized: phone,
            opted_out: rowOptedOut,
            metadata: {
              consent_status: rowOptedOut
                ? "opted_out"
                : "opted_in",
              consent_source: "admin_confirmed_import",
              consent_confirmed_by: user.id,
              consent_confirmed_at:
                new Date().toISOString(),
            },
          });
        }
      }

      if (rowStatus === "eligible") {
        eligibleCount++;
      }

      preparedRows.push({
        import_id: importId,
        contact_id: contactId,
        source_row_number: row.rowNumber,
        raw_data: row.rawData,
        detected_name: row.name,
        detected_phone: row.phone,
        normalized_phone: phone,
        row_status: rowStatus,
        exclusion_reason: reason,
      });
    }

    // Insert new global contacts.
    const newContacts = [
      ...contactInsertMap.values(),
    ];

    for (
      let i = 0;
      i < newContacts.length;
      i += 500
    ) {
      const batch = newContacts.slice(i, i + 500);

      const { error } = await adminClient
        .from("outreach_contacts")
        .upsert(batch, {
          onConflict: "phone_normalized",
          ignoreDuplicates: true,
        });

      if (error) throw error;
    }

    // Resolve contact IDs after upsert.
    const newPhoneNumbers = [
      ...contactInsertMap.keys(),
    ];

    for (
      let i = 0;
      i < newPhoneNumbers.length;
      i += 500
    ) {
      const batch = newPhoneNumbers.slice(i, i + 500);

      const { data, error } = await adminClient
        .from("outreach_contacts")
        .select("id,phone_normalized")
        .in("phone_normalized", batch);

      if (error) throw error;

      for (const contact of data || []) {
        existingContacts.set(
          contact.phone_normalized,
          contact,
        );
      }
    }

    // Attach resolved contact IDs.
    for (const row of preparedRows) {
      if (
        !row.contact_id &&
        row.normalized_phone
      ) {
        const contact = existingContacts.get(
          row.normalized_phone,
        );

        if (contact) {
          row.contact_id = contact.id;
        }
      }
    }

    // Insert import rows in batches.
    for (
      let i = 0;
      i < preparedRows.length;
      i += 500
    ) {
      const batch = preparedRows.slice(i, i + 500);

      const { error } = await adminClient
        .from("outreach_import_rows")
        .insert(batch);

      if (error) throw error;
    }

    const excludedCount = preparedRows.filter(
      (row) => row.row_status === "excluded",
    ).length;

    // Complete import record.
    const { error: updateError } = await adminClient
      .from("outreach_imports")
      .update({
        status: "completed",
        total_rows: preparedRows.length,
        eligible_count: eligibleCount,
        invalid_count: invalidCount,
        duplicate_count: duplicateCount,
        already_contacted_count:
          alreadyContactedCount,
        error_message: null,
      })
      .eq("id", importId);

    if (updateError) throw updateError;

    // Audit log.
    const { error: auditError } = await adminClient
      .from("outreach_audit_logs")
      .insert({
        actor_id: user.id,
        action: "contacts_imported",
        entity_type: "outreach_import",
        entity_id: importId,
        details: {
          total_rows: preparedRows.length,
          eligible_count: eligibleCount,
          invalid_count: invalidCount,
          duplicate_count: duplicateCount,
          already_contacted_count:
            alreadyContactedCount,
          opted_out_count: optedOutCount,
          excluded_count: excludedCount,
          consent_confirmed: true,
        },
      });

    if (auditError) {
      console.error(
        "Import audit log failed:",
        auditError,
      );
    }

    return jsonResponse({
      success: true,
      importId,
      summary: {
        total: preparedRows.length,
        eligible: eligibleCount,
        invalid: invalidCount,
        duplicates: duplicateCount,
        alreadyContacted: alreadyContactedCount,
        optedOut: optedOutCount,
        excluded: excludedCount,
      },
      detectedColumns: {
        name: nameColumn,
        phone: phoneColumn,
        consent: consentColumn,
      },
    });
  } catch (error) {
    console.error("Outreach import failed:", error);

    if (importId) {
      await adminClient
        .from("outreach_imports")
        .update({
          status: "failed",
          error_message: error instanceof Error
            ? error.message
            : "Unknown import error",
        })
        .eq("id", importId);
    }

    return jsonResponse(
      {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Import failed",
        importId,
      },
      500,
    );
  }
});
