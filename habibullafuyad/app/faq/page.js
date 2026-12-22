import HomeView from '@/components/HomeView';
export const dynamic='force-dynamic';
export const metadata={title:'সাধারণ জিজ্ঞাসা',description:'সচরাচর জিজ্ঞাসিত প্রশ্ন ও উত্তর।'};
export default function Page({searchParams}){return <HomeView only="faq" searchParams={searchParams}/>;}
