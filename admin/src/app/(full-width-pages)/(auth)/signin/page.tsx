import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Employee Sign In | Salon Management",
  description: "Sign in to the Employee Portal to manage branches and system-wide settings.",
};

export default function SignIn() {
  return <SignInForm />;
}
