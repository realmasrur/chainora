import "./globals.css";import "driver.js/dist/driver.css";import {IBM_Plex_Sans} from "next/font/google";
const f=IBM_Plex_Sans({subsets:["latin"],weight:["300","400","500","600"],variable:"--font-sans"});
export const metadata={title:"Chainora — Solana insight engine",openGraph:{images:["/og/fee-eff"]}};
export default function L({children}:{children:React.ReactNode}){return <html lang="en" className={f.variable}><body className="font-sans">{children}</body></html>}
