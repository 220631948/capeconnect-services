export const dynamic = "force-dynamic";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center py-24 px-4">
      <SignIn
        appearance={{
          elements: {
            card:              "shadow-xl rounded-2xl border-0",
            headerTitle:       "font-display font-black text-cc-blue",
            headerSubtitle:    "text-cc-blue/60",
            formButtonPrimary: "bg-cc-blue hover:bg-cc-blue/90",
            footerActionLink:  "text-cc-orange hover:text-cc-orange/80",
          },
        }}
      />
    </div>
  );
}
