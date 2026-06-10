import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onGuest: () => void;
}

type SignInFields = { email: string; password: string };
type SignUpFields = { email: string; password: string; confirmPassword: string };

function getFirebaseErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/unauthorized-domain": "This domain is not authorized in Firebase. Add it under Authentication → Settings → Authorized domains.",
    "auth/operation-not-allowed": "This sign-in method is not enabled. Enable it in the Firebase console.",
    "auth/popup-blocked": "Popup was blocked by your browser. Please allow popups for this site.",
    "auth/cancelled-popup-request": "Another sign-in popup is already open.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/internal-error": "Firebase internal error. Please try again shortly.",
    "auth/invalid-api-key": "Invalid Firebase API key. Check your Firebase configuration.",
  };
  return messages[code] ?? `Sign-in failed (${code ?? "unknown"}). Please try again.`;
}

export default function AuthModal({ isOpen, onGuest }: AuthModalProps) {
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const { signIn, signUp, signInWithGoogle } = useAuth();

  const signInForm = useForm<SignInFields>();
  const signUpForm = useForm<SignUpFields>();

  const handleSignIn = signInForm.handleSubmit(async ({ email, password }) => {
    try {
      await signIn(email, password);
    } catch (err: any) {
      toast.error(getFirebaseErrorMessage(err.code));
    }
  });

  const handleSignUp = signUpForm.handleSubmit(async ({ email, password }) => {
    try {
      await signUp(email, password);
    } catch (err: any) {
      toast.error(getFirebaseErrorMessage(err.code));
    }
  });

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      toast.error(getFirebaseErrorMessage(err.code));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onGuest()}>
      <DialogContent className="sm:max-w-md [&>button:last-child]:hidden">
        <DialogHeader>
          <DialogTitle className="text-amber-900 text-2xl text-center">
            🏴‍☠️ Treasure Hunt
          </DialogTitle>
          <DialogDescription className="text-center text-amber-700">
            Sign in to save your scores, or continue as a guest.
          </DialogDescription>
        </DialogHeader>

        {/* Tab switcher */}
        <div className="flex border-b border-amber-200 mb-2">
          <button
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              tab === "signin"
                ? "border-b-2 border-amber-600 text-amber-900"
                : "text-amber-500 hover:text-amber-800"
            }`}
            onClick={() => setTab("signin")}
          >
            Sign In
          </button>
          <button
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              tab === "signup"
                ? "border-b-2 border-amber-600 text-amber-900"
                : "text-amber-500 hover:text-amber-800"
            }`}
            onClick={() => setTab("signup")}
          >
            Sign Up
          </button>
        </div>

        {tab === "signin" ? (
          <form onSubmit={handleSignIn} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="signin-email" className="text-amber-900">Email</Label>
              <Input
                id="signin-email"
                type="email"
                placeholder="you@example.com"
                className="border-amber-300 focus-visible:ring-amber-400"
                {...signInForm.register("email", { required: "Email is required" })}
              />
              {signInForm.formState.errors.email && (
                <p className="text-red-500 text-xs">{signInForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="signin-password" className="text-amber-900">Password</Label>
              <Input
                id="signin-password"
                type="password"
                placeholder="••••••••"
                className="border-amber-300 focus-visible:ring-amber-400"
                {...signInForm.register("password", { required: "Password is required" })}
              />
              {signInForm.formState.errors.password && (
                <p className="text-red-500 text-xs">{signInForm.formState.errors.password.message}</p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              disabled={signInForm.formState.isSubmitting}
            >
              {signInForm.formState.isSubmitting ? "Signing in…" : "Sign In"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="signup-email" className="text-amber-900">Email</Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                className="border-amber-300 focus-visible:ring-amber-400"
                {...signUpForm.register("email", { required: "Email is required" })}
              />
              {signUpForm.formState.errors.email && (
                <p className="text-red-500 text-xs">{signUpForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="signup-password" className="text-amber-900">Password</Label>
              <Input
                id="signup-password"
                type="password"
                placeholder="••••••••"
                className="border-amber-300 focus-visible:ring-amber-400"
                {...signUpForm.register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Minimum 6 characters" },
                })}
              />
              {signUpForm.formState.errors.password && (
                <p className="text-red-500 text-xs">{signUpForm.formState.errors.password.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="signup-confirm" className="text-amber-900">Confirm Password</Label>
              <Input
                id="signup-confirm"
                type="password"
                placeholder="••••••••"
                className="border-amber-300 focus-visible:ring-amber-400"
                {...signUpForm.register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (val) =>
                    val === signUpForm.watch("password") || "Passwords do not match",
                })}
              />
              {signUpForm.formState.errors.confirmPassword && (
                <p className="text-red-500 text-xs">
                  {signUpForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              disabled={signUpForm.formState.isSubmitting}
            >
              {signUpForm.formState.isSubmitting ? "Creating account…" : "Create Account"}
            </Button>
          </form>
        )}

        {/* Divider */}
        <div className="relative my-1">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-amber-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-amber-500">or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full border-amber-300 hover:bg-amber-50"
          onClick={handleGoogle}
        >
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </Button>

        <div className="text-center pt-2 border-t border-amber-100">
          <button
            onClick={onGuest}
            className="text-sm text-amber-500 hover:text-amber-800 underline transition-colors"
          >
            Continue as Guest (scores won't be saved)
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
