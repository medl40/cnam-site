import { SignIn, SignUp } from "@clerk/react";
import { Link } from "react-router-dom";
import { Star } from "@/components/Primitives";

const Shell = ({ children }) => (
  <main className="flex min-h-screen" data-testid="auth-page">
    <div className="relative hidden flex-1 overflow-hidden bg-[var(--ink)] lg:flex lg:flex-col lg:justify-between lg:p-14">
      <Link to="/" className="w-fit rounded-2xl bg-white p-3"><img src={`${process.env.PUBLIC_URL}/img/logo.png`} alt="CNAM" className="h-14" /></Link>
      <div className="flex gap-3"><Star color="var(--magenta)" className="h-16 w-16" /><Star color="var(--indigo)" className="h-12 w-12" /><Star color="var(--cyan)" className="h-14 w-14" /></div>
      <p className="font-display text-3xl font-bold text-white">Espace administration · فضاء الإدارة</p>
    </div>
    <div className="flex flex-1 items-center justify-center px-4 py-28 lg:py-10">{children}</div>
  </main>
);

export const SignInPage = () => <Shell><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp /></Shell>;
export const SignUpPage = () => <Shell><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></Shell>;
