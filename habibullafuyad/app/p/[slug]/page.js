import PageView,{pageMeta} from '@/components/PageView';
export const dynamic='force-dynamic';
export const generateMetadata=({params})=>pageMeta(params.slug);
export default function Custom({params,searchParams}){return <PageView slug={params.slug} sp={searchParams} base={'/p/'+params.slug}/>;}
