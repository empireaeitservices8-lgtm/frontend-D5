
export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  description: string;
  sections: LegalSection[];
}

export const legalContent = {
  privacy: {
    title: "Privacy Policy",
    description:
      "Information about the intended collection, use and protection of personal information on D5 Connect.",

    sections: [
      {
        title: "Introduction",
        paragraphs: [
          "This draft Privacy Policy describes the intended privacy practices of D5 Connect, a healthcare recruitment and professional development platform.",
        ],
      },
      {
        title: "Information We May Collect",
        paragraphs: [
          "Account information may include your name, email address, phone number and account role.",
          "Professional information may include qualifications, work experience, skills, resumes and professional registration details.",
          "Employer information may include organisation details, recruitment requirements and authorised representative information.",
          "Technical information may include device information, browser information and platform activity.",
        ],
      },
      {
        title: "How Information May Be Used",
        paragraphs: [
          "Information may be processed to provide account services, facilitate recruitment, manage applications and support professional networking.",
          "Relevant information may also be processed for credential verification, customer support, security and subscription management.",
        ],
      },
      {
        title: "Professional Profile Visibility",
        paragraphs: [
          "Public professional profiles should contain only information authorised for public display.",
          "Private contact information, identity documents, resumes and verification documents should be restricted according to appropriate access permissions.",
        ],
      },
      {
        title: "Information Sharing",
        paragraphs: [
          "Information may be shared with authorised employers where necessary to support applications and recruitment activities.",
          "Service providers may process information required to deliver hosting, communications, verification or payment services.",
          "Final information-sharing practices must be documented before production launch.",
        ],
      },
      {
        title: "Data Security and Retention",
        paragraphs: [
          "D5 Connect intends to implement appropriate technical and organisational measures to protect personal information.",
          "Retention periods must be established according to operational requirements and applicable legal obligations.",
        ],
      },
      {
        title: "Your Privacy Rights",
        paragraphs: [
          "Depending on applicable law, users may have rights relating to access, correction, deletion and other processing of their personal information.",
          "Requests can be directed through the official support channel once it becomes operational.",
        ],
      },
      {
        title: "Contact Information",
        paragraphs: [
          "For privacy-related enquiries, visit the Contact Us page. Official privacy contact details must be added before launch.",
        ],
      },
    ],
  },

  terms: {
    title: "Terms & Conditions",
    description:
      "Proposed conditions governing access to and use of the D5 Connect platform.",

    sections: [
      {
        title: "Acceptance of Terms",
        paragraphs: [
          "These draft terms describe the intended conditions for accessing and using D5 Connect. Final terms must be approved before commercial operation.",
        ],
      },
      {
        title: "Platform Services",
        paragraphs: [
          "D5 Connect is intended to facilitate healthcare recruitment, professional networking, job applications, educational resources and related services.",
          "The platform does not itself guarantee employment or successful recruitment.",
        ],
      },
      {
        title: "User Accounts",
        paragraphs: [
          "Users are expected to provide accurate information and maintain the confidentiality of their account credentials.",
          "Users must not impersonate other individuals or organisations.",
        ],
      },
      {
        title: "Job Seeker Responsibilities",
        paragraphs: [
          "Job seekers must provide accurate qualifications, experience and professional registration information.",
          "Applicants are responsible for ensuring that they meet the requirements of the roles for which they apply.",
        ],
      },
      {
        title: "Employer Responsibilities",
        paragraphs: [
          "Employers must publish accurate job descriptions and comply with applicable employment and recruitment requirements.",
          "Candidate information must be used only for authorised and legitimate purposes.",
        ],
      },
      {
        title: "Credential Verification",
        paragraphs: [
          "Verification features are intended to support recruitment decisions and do not replace an employer's independent assessment or legally required checks.",
        ],
      },
      {
        title: "Subscriptions and Payments",
        paragraphs: [
          "Paid membership features, prices, billing cycles and cancellation conditions will be presented before purchase.",
          "Payment processing and subscription activation are not currently enabled in the demonstration.",
        ],
      },
      {
        title: "Acceptable Use",
        paragraphs: [
          "Users must not engage in fraudulent recruitment, harassment, unauthorised data collection or activities that compromise platform security.",
        ],
      },
      {
        title: "Intellectual Property",
        paragraphs: [
          "Users must respect intellectual property rights and obtain appropriate permission before uploading or distributing third-party content.",
        ],
      },
      {
        title: "Account Restrictions",
        paragraphs: [
          "Final account suspension, termination and appeal procedures must be established before production launch.",
        ],
      },
    ],
  },

  cookies: {
    title: "Cookie Policy",
    description:
      "Information about the intended use of cookies and similar technologies.",

    sections: [
      {
        title: "What Are Cookies?",
        paragraphs: [
          "Cookies are small pieces of information stored by a website in a user's browser. They may support authentication, preferences and website functionality.",
        ],
      },
      {
        title: "Essential Cookies",
        paragraphs: [
          "Essential cookies may be used to maintain secure sessions and support required platform functionality.",
        ],
      },
      {
        title: "Preference Cookies",
        paragraphs: [
          "Preference cookies may be used to remember user settings and improve the browsing experience.",
        ],
      },
      {
        title: "Analytics Cookies",
        paragraphs: [
          "Analytics technologies may be introduced to understand platform usage. Any implementation must follow applicable privacy and consent requirements.",
        ],
      },
      {
        title: "Managing Cookies",
        paragraphs: [
          "Users can manage cookies through their browser settings. Restricting essential cookies may affect account access and website functionality.",
        ],
      },
      {
        title: "Cookie Inventory",
        paragraphs: [
          "The final policy must identify the cookies actually used, their providers, purposes, retention periods and relevant consent options.",
        ],
      },
    ],
  },

  refund: {
    title: "Refund & Cancellation Policy",
    description:
      "Proposed information about membership cancellations, payment issues and refund requests.",

    sections: [
      {
        title: "Overview",
        paragraphs: [
          "This draft policy outlines topics that must be addressed before D5 Connect introduces paid subscriptions or event registrations.",
          "No real payments are collected in the current demonstration.",
        ],
      },
      {
        title: "Subscription Cancellation",
        paragraphs: [
          "Users will be able to manage subscription cancellation once account and billing functionality is implemented.",
          "The final cancellation policy must specify renewal rules and when paid access ends.",
        ],
      },
      {
        title: "Refund Eligibility",
        paragraphs: [
          "Refund eligibility, applicable time limits and exclusions must be confirmed before paid services become available.",
          "Applicable statutory consumer rights must be respected.",
        ],
      },
      {
        title: "Duplicate or Failed Payments",
        paragraphs: [
          "Payment-related enquiries may require transaction verification to determine whether a payment was successful, duplicated or incorrectly processed.",
        ],
      },
      {
        title: "Event and Course Payments",
        paragraphs: [
          "Event-specific cancellation and refund conditions must be disclosed before registration and payment.",
        ],
      },
      {
        title: "Submitting a Refund Request",
        paragraphs: [
          "The final support process should provide a secure method for submitting payment references and relevant enquiry information.",
          "Users should never submit passwords, card security codes or payment authentication codes.",
        ],
      },
    ],
  },
} satisfies Record<string, LegalDocument>;
