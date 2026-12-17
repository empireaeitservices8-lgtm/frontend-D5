
export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  title: string;
  links: FooterLink[];
}

export const footerLinkGroups: FooterLinkGroup[] = [
  {
    title: "Job Seekers",
    links: [
      {
        label: "Browse Jobs",
        href: "/jobs",
      },
      {
        label: "Explore Employers",
        href: "/employers",
      },
      {
        label: "Healthcare Professionals",
        href: "/professionals",
      },
      {
        label: "Events & Courses",
        href: "/events",
      },
      {
        label: "Create an Account",
        href: "/register?role=job-seeker",
      },
    ],
  },
  {
    title: "Employers",
    links: [
      {
        label: "Employer Login",
        href: "/login?role=employer",
      },
      {
        label: "Find Healthcare Talent",
        href: "/professionals",
      },
      {
        label: "Subscription Plans",
        href: "/plans",
      },
      {
        label: "Register as Employer",
        href: "/register?role=employer",
      },
    ],
  },
  {
    title: "Company",
    links: [
      {
        label: "About Us",
        href: "/about",
      },
      {
        label: "Healthcare News",
        href: "/news",
      },
      {
        label: "Contact Us",
        href: "/contact",
      },
      {
        label: "Help Centre",
        href: "/help",
      },
    ],
  },
  {
    title: "Legal",
    links: [
      {
        label: "Privacy Policy",
        href: "/privacy-policy",
      },
      {
        label: "Terms & Conditions",
        href: "/terms-and-conditions",
      },
      {
        label: "Cookie Policy",
        href: "/cookie-policy",
      },
      {
        label: "Refund & Cancellation Policy",
        href: "/refund-policy",
      },
    ],
  },
];

// Add official social media URLs when available.
export const socialLinks: FooterLink[] = [];
