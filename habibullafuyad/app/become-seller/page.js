import HomeView from '@/components/HomeView';
export const dynamic='force-dynamic';
export const metadata={title:'সেলার হোন',description:'আমাদের প্যাকেজ দেখে সেলার হিসেবে রেজিস্টার করুন।'};
export default function Page({searchParams}){return <HomeView only="plans" searchParams={searchParams}/>;}
