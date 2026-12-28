'use client'

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

export default function MarqueeGate({ children }: { children: ReactNode }) {
    const pathname = usePathname()

    return pathname === "/" ? <>{children}</> : null
}