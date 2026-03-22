"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Navbar from "@/components/Navbar"
import FeatureCards from "@/components/FeatureCards"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Eye, EyeOff } from "lucide-react"

export default function SignUp() {
  return (
    <>
      <div className="hidden lg:block relative min-h-screen bg-[#EEF5F4]">
        <Navbar />
        <div className="relative w-full min-h-screen bg-gradient-to-br from-[#2F44AD] to-[#2B9698] flex items-start pt-40">
          <div className="w-full px-24">
            <div className="text-white max-w-lg text-left">
              <h2 className="text-[48px] font-semibold leading-tight">
                Book your perfect <br />
                <span className="text-[#3FB09C]">Appointment</span> <br />
                in seconds
              </h2>
              <p className="mt-4 text-base opacity-90">
                Experience seamless scheduling with our modern reservation system.
              </p>
            </div>
          </div>
          <FeatureCards />
        </div>
        <div className="pr-3 relative z-10 lg:-mt-[700px]">
          <div className="flex justify-end items-center min-h-screen lg:pr-30">
            <SignUpCard />
          </div>
          <svg
            className="absolute bottom-0 left-0 w-full z-0 pointer-events-none"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
          >
            <path
              fill="#EEF5F4"
              d="M0,192L80,176C160,160,320,128,480,133.3C640,139,800,181,960,208C1120,235,1280,245,1360,250.7L1440,256L1440,320L0,320Z"
            />
          </svg>
        </div>
      </div>

      <div className="lg:hidden relative min-h-screen bg-gradient-to-br from-[#2F44AD] to-[#2B9698] flex flex-col">
        <div className="w-full h-16 bg-white flex items-center px-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/bookngo_logo.png"
              alt="BookNGo Logo"
              width={48}
              height={48}
              className="w-10 h-10"
            />
            <h1 className="font-semibold text-2xl bg-gradient-to-r from-[#2B9698] to-[#2F44AD] text-transparent bg-clip-text">
              BookNGo
            </h1>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <SignUpCard />
        </div>
      </div>
    </>
  )
}

function SignUpCard() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    const form = e.currentTarget
    const firstName = (form.elements.namedItem("firstName") as HTMLInputElement).value
    const lastName = (form.elements.namedItem("lastName") as HTMLInputElement).value
    const phone = (form.elements.namedItem("phone") as HTMLInputElement).value
    const email = (form.elements.namedItem("email") as HTMLInputElement).value
    const password = (form.elements.namedItem("password") as HTMLInputElement).value
    const confirmPassword = (form.elements.namedItem("confirmPassword") as HTMLInputElement).value

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, first_name: firstName, last_name: lastName, phone }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result.error ?? "Registration failed")
        return
      }

      toast.success("Account created! Please check your email to verify your account.")
      router.push("/")
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-sm rounded-3xl shadow-xl">
      <CardHeader className="pb-0">
        <CardTitle className="text-2xl font-semibold text-center">Sign Up</CardTitle>
      </CardHeader>

      <CardContent className="pt-4">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3">
            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600">
                {error}
              </div>
            )}

            <Input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="First Name"
              required
              className="bg-gray-100 border-0 rounded-xl"
            />

            <Input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="Last Name"
              required
              className="bg-gray-100 border-0 rounded-xl"
            />

            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="Phone Number"
              required
              className="bg-gray-100 border-0 rounded-xl"
            />

            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email Address"
              required
              className="bg-gray-100 border-0 rounded-xl"
            />

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                required
                minLength={8}
                className="bg-gray-100 border-0 rounded-xl pr-10"
              />
              <Button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                variant="ghost"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 h-auto"
              >
                {showPassword ? (
                  <EyeOff size={18} className="text-gray-400" />
                ) : (
                  <Eye size={18} className="text-gray-400" />
                )}
              </Button>
            </div>

            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                required
                minLength={8}
                className="bg-gray-100 border-0 rounded-xl pr-10"
              />
              <Button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                variant="ghost"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 h-auto"
              >
                {showConfirm ? (
                  <EyeOff size={18} className="text-gray-400" />
                ) : (
                  <Eye size={18} className="text-gray-400" />
                )}
              </Button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full mt-4 text-white rounded-lg py-2 font-medium bg-gradient-to-r from-[#409689] to-[#2F46AC] hover:from-[#2F46AC] hover:to-[#409689] transition-colors duration-300"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex-col gap-2">
        <div className="w-full mt-2 pt-2">
          <p className="text-sm text-center text-gray-600">
            Already have an account?{" "}
            <Link href="/" className="text-[#409689] font-medium hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </CardFooter>
    </Card>
  )
}
