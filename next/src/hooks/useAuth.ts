import { useRouter } from "next/router";
import type { Session } from "next-auth";
import { signIn, signOut, useSession } from "next-auth/react";
import { useCallback, useEffect } from "react";

type Provider = "google" | "github" | "discord";

interface Auth {
  signIn: (provider?: Provider) => Promise<void>;
  signOut: () => Promise<void>;
  status: "authenticated" | "unauthenticated" | "loading";
  session: Session | null;
}

interface UseAuthOptions {
  protectedRoute?: boolean;
  // 添加类型约束：函数必须接收 Session 类型参数，返回 boolean
  isAllowed?: (user: Session) => boolean;
}

export function useAuth(
  { protectedRoute, isAllowed }: UseAuthOptions = { protectedRoute: false, isAllowed: undefined }
): Auth {
  const { data: session, status } = useSession();
  const { push } = useRouter();

  // 使用 useCallback 稳定函数引用
  const handleSignIn = useCallback(async () => {
    await signIn();
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut({ callbackUrl: "/" });
  }, []);

  useEffect(() => {
    if (protectedRoute && status === "unauthenticated") {
      void handleSignIn();
    }

    if (protectedRoute && status === "authenticated" && session && isAllowed && !isAllowed(session)) {
      void push("/404");
    }
  }, [protectedRoute, isAllowed, status, session, push, handleSignIn]);

  return {
    signIn: handleSignIn,
    signOut: handleSignOut,
    status,
    session,
  };
}
