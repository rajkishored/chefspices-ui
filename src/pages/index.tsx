import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    router.push("/login"); // Redirect to login page on first load
  }, []);

  return null;
}
