import HomeView from '@/components/HomeView';
export const dynamic='force-dynamic';
export const metadata={title:'টপ সেলিং প্রোডাক্ট',description:'সবচেয়ে বেশি বিক্রি হওয়া প্রোডাক্ট দেখুন।'};
export default function Page({searchParams}){return <HomeView only="products" searchParams={searchParams}/>;}
