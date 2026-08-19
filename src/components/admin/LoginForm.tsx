"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

interface LoginFormProps {
  callbackUrl: string;
}

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      username: username.trim().toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error || result?.ok === false) {
      setError("Sai tên đăng nhập hoặc mật khẩu.");
      return;
    }

    window.location.href = callbackUrl;
  };

  return (
    <div className="mt-6 space-y-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <Label htmlFor="username">Tên đăng nhập</Label>
          <Input
            id="username"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="bsan hoặc bsnghi"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="password">Mật khẩu</Label>
          <Input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1"
          />
        </div>

        {error && (
          <p className="rounded-[var(--radius-md)] bg-[var(--color-accent-warn)]/10 px-3 py-2 text-sm text-[var(--color-accent-warn)]">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>

      <div className="rounded-[var(--radius-md)] bg-[var(--color-teal-soft)] p-4 text-xs text-[var(--color-text-muted)]">
        <p className="mb-2 font-semibold text-[var(--color-primary)]">
          Tài khoản demo
        </p>
        <p>
          <strong>BS Ân (Admin):</strong> bsan / 123456 — duyệt, sửa, xóa mọi bài
        </p>
        <p className="mt-1">
          <strong>BS Nghi (Mod):</strong> bsnghi / 123456 — viết bài, gửi duyệt,
          sửa/xóa bài của mình
        </p>
      </div>
    </div>
  );
}
