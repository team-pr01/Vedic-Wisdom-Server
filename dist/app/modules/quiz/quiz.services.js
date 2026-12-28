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
exports.QuizService = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const quiz_model_1 = __importDefault(require("./quiz.model"));
const quizProgress_model_1 = require("./quizProgress/quizProgress.model");
// Add Quiz (Admin)
const addQuiz = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield quiz_model_1.default.create(payload);
    return result;
});
const getAllQuizzes = (keyword_1, name_1, status_1, category_1, type_1, ...args_1) => __awaiter(void 0, [keyword_1, name_1, status_1, category_1, type_1, ...args_1], void 0, function* (keyword, name, status, category, type, skip = 0, limit = 10) {
    const query = {};
    if (keyword) {
        query.name = { $regex: keyword, $options: "i" };
    }
    if (name) {
        query.name = { $regex: name, $options: "i" };
    }
    if (status) {
        query.status = status;
    }
    if (category) {
        query.category = category;
    }
    if (type) {
        query.type = type;
    }
    return (0, infinitePaginate_1.infinitePaginate)(quiz_model_1.default, query, skip, limit, []);
});
// Get Active Quizzes (Users only)
const getActiveQuizzes = (keyword_1, name_1, type_1, category_1, ...args_1) => __awaiter(void 0, [keyword_1, name_1, type_1, category_1, ...args_1], void 0, function* (keyword, name, type, category, skip = 0, limit = 10) {
    const filter = {
        status: "active",
        //  Only return quizzes that have at least one level
        "levels.0": { $exists: true },
    };
    if (keyword)
        filter.name = { $regex: keyword, $options: "i" };
    if (name)
        filter.name = { $regex: name, $options: "i" };
    if (type)
        filter.type = type;
    if (category)
        filter.category = category;
    const result = yield (0, infinitePaginate_1.infinitePaginate)(quiz_model_1.default, filter, skip, limit, []);
    const sanitizedData = result.data.map((quiz) => {
        const quizObj = quiz.toObject ? quiz.toObject() : quiz;
        if (quizObj.levels) {
            quizObj.levels = quizObj.levels.map((level) => {
                if (level.questions) {
                    level.questions = level.questions.map((q) => {
                        delete q.correctAnswer;
                        return q;
                    });
                }
                return level;
            });
        }
        return quizObj;
    });
    return Object.assign(Object.assign({}, result), { data: sanitizedData });
});
const getAllQuizzesForAdmin = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = {};
    // Keyword search on name
    if (filters.keyword) {
        query.name = { $regex: filters.keyword, $options: "i" };
    }
    // Status filter (active | inactive | draft | etc.)
    if (filters.status) {
        query.status = filters.status;
    }
    if (filters.category) {
        query.category = filters.category;
    }
    // Type filter
    if (filters.type) {
        query.type = filters.type;
    }
    // Leaderboard published filter
    if (filters.isLeaderboardPublished !== undefined &&
        filters.isLeaderboardPublished !== "" &&
        filters.isLeaderboardPublished !== null) {
        if (filters.isLeaderboardPublished === "true" ||
            filters.isLeaderboardPublished === true) {
            query.isLeaderboardPublished = true;
        }
        else if (filters.isLeaderboardPublished === "false" ||
            filters.isLeaderboardPublished === false) {
            query.isLeaderboardPublished = false;
        }
    }
    return yield (0, infinitePaginate_1.infinitePaginate)(quiz_model_1.default, query, skip, limit, []);
});
// Get Single Quiz
const getSingleQuizById = (quizId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield quiz_model_1.default.findById(quizId);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    return result;
});
const getLevelsByQuizId = (quizId) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId).select("name type status participationDeadline isLeaderboardPublished prize levels");
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    const levels = (quiz.levels || []).map((level) => {
        var _a;
        return ({
            _id: level._id,
            no: level.no,
            name: level.name,
            duration: level.duration,
            passingScore: level.passingScore,
            totalQuestions: ((_a = level.questions) === null || _a === void 0 ? void 0 : _a.length) || 0,
        });
    });
    return {
        quizId: quiz._id,
        quizName: quiz.name,
        type: quiz.type,
        status: quiz.status,
        participationDeadline: quiz.participationDeadline,
        isLeaderboardPublished: quiz.isLeaderboardPublished,
        prize: quiz.prize,
        totalLevels: levels.length,
        levels,
    };
});
const getQuizQuestionsByLevelNo = (quizId, levelNo) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    // Find the requested level
    const level = quiz.levels.find((l) => l.no === Number(levelNo));
    if (!level) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Level not found in this quiz");
    }
    // Calculate the last level number
    // We use Math.max to find the highest level number in the levels array
    const levelNumbers = quiz.levels.map((l) => l.no);
    const lastLevelNo = Math.max(...levelNumbers);
    const sanitizedQuestions = level.questions.map((q) => ({
        _id: q._id,
        question: q.question,
        options: q.options,
    }));
    return {
        quizName: quiz.name,
        levelNo: level.no,
        levelName: level.name,
        duration: level.duration,
        passingScore: level.passingScore,
        totalQuestions: sanitizedQuestions.length,
        questions: sanitizedQuestions,
        lastLevelNo,
    };
});
const getQuizQuestionsByLevelNoForAdmin = (quizId, levelNo) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    // Find the requested level
    const level = quiz.levels.find((l) => l.no === Number(levelNo));
    if (!level) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Level not found in this quiz");
    }
    // Calculate the last level number
    // We use Math.max to find the highest level number in the levels array
    const levelNumbers = quiz.levels.map((l) => l.no);
    const lastLevelNo = Math.max(...levelNumbers);
    const sanitizedQuestions = level.questions.map((q) => ({
        _id: q._id,
        question: q.question,
        correctAnswer: q.correctAnswer,
        options: q.options,
    }));
    return {
        quizName: quiz.name,
        levelNo: level.no,
        levelName: level.name,
        duration: level.duration,
        passingScore: level.passingScore,
        totalQuestions: sanitizedQuestions.length,
        questions: sanitizedQuestions,
        lastLevelNo,
    };
});
// Update Quiz (Admin)
const updateQuiz = (quizId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield quiz_model_1.default.findByIdAndUpdate(quizId, payload, { new: true });
    return result;
});
// Delete Quiz (Admin)
const deleteQuiz = (quizId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield quiz_model_1.default.findByIdAndDelete(quizId);
    return result;
});
// 1. Start or Resume a Quiz
const startQuiz = (quizId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    console.log(quiz);
    if (!quiz)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    // Check if progress already exists
    let progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress) {
        // Create new progress
        const initialLevels = quiz.levels.map((level, index) => ({
            levelNo: level.no,
            status: index === 0 ? "unlocked" : "locked", // Unlock Level 1
            score: 0,
            correctAnswers: 0,
        }));
        progress = yield quizProgress_model_1.QuizProgress.create({
            quizId,
            userId,
            currentLevel: 1,
            levelProgress: initialLevels,
            isCompleted: false,
        });
    }
    return progress;
});
// 3. Submit Level Answers
const submitLevelAnswers = (quizId, levelNo, userId, answers, timeTaken // in seconds
) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(quizId);
    console.log(userId);
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Progress not found");
    // Find the level in Quiz and Progress
    const quizLevel = quiz.levels.find((l) => l.no === levelNo);
    const progressLevel = progress.levelProgress.find((l) => l.levelNo === levelNo);
    if (!quizLevel || !progressLevel) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Level not found");
    }
    if (progressLevel.status === "locked") {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "This level is locked.");
    }
    if (progressLevel.status === "completed") {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "You have already completed this level.");
    }
    // Calculate Score
    let correctAnswers = 0;
    answers.forEach((ans) => {
        var _a;
        const correctIndex = (_a = quizLevel.questions[ans.questionIndex]) === null || _a === void 0 ? void 0 : _a.correctAnswer;
        if (correctIndex === ans.selectedOption) {
            correctAnswers++;
        }
    });
    const isPassed = correctAnswers >= quizLevel.passingScore;
    // Update Progress Level
    progressLevel.score = correctAnswers;
    progressLevel.correctAnswers = correctAnswers;
    progressLevel.status = isPassed ? "completed" : "failed";
    progressLevel.completedAt = new Date();
    // Update Overall Progress
    progress.totalCorrectAnswers += correctAnswers;
    progress.totalScore += correctAnswers * 10; // Example: 10 points per correct answer
    progress.overallTimeTaken += timeTaken;
    if (isPassed) {
        // Unlock next level if exists
        const nextLevelNo = levelNo + 1;
        const nextLevelProgress = progress.levelProgress.find((l) => l.levelNo === nextLevelNo);
        const nextQuizLevel = quiz.levels.find((l) => l.no === nextLevelNo);
        if (nextQuizLevel && nextLevelProgress) {
            nextLevelProgress.status = "unlocked";
            progress.currentLevel = nextLevelNo;
        }
        else {
            // No next level, quiz is finished!
            progress.isCompleted = true;
        }
    }
    yield progress.save();
    return progress;
});
// ---------------- ADD LEVEL IN QUIZ ----------------
const addLevelInQuiz = (quizId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    // Validate required fields
    if (payload.no === undefined ||
        !payload.name ||
        payload.passingScore === undefined ||
        payload.duration === undefined) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Level number, name, passingScore, and duration are required");
    }
    // Prevent duplicate level number
    const existingLevel = (_a = quiz.levels) === null || _a === void 0 ? void 0 : _a.find((l) => Number(l.no) === Number(payload.no));
    if (existingLevel) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, `Level number ${payload.no} already exists in this quiz`);
    }
    // Sanitize questions
    const questions = (payload.questions || []).map((q) => {
        if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Each question must have question text and at least 2 options");
        }
        if (q.correctAnswer === undefined ||
            q.correctAnswer < 0 ||
            q.correctAnswer >= q.options.length) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid correctAnswer index for question");
        }
        return {
            question: q.question.trim(),
            options: q.options.map((o) => o.trim()),
            correctAnswer: Number(q.correctAnswer),
        };
    });
    const newLevel = {
        no: Number(payload.no),
        name: payload.name.trim(),
        passingScore: Number(payload.passingScore),
        duration: Number(payload.duration),
        questions,
    };
    quiz.levels = quiz.levels || [];
    quiz.levels.push(newLevel);
    // Sort levels by no ascending
    quiz.levels.sort((a, b) => Number(a.no) - Number(b.no));
    yield quiz.save();
    return quiz;
});
// ---------------- UPDATE LEVEL ----------------
const updateLevel = (quizId, levelNo, payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    const level = (_a = quiz.levels) === null || _a === void 0 ? void 0 : _a.find((l) => Number(l.no) === Number(levelNo));
    if (!level) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Level not found in this quiz");
    }
    // If level number is changing, ensure no duplicate
    if (payload.no !== undefined && Number(payload.no) !== Number(levelNo)) {
        const duplicate = (_b = quiz.levels) === null || _b === void 0 ? void 0 : _b.find((l) => Number(l.no) === Number(payload.no) && Number(l.no) !== Number(levelNo));
        if (duplicate) {
            throw new AppError_1.default(http_status_1.default.CONFLICT, `Level number ${payload.no} already exists`);
        }
        level.no = Number(payload.no);
    }
    if (payload.name !== undefined)
        level.name = payload.name.trim();
    if (payload.passingScore !== undefined)
        level.passingScore = Number(payload.passingScore);
    if (payload.duration !== undefined)
        level.duration = Number(payload.duration);
    if (payload.questions !== undefined) {
        const questions = payload.questions.map((q) => {
            if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
                throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Each question must have question text and at least 2 options");
            }
            if (q.correctAnswer === undefined ||
                q.correctAnswer < 0 ||
                q.correctAnswer >= q.options.length) {
                throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid correctAnswer index for question");
            }
            return {
                question: q.question.trim(),
                options: q.options.map((o) => o.trim()),
                correctAnswer: Number(q.correctAnswer),
            };
        });
        level.questions = questions;
    }
    // Re-sort after possible level number change
    quiz.levels.sort((a, b) => Number(a.no) - Number(b.no));
    yield quiz.save();
    return quiz;
});
exports.QuizService = {
    addQuiz,
    getAllQuizzes,
    getAllQuizzesForAdmin,
    getActiveQuizzes,
    getSingleQuizById,
    getLevelsByQuizId,
    getQuizQuestionsByLevelNo,
    getQuizQuestionsByLevelNoForAdmin,
    updateQuiz,
    deleteQuiz,
    startQuiz,
    submitLevelAnswers,
    addLevelInQuiz,
    updateLevel,
};
