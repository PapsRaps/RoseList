import {
  validateDisplayName,
  validateEmail,
  validatePassword,
} from "../utils/validation.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

import {
  hashPassword,
  verifyPassword,
} from "../lib/password.js";

import {
  startSession,
  destroySession,
} from "../lib/session.js";

function isValidRequestBody(body) {
  return (
    body !== null &&
    typeof body === "object" &&
    !Array.isArray(body)
  );
}

export async function register(context) {
  const { body, prisma, env, session, secure } = context;

  try {
    if (!isValidRequestBody(body)) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const {
      displayName,
      email,
      password,
      confirmPassword,
    } = body;

    if (
      ![displayName, email, password, confirmPassword].every(
        (field) => typeof field === "string"
      )
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please check your registration details and try again."
      );
    }

    const displayNameError = validateDisplayName(displayName);

    if (displayNameError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        displayNameError,
        "displayName"
      );
    }

    const emailError = validateEmail(email);

    if (emailError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        emailError,
        "email"
      );
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        passwordError,
        "password"
      );
    }

    if (confirmPassword === "") {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please confirm your password.",
        "confirmPassword"
      );
    }

    if (password !== confirmPassword) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Passwords do not match.",
        "confirmPassword"
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        deleted: false,
      },
    });

    if (existingUser) {
      return errorResponse(
        409,
        "EMAIL_ALREADY_EXISTS",
        "This email is already registered. Try signing in instead."
      );
    }

    const passwordHash = await hashPassword(
      password,
      env.PASSWORD_PEPPER
    );

    const user = await prisma.user.create({
      data: {
        displayName: displayName.trim(),
        email: normalizedEmail,
        passwordHash,
        settings: {
          create: {},
        },
      },
      select: {
        id: true,
        displayName: true,
        email: true,
        settings: true,
      },
    });

    const newSession = await startSession(env, user.id, {
      rememberMe: false,
      secure,
      previousSession: session,
      expectedPasswordHash: passwordHash,
    });

    if (!newSession) {
      return errorResponse(
        500,
        "SERVER_ERROR",
        "Your account was created, but we couldn't sign you in. Please try signing in."
      );
    }

    return successResponse(
      {
        message: "Account created successfully.",
        user,
      },
      201,
      {
        "Set-Cookie": newSession.cookie,
      }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return errorResponse(
        409,
        "EMAIL_ALREADY_EXISTS",
        "This email is already registered. Try signing in instead."
      );
    }

    console.error("Registration error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't create your account. Please try again."
    );
  }
}

export async function login(context) {
  const { body, prisma, env, session, secure } = context;

  try {
    if (!isValidRequestBody(body)) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your request. Please refresh the page and try again."
      );
    }

    const { email, password, rememberMe = true } = body;

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please enter your email and password again."
      );
    }

    if (email.trim() === "" || password === "") {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Please enter your email and password."
      );
    }

    const emailError = validateEmail(email);

    if (emailError) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        emailError,
        "email"
      );
    }

    if (typeof rememberMe !== "boolean") {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "We couldn't process your sign-in details. Please refresh the page and try again.",
        "rememberMe"
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        email: email.trim().toLowerCase(),
        deleted: false,
      },
      include: {
        settings: true,
      },
    });

    if (
      !user ||
      !(await verifyPassword(
        password,
        user.passwordHash,
        env.PASSWORD_PEPPER
      ))
    ) {
      return errorResponse(
        401,
        "INVALID_CREDENTIALS",
        "The email or password you entered is incorrect."
      );
    }

    const newSession = await startSession(env, user.id, {
      rememberMe,
      secure,
      previousSession: session,
      expectedPasswordHash: user.passwordHash,
    });

    if (!newSession) {
      return errorResponse(
        401,
        "INVALID_CREDENTIALS",
        "The email or password you entered is incorrect."
      );
    }

    const { passwordHash, ...safeUser } = user;

    return successResponse(
      {
        message: "Logged in successfully.",
        user: safeUser,
      },
      200,
      {
        "Set-Cookie": newSession.cookie,
      }
    );
  } catch (error) {
    console.error("Login error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't sign you in. Please try again."
    );
  }
}

export async function getCurrentUser(context) {
  const { prisma, user } = context;

  try {
    const currentUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        id: true,
        displayName: true,
        email: true,
        settings: true,
      },
    });

    return successResponse({
      user: currentUser,
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't load your account. Please try again."
    );
  }
}

export async function logout(context) {
  const { env, session, secure } = context;

  try {
    const cookie = await destroySession(env, session, {
      secure,
    });

    return successResponse(
      {
        message: "Logged out successfully.",
      },
      200,
      {
        "Set-Cookie": cookie,
      }
    );
  } catch (error) {
    console.error("Logout error:", error);

    return errorResponse(
      500,
      "SERVER_ERROR",
      "Couldn't sign you out. Please try again."
    );
  }
}