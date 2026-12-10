"use client";import {startTour} from "@/lib/tour";
export default function FooterTour(){return <button onClick={startTour} className="text-left min-h-[44px] hover:text-neutral-900">Take the tour</button>}
