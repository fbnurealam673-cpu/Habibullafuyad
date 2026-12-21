import PageView,{pageMeta} from '@/components/PageView';
export const dynamic='force-dynamic';
export const generateMetadata=()=>pageMeta('products');
export default function Products({searchParams}){return <PageView slug="products" sp={searchParams} base="/products"/>;}
