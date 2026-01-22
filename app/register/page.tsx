import { Link } from "react-router-dom"
import { RegisterForm } from "@/components/auth/register-form"
import { SEO } from "@/components/seo/seo"

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEO title="Create Account" description="Join PhotoStream to share and rate photos." />
      <div className="w-full max-w-md relative">
        <div className="absolute -inset-3 bg-gradient-to-br from-primary/30 via-accent/20 to-transparent blur-3xl" />
        {/* Logo/Brand */}
        <div className="relative bg-card/80 backdrop-blur-xl border border-border/60 rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg mb-4">
              PS
            </div>
            <h1 className="text-5xl font-extrabold text-foreground bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent mb-2">
              PhotoStream
            </h1>
            <p className="text-muted-foreground text-base">Join our creative community</p>
          </div>

          {/* Register Form */}
          <RegisterForm />

          {/* Login Link */}
          <div className="mt-8 text-center text-muted-foreground">
            <p>
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
