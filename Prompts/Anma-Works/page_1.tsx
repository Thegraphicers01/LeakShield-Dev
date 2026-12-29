"use client";
import { useRouter } from "next/navigation";
import LoginCard from "../../components/LoginCard";

export default function LoginPage() {
  const router = useRouter();
  return <LoginCard onLogin={() => router.push("/")} />; // ASSUMED prop name
}
