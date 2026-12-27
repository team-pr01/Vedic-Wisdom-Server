/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../errors/AppError";
import SystemConfiguration from "./systemConfiguration.model";
import { TSystemService } from "./systemConfiguration.interface";

const DEFAULT_SERVICES: TSystemService[] = [
  {
    key: "books",
    label: "Vedic Books",
    description: "Browse and read Vedic books.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "audio-books",
    label: "Audio Books",
    description: "Stream audiobooks and audio tracks.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "news",
    label: "News",
    description: "Publish and distribute news articles.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "quiz",
    label: "Quiz",
    description: "Enable quizzes, rewards, and leaderboards.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "course",
    label: "Course",
    description: "Educational courses and lessons.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "video",
    label: "Video",
    description: "Video content and playback.",
    category: "Content",
    isEnabled: true,
  },
  {
    key: "ayurveda",
    label: "Ayurveda",
    description: "Ayurveda remedies and knowledge.",
    category: "Wellness",
    isEnabled: true,
  },
  {
    key: "food",
    label: "Food",
    description: "Food recipes and diet guidance.",
    category: "Wellness",
    isEnabled: true,
  },
  {
    key: "vastu",
    label: "Vastu",
    description: "Vastu shastra guidance and videos.",
    category: "Spiritual",
    isEnabled: true,
  },
  {
    key: "consultation",
    label: "Consultation",
    description: "Consultation bookings with experts.",
    category: "Services",
    isEnabled: true,
  },
  {
    key: "project",
    label: "Project",
    description: "Projects and community initiatives.",
    category: "Services",
    isEnabled: true,
  },
  {
    key: "yoga",
    label: "Yoga",
    description: "Yoga sessions and tutorials.",
    category: "Wellness",
    isEnabled: true,
  },
  {
    key: "temple",
    label: "Temple",
    description: "Temple directory and information.",
    category: "Spiritual",
    isEnabled: true,
  },
  {
    key: "jyotish",
    label: "Jyotish",
    description: "Astrology and horoscope services.",
    category: "Spiritual",
    isEnabled: true,
  },
  {
    key: "shop",
    label: "Shop",
    description: "E-commerce: products, vendors, orders.",
    category: "Commerce",
    isEnabled: true,
  },
  {
    key: "job",
    label: "Job Board",
    description: "Job postings and applications.",
    category: "Commerce",
    isEnabled: true,
  },
  {
    key: "consultants",
    label: "Consultants",
    description: "Consultant profiles and booking.",
    category: "Services",
    isEnabled: true,
  },
  {
    key: "emergency",
    label: "Emergency",
    description: "Emergency reporting and forwarding.",
    category: "Services",
    isEnabled: true,
  },
];

const getSystemConfiguration = async () => {
  let config = await SystemConfiguration.findOne();

  if (!config) {
    config = await SystemConfiguration.create({
      services: DEFAULT_SERVICES,
    });
  }

  return config;
};

const toggleServiceStatus = async (
  key: string,
  isEnabled: boolean,
) => {
  const config = await getSystemConfiguration();

  const service = config.services.find((s) => s.key === key);
  if (!service) {
    throw new AppError(httpStatus.NOT_FOUND, `Service '${key}' not found`);
  }

  service.isEnabled = isEnabled;
  await config.save();

  return config;
};

const updateSystemConfiguration = async (
  services: TSystemService[],
) => {
  const config = await getSystemConfiguration();

  config.services = services as any;
  await config.save();

  return config;
};

export const SystemConfigurationServices = {
  getSystemConfiguration,
  toggleServiceStatus,
  updateSystemConfiguration,
};