import { NextResponse } from "next/server";
import { AuthUser, getCurrentUser } from "@/lib/auth";

export async function requireAdmin(): Promise<
  { user: AuthUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (user.role !== "ADMIN") {
    return {
      user: null,
      error: NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 }),
    };
  }
  return { user, error: null };
}
