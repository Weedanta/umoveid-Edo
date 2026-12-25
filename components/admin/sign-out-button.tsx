import { LogOut } from "lucide-react";
import { signOut } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOut}>
      <Button type="submit" variant="ghost" size="sm" className={className}>
        <LogOut className="size-4" aria-hidden />
        Sign out
      </Button>
    </form>
  );
}
