export function makeSlug(input = "") {
  return input
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function cleanCustomDomain(input = "") {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

export function buildVendorDefaultUrl(slug, reqOrigin = "") {
  const cleanSlug = makeSlug(slug);
  const rootDomain = (process.env.ROOT_DOMAIN || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");

  // মেইন ডোমেইন কানেক্ট করা থাকলে সাবডোমেইন URL দেবে
  if (rootDomain && !rootDomain.endsWith(".vercel.app") && rootDomain !== "localhost") {
    return `https://${cleanSlug}.${rootDomain}`;
  }

  // টেস্টিং মোডে পাথ-ভিত্তিক URL দেবে
  const base = reqOrigin || "https://habibullafuyad.vercel.app";
  return `${base}/store/${cleanSlug}`;
}

export async function syncUserDefaultSite(db, userId, username, reqOrigin = "") {
  const slug = makeSlug(username);
  if (!slug) return null;

  const defaultUrl = buildVendorDefaultUrl(slug, reqOrigin);

  await db.execute(
    `UPDATE stores
     SET subdomain = COALESCE(NULLIF(subdomain, ''), ?),
         default_domain = COALESCE(NULLIF(default_domain, ''), ?)
     WHERE user_id = ?`,
    [slug, defaultUrl, userId]
  );

  return { slug, defaultUrl };
}
