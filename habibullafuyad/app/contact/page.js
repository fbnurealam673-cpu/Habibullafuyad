import PageView,{pageMeta} from '@/components/PageView';
export const dynamic='force-dynamic';
export const generateMetadata=()=>pageMeta('contact');
export default function Contact({searchParams}){return <PageView slug="contact" sp={searchParams} base="/contact"/>;}
