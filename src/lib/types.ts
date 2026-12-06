export interface MentorService {
  id: string;
  title: string;
  price: number;
  sellingPrice: number | null;
  duration: number | null;
  sessionsPerMonth: number | null;
  type: string;
}

export interface MentorWorkItem {
  role: string;
  company: string;
  startMonth?: string;
  endMonth?: string;
  isCurrent?: boolean;
}

export interface MentorProfile {
  id: string;
  slug: string;
  headline: string;
  bio: string;
  tags: string;
  tools: string;
  yearsExp: string;
  basePrice: number;
  location: string;
  languages: string;
  workHistory: string;
  forWhom: string;
  linkedin: string;
  nextAvailable: string;
  image: string | null;
  isFeatured: boolean;
  isVerified: boolean;
  sessionsPerMonth: number | null;
  createdAt: string;
  user: {
    name: string;
    image: string | null;
  };
  services: MentorService[];
  _count?: {
    services: number;
  };
}

export interface CompanyPortal {
  name: string;
  url: string;
  companyType: string;
  tracks: string[];
  aiFields: string[];
  hasInternship?: boolean;
  internshipUrl?: string;
  internshipEligibility?: string;
}

export interface BlogPost {
  headline: string;
  url: string;
  datePublished: string;
  image: string;
}
