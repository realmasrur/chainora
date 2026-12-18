import StatusBoard from "@/components/StatusBoard";
export const metadata={title:"System status · Chainora"};
export default function Page(){return <div><h1 className="text-3xl sm:text-4xl font-light mb-1">System status</h1><p className="text-sm text-neutral-500 mb-6">Live health of the data Chainora depends on.</p><StatusBoard/></div>}
