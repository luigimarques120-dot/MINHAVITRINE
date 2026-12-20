import StorePage from '../../page';
export const dynamic='force-dynamic';
export default async function Page({params}){const {slug,product}=await params;return <StorePage params={Promise.resolve({slug})} productSegment={product}/>;}
