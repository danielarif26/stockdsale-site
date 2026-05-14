/**
 * Browser-side BetterAuth client for sign-in / sign-up / sign-out forms.
 */
"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({});

export const { signIn, signUp, signOut, useSession } = authClient;
