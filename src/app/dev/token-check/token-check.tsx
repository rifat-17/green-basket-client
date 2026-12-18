"use client";

import { useState } from "react";
import { Check, Clipboard, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type RequestStatus = "idle" | "loading" | "success" | "error";

export function TokenCheck() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<RequestStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const handleGetToken = async () => {
    if (status === "loading") return;

    setStatus("loading");
    setErrorMessage(null);
    setToken("");
    setCopyMessage(null);
    setCopyError(null);

    try {
      const { data, error } = await authClient.token();

      if (error) {
        throw new Error(
          error.message ||
            "Unable to fetch JWT token. Please make sure you are signed in."
        );
      }

      const nextToken = data?.token;
      if (!nextToken) {
        throw new Error(
          "No token was returned. Please sign in and try again."
        );
      }

      setToken(nextToken);
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong while fetching the token. Please try again."
      );
    }
  };

  const handleCopyToken = async () => {
    if (!token) return;

    setCopyMessage(null);
    setCopyError(null);

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API is not available in this browser.");
      }

      await navigator.clipboard.writeText(token);
      setCopyMessage("Token copied to clipboard.");
    } catch (error) {
      setCopyError(
        error instanceof Error && error.message
          ? error.message
          : "Unable to copy token. Please copy it manually."
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xl shadow-forest/8 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20">
            <KeyRound className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              JWT Token Check
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Development-only helper to inspect the JWT issued by Better Auth.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => void handleGetToken()}
            disabled={status === "loading"}
            className="h-11 gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:opacity-70"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Getting token...
              </>
            ) : (
              "Get JWT Token"
            )}
          </Button>

          {status === "success" && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full bg-lime/25 px-3 py-1 text-xs font-semibold text-forest"
            >
              <Check className="size-3.5" aria-hidden="true" />
              Token generated
            </span>
          )}
        </div>

        {status === "loading" && (
          <p
            role="status"
            className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Fetching a fresh JWT token...
          </p>
        )}

        {status === "error" && errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-6">
          <label
            htmlFor="jwt-token"
            className="block text-sm font-semibold text-charcoal"
          >
            JWT Token
          </label>
          <textarea
            id="jwt-token"
            readOnly
            value={token}
            placeholder="Click “Get JWT Token” to generate a token."
            aria-invalid={status === "error"}
            className={cn(
              "mt-1.5 min-h-44 w-full resize-y rounded-xl border bg-background px-3.5 py-3 font-mono text-xs leading-relaxed break-all text-charcoal placeholder:font-sans placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15",
              status === "error" ? "border-destructive" : "border-input"
            )}
          />

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleCopyToken()}
              disabled={!token}
              className="h-10 gap-2 rounded-full border-forest/20 text-forest hover:border-forest/40 hover:bg-forest/5 disabled:opacity-60"
            >
              <Clipboard className="size-4" aria-hidden="true" />
              Copy Token
            </Button>

            {copyMessage && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-forest"
              >
                <Check className="size-3.5" aria-hidden="true" />
                {copyMessage}
              </span>
            )}

            {copyError && (
              <span role="alert" className="text-xs font-medium text-destructive">
                {copyError}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
