"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface GoogleLoginButtonProps {
  callbackUrl?: string;
  enabled?: boolean;
}

export function GoogleLoginButton({
  callbackUrl = "/phu-huynh",
  enabled = true,
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    if (!enabled) return;
    setLoading(true);
    await signIn("google", { callbackUrl });
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={loading || !enabled}
      onClick={onClick}
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="#EA4335"
          d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.4-.2-2H12z"
        />
        <path
          fill="#34A853"
          d="M5.3 14.3l-.8.6-2.3 1.8C4 19.6 7.7 22 12 22c2.7 0 5-.9 6.7-2.4l-3.1-2.4c-.9.6-2 1-3.6 1-2.7 0-5-1.8-5.8-4.3z"
        />
        <path
          fill="#4A90E2"
          d="M12 4.8c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 1.8 14.6 1 12 1 7.7 1 4 3.4 2.2 7.3l3.1 2.4C6.1 7.2 8.7 4.8 12 4.8z"
        />
        <path
          fill="#FBBC05"
          d="M5.3 9.7C5.1 10.4 5 11.2 5 12s.1 1.6.3 2.3L2.2 16.7C1.4 15.1 1 13.6 1 12s.4-3.1 1.2-4.7z"
        />
      </svg>
      {loading ? "Đang chuyển đến Google..." : "Tiếp tục với Google"}
    </Button>
  );
}
