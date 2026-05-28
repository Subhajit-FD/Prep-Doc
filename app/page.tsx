import Silk from "@/components/core/Silk"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Page() {
  return (
    <div className="relative w-full h-dvh">
      <div className="fixed top-0 left-0 w-full h-full z-1">
        <Silk
          speed={5}
          scale={1}
          color="#114030"
          noiseIntensity={1.5}
          rotation={0}
        />
      </div>
      <div className="main-content absolute top-1/2 left-1/2 transform -translate-1/2 z-10 flex flex-col items-center gap-4">
        <p className="max-w-fit text-sm md:text-sm bg-black/30 text-white backdrop-blur-sm px-2 py-1 rounded-full"><span className="bg-white text-black px-1.5 py-0.5 uppercase rounded-full font-semibold">New</span> Just shipped v1.0</p>
        <h1 className="text-white w-[150%] md:w-full text-2xl md:text-7xl font-bold text-center">AI-Powered <span className="text-primary">AIIMS</span> Preparation Platform</h1>
        <p className="text-xs text-white/40 w-[150%] md:w-full text-center">Start your preparation with the best in class AI based learning platform </p>
        <div className="mt-5">
          <Link href="/dashboard"><Button className="bg-white text-black p-4">Get Started</Button></Link>
        </div>
      </div>
    </div>
  )
}
