import "../styles/globals.css";
import Head from "next/head";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
// import ProtectedRoute from "../components/ProtectedRoute";
import { ThemeProvider } from "../components/ThemeProvider";
import { ReactNode, useEffect, useState } from "react";
import { LoadingProvider, useLoading } from "../components/LoadingContext";
import LoadingSpinner from "../components/LoadingSpinner";

function AppContent({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { loading: globalLoading } = useLoading();
  const [localLoading, setLocalLoading] = useState(false);

  useEffect(() => {
    const handleStart = () => setLocalLoading(true);
    const handleComplete = () => setLocalLoading(false);

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleComplete);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleComplete);
    };
  }, [router]);

  if (localLoading || globalLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Define public routes that don't need authentication
  const publicRoutes = ["/login","/register","/salesCreate"];
  const isPublicPage = publicRoutes.includes(router.pathname);

  return (
    <>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>
      <LoadingProvider>
        <ThemeProvider>
          <AppContent>
            {isPublicPage ? (
              <Component {...pageProps} />
            ) : (
              // <ProtectedRoute>
              <Layout>
                <Component {...pageProps} />
              </Layout>
              // </ProtectedRoute>
            )}
          </AppContent>
        </ThemeProvider>
      </LoadingProvider>
    </>
  );
}

export default MyApp;
