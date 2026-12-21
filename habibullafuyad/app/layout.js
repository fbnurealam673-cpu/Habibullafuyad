import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import './globals.css';
export async function generateMetadata(){const S=await getSettings();return {title:S.meta_title||S.site_name||BRAND,description:S.meta_description||undefined,icons:S.favicon?{icon:S.favicon}:undefined};}
export default function RootLayout({children}){return <html lang="bn"><head><link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600&display=swap" rel="stylesheet"/></head><body className="bg-gray-50 text-gray-900">{children}</body></html>}
