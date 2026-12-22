import {headers} from 'next/headers';
export const dynamic='force-dynamic';
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/dashboard','/api/']},sitemap:'https://'+headers().get('host')+'/sitemap.xml'};}
