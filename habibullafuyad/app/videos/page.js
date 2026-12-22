import HomeView from '@/components/HomeView';
export const dynamic='force-dynamic';
export const metadata={title:'ভিডিও',description:'ভিডিও দেখে কাজ শিখুন।'};
export default function Page({searchParams}){return <HomeView only="video" searchParams={searchParams}/>;}
