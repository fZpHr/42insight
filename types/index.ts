interface ActivityData {
  totalTime: number;
  weeklyTime: number;
  dailyHours: { date: string; value: number }[];
  lastUpdated: string;
  logtime?: {
    totalSeconds: number;
    totalMinutes: number;
    totalHours: number;
    totalDays: number;
    averageDailyMinutes: string;
    averageDailyHours: string;
    firstDay: string;
    lastDay: string;
    daysSinceFirst: number;
    activeDays: number;
    totalSessions: number;
    presenceRate: string;
    daysWithoutConnection: number;
    currentStreak: number;
    maxStreak: number;
    bestDay: { date: string; hours: string };
    worstDay: { date: string; hours: string };
    topDays: { date: string; hours: string }[];
    topHosts: { host: string; hours: string; percentage: string }[];
    weeklyMinutes: number;
    last7Days: { totalHours: string; avgPerDay: string; activeDays: number };
    last30Days: { totalHours: string; avgPerDay: string; activeDays: number };
    sessions: { average: string; max: string; min: string; perDay: string };
    timePreferences: {
      morning: { hours: string; percentage: string };
      afternoon: { hours: string; percentage: string };
      evening: { hours: string; percentage: string };
      night: { hours: string; percentage: string };
    };
    peakHour: number;
    quietHour: number;
    profile: string;
    weekdayVsWeekend: {
      weekday: { hours: string; percentage: string };
      weekend: { hours: string; percentage: string };
      ratio: string;
    };
    productivity: { days4h: number; days8h: number; days12h: number; rate: string };
    monthlyData: { month: string; hours: string; days: number }[];
    weeklyData: { week: string; hours: string; days: number }[];
    weekdayAverage: { day: string; avgHours: string; totalHours: string; count: number }[];
    hourlyDistribution: { hour: number; hours: string }[];
    lastUpdated: string;
  };
}

export type SortOption = {
  value: string;
  label: string;
  key: keyof PoolUser;
};

export type StudentSortOption = {
  value: string;
  label: string;
  key: keyof Student;
};

export type Event = {
  id: number;
  name: string;
  description: string;
  location: string;
  kind: string;
  max_people: number;
  nbr_subscribers: number;
  begin_at: string;
  end_at: string;
  campus_ids: number[];
  cursus_ids: number[];
  created_at: string;
  updated_at: string;
  prohibition_of_cancellation: string | null;
  waitlist: {
    id: number;
    waitlistable_id: number;
    waitlistable_type: string;
    created_at: string;
    updated_at: string;
  };
  themes: any[];
};

export interface Student {
  id: number;
  name: string;
  level: number;
  photoUrl: string;
  location: string;
  correctionTotal: number;
  correctionPositive: number;
  correctionNegative: number;
  correctionPercentage: number;
  correctionPoints: number;
  year: number;
  wallet: number;
  activityData: ActivityData;
  blackholeTimer: number;
  campus?: string;
  relation: any;
  work: number;
  has_validated : boolean;
  /**
   * What kind of account this is. Rankings show students; the rest are 42's
   * own -- staff, the accounts it marks as tests, and a few external ones --
   * and are only listed when someone asks to see them.
   */
  accountType?: "student" | "staff" | "test" | "external";
}

export interface ExamStudent {
  id: number;
  name: string;
  photo: string;
  grade: number;
  lastUpdate: Date;
  examId: string;
  /** The project's own name, as 42 gives it: "Exam Rank 04", "C Piscine Exam 01". */
  examName: string;
  occurence: number;
  isToday: boolean;
  campus?: string;
}

export interface PoolUser {
  id: number;
  name: string;
  firstName: string;
  level: number;
  photoUrl: string;
  location: string;
  correctionTotal: number;
  correctionPositive: number;
  correctionNegative: number;
  correctionPercentage: number;
  correctionPoints: number;
  year: number;
  wallet: number;
  activityData: any;
  currentProjects: any;
  examGrades: any;
  isPoolUser: boolean;
  has_succeeded: boolean;
}

