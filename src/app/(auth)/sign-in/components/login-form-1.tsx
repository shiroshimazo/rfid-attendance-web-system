"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { beginEmailLogin } from "@/features/auth/email-login-actions"
import { EmailCodeForm } from "./email-code-form"

const loginFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type LoginFormValues = z.infer<typeof loginFormSchema>

const entranceClassName = "fade-in-0 blur-in-[4px] [--tw-animation-duration:350ms] [--tw-animation-fill-mode:backwards] motion-safe:animate-in motion-safe:[animation-timing-function:cubic-bezier(0.23,1,0.32,1)]"

export function LoginForm1({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null)
  const [showEntrance, setShowEntrance] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: LoginFormValues) {
    form.clearErrors("root")

    try {
      const result = await beginEmailLogin(values)
      if ("error" in result && result.error) { form.setError("root", { message: result.error }); return }
      if ("path" in result && result.path) { form.reset(); router.replace(result.path); router.refresh(); return }
      if ("email" in result && result.email) { form.reset(); setVerificationEmail(result.email) }
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Unable to sign in. Please try again.",
      })
    }
  }

  if (verificationEmail) {
    return (
      <EmailCodeForm
        email={verificationEmail}
        onBack={() => {
          setShowEntrance(false)
          setVerificationEmail(null)
        }}
      />
    )
  }

  const entrance = showEntrance ? entranceClassName : undefined

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-0 bg-transparent shadow-none">
        <CardHeader className="text-center">
          <CardTitle className={cn("text-xl", entrance)}>Welcome back</CardTitle>
          <CardDescription className={cn(entrance, "[--tw-animation-delay:75ms]")}>
            Sign in with your email and password. Email verification is remembered on this browser for 3 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-6">
                <div className="grid gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="focus-within:[&_label]:underline focus-within:[&_label]:underline-offset-4">
                        <FormLabel className={cn(entrance, "[--tw-animation-delay:135ms]")}>Email</FormLabel>
                        <div className={cn("relative", entrance, "[--tw-animation-delay:185ms]")}>
                          <Mail
                            aria-hidden="true"
                            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                            strokeWidth={1.5}
                          />
                          <FormControl>
                            <Input
                              type="email"
                              autoComplete="email"
                              placeholder="name@school.edu"
                              className="h-10 border-0 pl-10 shadow-none focus-visible:ring-0"
                              {...field}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="focus-within:[&_label]:underline focus-within:[&_label]:underline-offset-4">
                        <div className="flex items-center">
                          <FormLabel className={cn(entrance, "[--tw-animation-delay:245ms]")}>Password</FormLabel>
                          <a
                            href="/forgot-password"
                            className={cn("ml-auto text-sm underline-offset-4 hover:underline", entrance, "[--tw-animation-delay:285ms]")}
                          >
                            Forgot your password?
                          </a>
                        </div>
                        <div className={cn("relative", entrance, "[--tw-animation-delay:330ms]")}>
                          <LockKeyhole
                            aria-hidden="true"
                            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                            strokeWidth={1.5}
                          />
                          <FormControl>
                            <Input
                              type={showPassword ? "text" : "password"}
                              autoComplete="current-password"
                              className="h-10 border-0 pr-11 pl-10 shadow-none focus-visible:ring-0"
                              {...field}
                            />
                          </FormControl>
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword((visible) => !visible)}
                            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-0 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md outline-none transition-colors focus-visible:ring-2"
                          >
                            <Eye
                              aria-hidden="true"
                              strokeWidth={1.5}
                              className={cn(
                                "absolute size-4 transition-[opacity,scale,filter] duration-150 [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
                                showPassword
                                  ? "scale-25 opacity-0 blur-[4px]"
                                  : "scale-100 opacity-100 blur-none"
                              )}
                            />
                            <EyeOff
                              aria-hidden="true"
                              strokeWidth={1.5}
                              className={cn(
                                "absolute size-4 transition-[opacity,scale,filter] duration-150 [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
                                showPassword
                                  ? "scale-100 opacity-100 blur-none"
                                  : "scale-25 opacity-0 blur-[4px]"
                              )}
                            />
                          </button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {form.formState.errors.root?.message && (
                    <p role="alert" className="text-sm text-destructive text-pretty">
                      {form.formState.errors.root.message}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className={cn("w-full cursor-pointer transition-transform active:scale-[0.96]", entrance, "[--tw-animation-delay:380ms]")}
                  >
                    {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
                  </Button>
                </div>
                <p className={cn("text-center text-sm text-muted-foreground text-pretty", entrance, "[--tw-animation-delay:425ms]")}>
                  Accounts are issued by the school administrator.
                </p>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
