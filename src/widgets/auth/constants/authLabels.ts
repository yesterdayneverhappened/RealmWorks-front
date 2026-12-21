export const authLabels = {
  brand: {
    logo: "RealmWorks",
    homeAriaLabel: "RealmWorks home",
    copyright: "© 2026 RealmWorks · Built for builders, by builders",
  },
  login: {
    prompt: "New here?",
    promptLink: "Sign up",
    eyebrow: "Welcome back",
    title: "Sign in to your realm",
    subtitle:
      "Pick up your builds, saved schematics, and the creators you follow.",
    submit: "Sign in",
    submitting: "Signing in...",
    footerText: "Don't have an account?",
    footerLink: "Sign up",
  },
  register: {
    prompt: "Already a member?",
    promptLink: "Log in",
    eyebrow: "Join the community",
    title: "Build your next chapter",
    subtitle: "A world of inspiration. A place for your creations.",
    terms:
      "By creating an account, you agree to our Terms of Service and Privacy Policy.",
    passwordHint: "Use at least 8 characters, including a number.",
    submit: "Create account",
    submitting: "Creating account...",
    footerText: "Already have an account?",
    footerLink: "Log in",
  },
  verify: {
    eyebrow: "Confirm your email",
    title: "Put the blocks in order",
    subtitle: (email: string) =>
      `We emailed the correct order to ${email}. Drag the blocks so they match.`,
    loadingSubtitle: "Loading your blocks...",
    listLabel: "Blocks to arrange",
    hint: "Drag the blocks into place, or press Tab and use the arrow keys.",
    moveHandle: (name: string, position: number, total: number) =>
      `Move ${name}, position ${position} of ${total}`,
    moved: (name: string, position: number, total: number) =>
      `${name} moved to position ${position} of ${total}.`,
    submit: "Confirm email",
    submitting: "Checking...",
    wrongOrder: (attemptsLeft: number) =>
      `That order doesn't match the email. ${attemptsLeft} ${
        attemptsLeft === 1 ? "attempt" : "attempts"
      } left.`,
    locked:
      "Too many wrong attempts. Send yourself a new set of blocks to try again.",
    expired: "These blocks have expired. Send yourself a new set to try again.",
    resend: "Email me a new set",
    resending: "Sending...",
    resendIn: (seconds: number) => `Email me a new set in ${seconds}s`,
    resent: "A new set of blocks is on its way. Check your inbox.",
    notSent: "We couldn't send the email right now. Try again in a minute.",
    resendLimit: "You've reached today's email limit. Try again tomorrow.",
    notFound: {
      title: "This confirmation link is no longer valid",
      text: "Your email may already be confirmed. Try signing in, or sign in again to get a fresh set of blocks.",
      action: "Go to sign in",
    },
    footerText: "Wrong email address?",
    footerLink: "Create a new account",
  },
  fields: {
    name: {
      label: "Username",
      placeholder: "Choose your builder name",
    },
    email: {
      label: "Email address",
      placeholder: "you@example.com",
    },
    password: {
      label: "Password",
      loginPlaceholder: "Enter your password",
      registerPlaceholder: "Create a password",
    },
  },
  errors: {
    login: "We could not sign you in. Check your email and password.",
    register: "We could not create your account. Please try again.",
    password: "Use at least 8 characters, including a number.",
    verify: "We couldn't check the order. Please try again.",
  },
};
