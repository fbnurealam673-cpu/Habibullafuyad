import { NextResponse } from "next/server";
import { cleanCustomDomain, makeSlug } from "@/lib/vendorSite";
// import db from "@/lib/db";
// import { getSessionUser } from "@/lib/auth";

export async function POST(req) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const subdomain = body.subdomain ? makeSlug(body.subdomain) : null;
    const customDomain = body.custom_domain
      ? cleanCustomDomain(body.custom_domain)
      : null;

    if (subdomain) {
      const [dupSub] = await db.execute(
        `SELECT id FROM stores WHERE LOWER(subdomain) = ? AND user_id != ? LIMIT 1`,
        [subdomain, user.id]
      );
      if (dupSub.length > 0) {
        return NextResponse.json(
          { error: "Subdomain already in use" },
          { status: 409 }
        );
      }
    }

    if (customDomain) {
      const [dupDom] = await db.execute(
        `SELECT id FROM stores WHERE LOWER(custom_domain) = ? AND user_id != ? LIMIT 1`,
        [customDomain, user.id]
      );
      if (dupDom.length > 0) {
        return NextResponse.json(
          { error: "Custom domain already in use" },
          { status: 409 }
        );
      }
    }

    await db.execute(
      `UPDATE stores
       SET subdomain = COALESCE(?, subdomain),
           custom_domain = ?
       WHERE user_id = ?`,
      [subdomain, customDomain || null, user.id]
    );

    return NextResponse.json({
      success: true,
      subdomain,
      custom_domain: customDomain || null,
    });
  } catch (err) {
    console.error("Domain save error:", err);
    return NextResponse.json(
      { error: "Failed to save domain" },
      { status: 500 }
    );
  }
}
