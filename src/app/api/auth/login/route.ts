import { NextResponse } from "next/server";
import { findUserByEmail, isActive, verifyPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");
    const remember = body.remember === true;

    // Same validation rules and messages as Laravel's LoginController
    const errors: { email?: string[]; password?: string[] } = {};

    if (!email) {
      errors.email = ["The email field is required."];
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = ["The email field must be a valid email address."];
    } else if (email.length > 255) {
      errors.email = ["The email field must not be greater than 255 characters."];
    }

    if (!password) {
      errors.password = ["The password field is required."];
    } else if (password.length < 8) {
      errors.password = ["The password field must be at least 8 characters."];
    }

    if (errors.email || errors.password) {
      return NextResponse.json({ errors }, { status: 422 });
    }

    const user = await findUserByEmail(email);
    const valid = user ? await verifyPassword(password, user.password) : false;

    if (!user || !valid) {
      return NextResponse.json(
        { errors: { email: ["The email or password you entered is incorrect."] } },
        { status: 422 }
      );
    }

    if (!isActive(user.status)) {
      return NextResponse.json(
        { errors: { email: ["Your account is inactive. Please contact the administrator."] } },
        { status: 422 }
      );
    }

    const redirect = homeForRole(user.role);
    if (redirect === "/login") {
      return NextResponse.json(
        { errors: { email: ["Your account does not have a valid system role."] } },
        { status: 422 }
      );
    }

    await createSession(
      {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role as string,
      },
      remember
    );

    return NextResponse.json({ ok: true, redirect });
  } catch (error) {
    console.error("Login error:", error);
    const detail =
      process.env.NODE_ENV !== "production" && error instanceof Error
        ? error.message
        : "Server error.";
    return NextResponse.json({ errors: { email: [detail] } }, { status: 500 });
  }
}