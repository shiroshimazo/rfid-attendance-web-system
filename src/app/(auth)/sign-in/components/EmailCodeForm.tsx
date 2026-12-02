"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { CodeInput } from "@/components/ui/CodeInput"
import { Label } from "@/components/ui/Label"
import { cancelEmailLogin, resendEmailLogin, verifyEmailLogin } from "@/features/auth/EmailLoginActions"

export function EmailCodeForm({ email, onBack }: { email: string; onBack: () => void }) {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [codeInvalid, setCodeInvalid] = useState(false)
  return (
    <section aria-labelledby="email-code-title" className="space-y-5">
      <header className="space-y-2 text-center">
        <h1 id="email-code-title" className="text-xl font-semibold">Check your email</h1>
        <p className="text-sm text-muted-foreground">Enter the code sent to <span className="break-all">{email}</span>. It expires in 10 minutes.</p>
      </header>
      <form className="space-y-4" onSubmit={async (event) => {
        event.preventDefault()
        if (busy) return
        setBusy(true)
        setMessage("")
        try {
          const result = await verifyEmailLogin(code)
          if ("error" in result) { setCodeInvalid(true); setMessage(result.error) }
          else { router.replace(result.path); router.refresh() }
        } catch { setMessage("Could not connect. Try again.") }
        finally { setBusy(false) }
      }}>
        <Label htmlFor="login-code-0">6-digit code</Label>
        <CodeInput id="login-code" label="6-digit code" className="[&_input]:border-0 [&_input]:bg-muted [&_input]:shadow-none [&_input:focus-visible]:bg-foreground [&_input:focus-visible]:text-background [&_input:focus-visible]:ring-0" aria-invalid={codeInvalid} aria-describedby={codeInvalid ? "login-code-message" : undefined} autoFocus value={code} onChange={(value) => { setCode(value); if (codeInvalid) { setCodeInvalid(false); setMessage("") } }} />
        <p className="text-sm text-muted-foreground">This browser remembers you for 3 days.</p>
        <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>{busy ? "Signing in..." : "Sign in"}</Button>
      </form>
      {message && <p id="login-code-message" role="status" className={codeInvalid ? "text-sm text-destructive" : "text-sm"}>{message}</p>}
      <p className="text-sm text-muted-foreground">Check spam or resend after 60 seconds.</p>
      <div className="flex justify-between gap-2">
        <Button variant="outline" disabled={busy} onClick={async () => {
          setBusy(true)
          try {
            const result = await resendEmailLogin()
            if ("error" in result) {
              setMessage(result.error)
              return
            }
            setCode("")
            setCodeInvalid(false)
            setMessage("Code sent successfully")
          }
          catch { setMessage("Could not connect. Try again.") }
          finally { setBusy(false) }
        }}>Resend code</Button>
        <Button variant="ghost" disabled={busy} onClick={async () => {
          setBusy(true)
          try { await cancelEmailLogin(); onBack() }
          catch { setMessage("Could not connect. Try again.") }
          finally { setBusy(false) }
        }}>Back</Button>
      </div>
    </section>
  )
}
