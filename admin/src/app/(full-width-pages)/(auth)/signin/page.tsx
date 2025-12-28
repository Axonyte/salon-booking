import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Super Admin Sign In | Salon Management",
  description: "Sign in to the Super Admin Portal to manage branches and system-wide settings.",
};

export default function SignIn() {
  return <SignInForm />;
}
