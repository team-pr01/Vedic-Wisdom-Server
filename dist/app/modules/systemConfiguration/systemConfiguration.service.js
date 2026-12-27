"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemConfigurationServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const systemConfiguration_model_1 = __importDefault(require("./systemConfiguration.model"));
const DEFAULT_SERVICES = [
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
const getSystemConfiguration = () => __awaiter(void 0, void 0, void 0, function* () {
    let config = yield systemConfiguration_model_1.default.findOne();
    if (!config) {
        config = yield systemConfiguration_model_1.default.create({
            services: DEFAULT_SERVICES,
        });
    }
    return config;
});
const toggleServiceStatus = (key, isEnabled) => __awaiter(void 0, void 0, void 0, function* () {
    const config = yield getSystemConfiguration();
    const service = config.services.find((s) => s.key === key);
    if (!service) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, `Service '${key}' not found`);
    }
    service.isEnabled = isEnabled;
    yield config.save();
    return config;
});
const updateSystemConfiguration = (services) => __awaiter(void 0, void 0, void 0, function* () {
    const config = yield getSystemConfiguration();
    config.services = services;
    yield config.save();
    return config;
});
exports.SystemConfigurationServices = {
    getSystemConfiguration,
    toggleServiceStatus,
    updateSystemConfiguration,
};
