"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

export default function MyBookingPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()

  useEffect(() => {
    router.replace(`/${slug}/history`)
  }, [slug, router])

  return null
}
