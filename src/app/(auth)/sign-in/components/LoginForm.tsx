"use client"

import { zodResolver } from "@hookform/resolvers/zod"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { cn } from "@/lib/Utils"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { LabelInput } from "@/components/ui/LabelInput"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form"
import { beginEmailLogin } from "@/features/auth/EmailLoginActions"
import { EmailCodeForm } from "./EmailCodeForm"

const loginFormSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type LoginFormValues = z.infer<typeof loginFormSchema>

const entranceClassName = "fade-in-0 blur-in-[4px] [--tw-animation-duration:350ms] [--tw-animation-fill-mode:backwards] motion-safe:animate-in motion-safe:[animation-timing-function:cubic-bezier(0.23,1,0.32,1)]"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null)
  const [showEntrance, setShowEntrance] = useState(true)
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
                      <FormItem>
                        <FormControl>
                          <LabelInput
                            field="Email"
                            placeholder="name@school.edu"
                            className={cn(entrance, "[--tw-animation-delay:135ms]")}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <LabelInput
                            field="Password"
                            className={cn(entrance, "[--tw-animation-delay:245ms]")}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                        <a
                          href="/forgot-password"
                          className={cn("justify-self-end text-sm underline-offset-4 hover:underline", entrance, "[--tw-animation-delay:330ms]")}
                        >
                          Forgot your password?
                        </a>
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
