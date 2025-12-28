import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Branch Admin Sign In | Salon Management",
  description: "Sign in to the Branch Admin Portal to manage your salon bookings and barbers.",
};

export default function SignIn() {
  return <SignInForm />;
}