export interface UserIntraInfo {
  id: number;
  login: string;
  email: string;
  first_name: string;
  last_name: string;
  usual_full_name: string;
  usual_first_name: string | null;
  url: string;
  phone: string;
  displayname: string;
  kind: string;
  image: {
    link: string;
    versions: {
      large: string;
      medium: string;
      small: string;
      micro: string;
    };
  };
  "staff?": boolean;
  correction_point: number;
  pool_month: string;
  pool_year: string;
  location: string | null;
  wallet: number;
  anonymize_date: string | null;
  data_erasure_date: string | null;
  created_at: string;
  updated_at: string;
  alumnized_at: string | null;
  "alumni?": boolean;
  "active?": boolean;
  groups: Array<{
    id: number;
    name: string;
  }>;
  cursus_users: Array<{
    id: number;
    begin_at: string;
    end_at: string | null;
    grade: string;
    level: number;
    skills: Array<{
      id: number;
      name: string;
      level: number;
    }>;
    cursus_id: number;
    has_coalition: boolean;
    blackholed_at: string | null;
    created_at: string;
    updated_at: string;
    user: any;
    cursus: {
      id: number;
      created_at: string;
      name: string;
      slug: string;
      kind: string;
    };
  }>;
  projects_users: Array<{
    id: number;
    occurrence: number;
    final_mark: number | null;
    status: string;
    "validated?": boolean | null;
    current_team_id: number | null;
    project: {
      id: number;
      name: string;
      slug: string;
      parent_id: number | null;
    };
    cursus_ids: number[];
    marked_at: string | null;
    marked: boolean;
    retriable_at: string | null;
    created_at: string;
    updated_at: string;
  }>;
  languages_users: Array<{
    id: number;
    language_id: number;
    user_id: number;
    position: number;
    created_at: string;
  }>;
  achievements: Array<{
    id: number;
    name: string;
    description: string;
    tier: string;
    kind: string;
    visible: boolean;
    image: string;
    nbr_of_success: number | null;
    users_url: string;
  }>;
  titles: Array<{
    id: number;
    name: string;
  }>;
  titles_users: Array<{
    id: number;
    user_id: number;
    title_id: number;
    selected: boolean;
    created_at: string;
    updated_at: string;
  }>;
  partnerships: any[];
  patroned: Array<{
    id: number;
    user_id: number;
    godfather_id: number;
    ongoing: boolean;
    created_at: string;
    updated_at: string;
  }>;
  patroning: Array<{
    id: number;
    user_id: number;
    godfather_id: number;
    ongoing: boolean;
    created_at: string;
    updated_at: string;
  }>;
  expertises_users: any[];
  roles: any[];
  campus: Array<{
    id: number;
    name: string;
    time_zone: string;
    language: {
      id: number;
      name: string;
      identifier: string;
      created_at: string;
      updated_at: string;
    };
    users_count: number;
    vogsphere_id: number;
    country: string;
    address: string;
    zip: string;
    city: string;
    website: string;
    facebook: string;
    twitter: string;
    active: boolean;
    public: boolean;
    email_extension: string;
    default_hidden_phone: boolean;
  }>;
  campus_users: Array<{
    id: number;
    user_id: number;
    campus_id: number;
    is_primary: boolean;
    created_at: string;
    updated_at: string;
  }>;
}

export type SubscriberItem = {
  id: number;
  event_id: number;
  user_id: number;
  user: {
    id: number;
    email: string;
    login: string;
    first_name: string;
    last_name: string;
    usual_full_name: string;
    usual_first_name: string | null;
    url: string;
    phone: string;
    displayname: string;
    kind: string;
    image: {
      link: string;
      versions: {
        large: string;
        medium: string;
        small: string;
        micro: string;
      };
    };
    "staff?": boolean;
    correction_point: number;
    pool_month: string;
    pool_year: string;
    location: string | null;
    wallet: number;
    anonymize_date: string;
    data_erasure_date: string;
    created_at: string;
    updated_at: string;
    alumnized_at: string | null;
    "alumni?": boolean;
    "active?": boolean;
  };
  event: {
    id: number;
    name: string;
    description: string;
    location: string;
    kind: string;
    max_people: number;
    nbr_subscribers: number;
    begin_at: string;
    end_at: string;
    campus_ids: number[];
    cursus_ids: number[];
    created_at: string;
    updated_at: string;
    prohibition_of_cancellation: string | null;
    waitlist: {
      id: number;
      waitlistable_id: number;
      waitlistable_type: string;
      created_at: string;
      updated_at: string;
    };
  };
};

export type ClusterUser = {
    end_at: string | null;
    id: number;
    begin_at: string;
    primary: boolean;
    host: string;
    campus_id: number;
    user: {
        id: number;
        email: string;
        login: string;
        first_name: string;
        last_name: string;
        usual_full_name: string;
        usual_first_name: string | null;
        url: string;
        phone: string;
        displayname: string;
        kind: string;
        image: {
            link: string;
            versions: {
                large: string;
                medium: string;
                small: string;
                micro: string;
            };
        };
        "staff?": boolean;
        correction_point: number;
        pool_month: string;
        pool_year: string;
        location: string;
        wallet: number;
        anonymize_date: string;
        data_erasure_date: string;
        created_at: string;
        updated_at: string;
        alumnized_at: string | null;
        "alumni?": boolean;
        "active?": boolean;
    };
};

export interface ProjectSubscriber {
    level: number | null;
    registeredAt: string | null;
    userId: number;
    login: string;
    photoUrl: string | null;
    validated: boolean | null;
    status: string;
    campus: string;
    /** When 42 last changed this registration: the only clue to whether it is live. */
    updatedAt: string | null;
}

export interface Project {
    id: number;
    name: string;
    subscribers: ProjectSubscriber[];
    createdAt: string;
    updatedAt: string
}

export interface Commit {
	message: string;
	author: string;
	avatar: string;
	date: string;
	new: boolean;
	/** The commit's page on GitHub; null when the API did not give one. */
	url: string | null;
}

export interface Coalition {
	id: number;
	name: string;
	slug: string;
	image_url: string;
	cover_url: string;
	color: string;
	score: number;
	user_id: number;
}


