"use client"

import { useEffect } from "react"
import { useAuth } from "@/lib/auth-context" // Adjust path if needed
import { useRouter, usePathname } from "next/navigation"
import { Loader2 } from "lucide-react" // For a loading spinner

interface AuthGuardProps {
  children: React.ReactNode
}

const PUBLIC_PATHS = ['/', '/sign-in', '/sign-up', '/forgot-password']; // Add any other public paths

export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading) {
      const pathIsProtected = !PUBLIC_PATHS.includes(pathname);
      
      if (!user && pathIsProtected) {
        // If no user and path is protected, redirect to sign-in
        router.push("/sign-in")
      } else if (user && PUBLIC_PATHS.includes(pathname) && pathname !== '/sign-up/success') { // Allow access to success page after signup
        // If user is logged in and tries to access public auth pages (like sign-in), redirect to dashboard
        router.push("/dashboard") // Or your main app page
      }
    }
  }, [user, isLoading, router, pathname])

  if (isLoading) {
    // Optional: Show a global loading spinner while checking auth state
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }
  
  // If user is not logged in and trying to access a protected route,
  // children might render briefly before redirect.
  // To prevent this, you can conditionally render children:
  const pathIsProtected = !PUBLIC_PATHS.includes(pathname);
  
  if (!user && pathIsProtected) {
      return ( // Or return a loading spinner again, or null
        <div className="flex items-center justify-center h-screen">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ); 
  }


  return <>{children}</>
}
