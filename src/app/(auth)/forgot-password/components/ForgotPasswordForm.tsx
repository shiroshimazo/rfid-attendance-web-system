"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/Utils"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { CodeInput } from "@/components/ui/CodeInput"
import { Label } from "@/components/ui/Label"
import { LabelInput } from "@/components/ui/LabelInput"
import {
  PasswordRecovery,
  recoveryErrorMessage,
  recoveryRequestMessage,
  type RecoveryState,
} from "@/features/auth/PasswordRecovery"
import { createRecoverySupabaseClient } from "@/services/supabase/Recovery"
import { RecoveryProgress } from "./RecoveryProgress"

const entranceClassName = "fade-in-0 blur-in-[4px] [--tw-animation-duration:350ms] [--tw-animation-fill-mode:backwards] motion-safe:animate-in motion-safe:[animation-timing-function:cubic-bezier(0.23,1,0.32,1)]"

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const recovery = React.useRef<PasswordRecovery | null>(null)
  const [state, setState] = React.useState<RecoveryState>({ step: "email", email: "", resendAt: 0 })
  const [email, setEmail] = React.useState("")
  const [code, setCode] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [error, setError] = React.useState("")
  const [codeInvalid, setCodeInvalid] = React.useState(false)
  const [remaining, setRemaining] = React.useState(0)
  const firstInput = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => () => {
    recovery.current?.dispose()
    recovery.current = null
  }, [])

  React.useEffect(() => {
    firstInput.current?.focus()
  }, [state.step])

  React.useEffect(() => {
    const update = () => setRemaining(Math.max(0, Math.ceil((state.resendAt - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [state.resendAt])

  function goToLogin() {
    router.replace("/sign-in")
    router.refresh()
  }

  async function perform(action: (flow: PasswordRecovery) => Promise<void>, verifyingCode = false) {
    if (busy) return
    setBusy(true)
    setError("")
    setMessage("")
    try {
      recovery.current ??= new PasswordRecovery(createRecoverySupabaseClient().auth)
      await action(recovery.current)
      setCodeInvalid(false)
    } catch (cause) {
      setCodeInvalid(verifyingCode)
      setError(recoveryErrorMessage(cause))
    } finally {
      if (recovery.current) {
        const next = recovery.current.snapshot
        setState(next)
        if (next.step === "complete") {
          setPassword("")
          setConfirmPassword("")
        }
      }
      setBusy(false)
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await perform(async (flow) => {
      if (state.step === "email") {
        await flow.request(email)
        setMessage(recoveryRequestMessage)
      } else if (state.step === "code") {
        await flow.verify(code)
        setCode("")
      } else if (state.step === "password") {
        await flow.save(password, confirmPassword)
        goToLogin()
      } else {
        await flow.finish()
        goToLogin()
      }
    }, state.step === "code")
  }

  const description = state.step === "email"
    ? "Enter your account email to receive a six-digit recovery code."
    : state.step === "code"
      ? `Enter the six-digit code sent to ${state.email}.`
      : state.step === "password"
        ? "Choose a new password for your account."
        : "Your password has been updated. Return to sign in with your new password."

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-0 bg-transparent shadow-none">
        <CardHeader className="text-center">
          <CardTitle className={cn("text-xl", entranceClassName)}>{state.step === "complete" ? "Password updated" : "Forgot your password?"}</CardTitle>
          <RecoveryProgress step={state.step} />
          <CardDescription className={cn(entranceClassName, "[--tw-animation-delay:160ms]")}>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4" aria-busy={busy}>
            <fieldset disabled={busy} className="grid min-w-0 gap-4 [&_input]:border-0 [&_input]:shadow-none [&_input:focus-visible]:ring-0">
              <legend className="sr-only">{description}</legend>
              {state.step === "email" && (
                <LabelInput ref={firstInput} id="recovery-email" name="email"
                  className={cn(entranceClassName, "[--tw-animation-delay:200ms]")}
                  placeholder="name@school.edu" required value={email}
                  onChange={(event) => setEmail(event.target.value)} />
              )}
              {state.step === "code" && (
                <div className={cn("grid gap-3 focus-within:[&_label]:underline focus-within:[&_label]:underline-offset-4", entranceClassName, "[--tw-animation-delay:200ms]")}>
                  <Label htmlFor="recovery-code-0">Six-digit code</Label>
                  <CodeInput id="recovery-code" label="Six-digit code" autoFocus animateTyping
                    className="[--code-input-focus-ink:var(--primary-foreground)] [&_input:focus-visible]:bg-primary [&_input:focus-visible]:text-primary-foreground"
                    aria-invalid={codeInvalid} aria-describedby={codeInvalid ? "recovery-error" : undefined}
                    value={code} onChange={(value) => { setCode(value); if (codeInvalid) { setCodeInvalid(false); setError("") } }} />
                </div>
              )}
              {state.step === "password" && (
                <>
                  <div className={cn("grid gap-3", entranceClassName, "[--tw-animation-delay:200ms]")}>
                    <LabelInput ref={firstInput} id="recovery-password" name="password" field="Password"
                      label="New password" autoComplete="new-password"
                      required minLength={8} maxLength={72} value={password} aria-describedby="password-help"
                      onChange={(event) => setPassword(event.target.value)} />
                    <p id="password-help" className="text-sm text-muted-foreground">Use 8–72 characters.</p>
                  </div>
                  <LabelInput id="recovery-confirm-password" name="confirmPassword" field="Password"
                    className={cn(entranceClassName, "[--tw-animation-delay:240ms]")}
                    label="Confirm new password" autoComplete="new-password"
                    required minLength={8} maxLength={72} value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)} />
                </>
              )}
              {error && <p id="recovery-error" role="alert" className="text-sm text-destructive text-pretty">{error}</p>}
              {message && <p role="status" className="text-sm text-muted-foreground text-pretty">{message}</p>}
              <Button type="submit" className={cn("w-full cursor-pointer", entranceClassName, "[--tw-animation-delay:240ms]")} disabled={(state.step === "email" && remaining > 0) || (state.step === "code" && code.length !== 6)}>
                {busy ? "Please wait..." : state.step === "email"
                  ? remaining > 0 ? `Send code in ${remaining}s` : "Send recovery code"
                  : state.step === "code" ? "Verify code"
                    : state.step === "password" ? "Save new password" : "Back to sign in"}
              </Button>
              {state.step === "code" && (
                <Button type="button" variant="outline" disabled={remaining > 0}
                  onClick={() => void perform(async (flow) => {
                    await flow.request(state.email)
                    setCode("")
                    setMessage(recoveryRequestMessage)
                  })}>
                  {remaining > 0 ? `Resend code in ${remaining}s` : "Resend code"}
                </Button>
              )}
              {(state.step === "code" || state.step === "password") && (
                <Button type="button" variant="ghost" onClick={() => void perform(async (flow) => {
                  await flow.restart()
                  setCode("")
                  setPassword("")
                  setConfirmPassword("")
                })}>
                  {state.step === "code" ? "Use a different email" : "Start over"}
                </Button>
              )}
            </fieldset>
            {state.step !== "complete" && (
              <Button type="button" variant="link" className={cn(entranceClassName, "[--tw-animation-delay:280ms]")} disabled={busy} onClick={() => {
                if (!recovery.current) goToLogin()
                else void perform(async (flow) => { await flow.restart(); goToLogin() })
              }}>Back to sign in</Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
