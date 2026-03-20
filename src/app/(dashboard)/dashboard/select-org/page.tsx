export const dynamic = "force-dynamic";
import { OrganizationList } from "@clerk/nextjs";
import { Mountain } from "lucide-react";

// 🏢 Organisation selection page
// This is what users see when they sign in but haven't selected/created a workspace
// Clerk's OrganizationList component handles the full flow

export default function SelectOrgPage() {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center py-24 px-4">
      <div className="text-center mb-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 mx-auto mb-4">
          <Mountain className="h-8 w-8 text-cc-orange" aria-hidden />
        </div>
        <h1 className="font-display text-3xl font-black text-white mb-2">
          Choose Your Workspace
        </h1>
        <p className="text-white/60 text-sm max-w-sm mx-auto">
          Select an existing workspace or create a new one for your Cape Town business.
        </p>
      </div>
      <OrganizationList
        hidePersonal={true}
        afterCreateOrganizationUrl="/dashboard"
        afterSelectOrganizationUrl="/dashboard"
        appearance={{
          elements: {
            card:              "shadow-xl rounded-2xl",
            headerTitle:       "font-display font-black text-cc-blue",
            formButtonPrimary: "bg-cc-blue hover:bg-cc-blue/90",
          },
        }}
      />
    </div>
  );
}
