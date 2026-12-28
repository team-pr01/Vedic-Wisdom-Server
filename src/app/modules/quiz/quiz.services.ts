/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../errors/AppError";
import { infinitePaginate } from "../../utils/infinitePaginate";
import { TQuiz } from "./quiz.interface";
import Quiz from "./quiz.model";
import { QuizProgress } from "./quizProgress/quizProgress.model";

// Add Quiz (Admin)
const addQuiz = async (payload: TQuiz) => {
  const result = await Quiz.create(payload);
  return result;
};

const getAllQuizzes = async (
  keyword?: string,
  name?: string,
  status?: string,
  category?: string,
  type?: string,
  skip = 0,
  limit = 10
) => {
  const query: any = {};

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

  return infinitePaginate(Quiz, query, skip, limit, []);
};

// Get Active Quizzes (Users only)
const getActiveQuizzes = async (
  keyword?: string,
  name?: string,
  type?: string,
  category?: string,
  skip = 0,
  limit = 10
) => {
  const filter: any = {
    status: "active",
    //  Only return quizzes that have at least one level
    "levels.0": { $exists: true },
  };

  if (keyword) filter.name = { $regex: keyword, $options: "i" };
  if (name) filter.name = { $regex: name, $options: "i" };
  if (type) filter.type = type;
  if (category) filter.category = category;

  const result = await infinitePaginate(Quiz, filter, skip, limit, []);

  const sanitizedData = result.data.map((quiz: any) => {
    const quizObj = quiz.toObject ? quiz.toObject() : quiz;

    if (quizObj.levels) {
      quizObj.levels = quizObj.levels.map((level: any) => {
        if (level.questions) {
          level.questions = level.questions.map((q: any) => {
            delete q.correctAnswer;
            return q;
          });
        }
        return level;
      });
    }
    return quizObj;
  });

  return {
    ...result,
    data: sanitizedData,
  };
};

const getAllQuizzesForAdmin = async (
  filters: {
    keyword?: string;
    status?: string;
    category?: string;
    type?: string;
    isLeaderboardPublished?: string | boolean;
  } = {},
  skip = 0,
  limit = 10
) => {
  const query: any = {};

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
  if (
    filters.isLeaderboardPublished !== undefined &&
    filters.isLeaderboardPublished !== "" &&
    filters.isLeaderboardPublished !== null
  ) {
    if (
      filters.isLeaderboardPublished === "true" ||
      filters.isLeaderboardPublished === true
    ) {
      query.isLeaderboardPublished = true;
    } else if (
      filters.isLeaderboardPublished === "false" ||
      filters.isLeaderboardPublished === false
    ) {
      query.isLeaderboardPublished = false;
    }
  }

  return await infinitePaginate(Quiz, query, skip, limit, []);
};

// Get Single Quiz
const getSingleQuizById = async (quizId: string) => {
  const result = await Quiz.findById(quizId);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }
  return result;
};

const getLevelsByQuizId = async (quizId: string) => {
  const quiz = await Quiz.findById(quizId).select(
    "name type status participationDeadline isLeaderboardPublished prize levels"
  );

  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  const levels = (quiz.levels || []).map((level: any) => ({
    _id: level._id,
    no: level.no,
    name: level.name,
    duration: level.duration,
    passingScore: level.passingScore,
    totalQuestions: level.questions?.length || 0,
  }));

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
};

const getQuizQuestionsByLevelNo = async (quizId: string, levelNo: number) => {
  const quiz = await Quiz.findById(quizId);
  
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  // Find the requested level
  const level = quiz.levels.find((l) => l.no === Number(levelNo));
  
  if (!level) {
    throw new AppError(httpStatus.NOT_FOUND, "Level not found in this quiz");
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
};

const getQuizQuestionsByLevelNoForAdmin  = async (quizId: string, levelNo: number) => {
  const quiz = await Quiz.findById(quizId);
  
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  // Find the requested level
  const level = quiz.levels.find((l) => l.no === Number(levelNo));
  
  if (!level) {
    throw new AppError(httpStatus.NOT_FOUND, "Level not found in this quiz");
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
};

// Update Quiz (Admin)
const updateQuiz = async (quizId: string, payload: Partial<TQuiz>) => {
  const result = await Quiz.findByIdAndUpdate(quizId, payload, { new: true });
  return result;
};

// Delete Quiz (Admin)
const deleteQuiz = async (quizId: string) => {
  const result = await Quiz.findByIdAndDelete(quizId);
  return result;
};

// 1. Start or Resume a Quiz
const startQuiz = async (quizId: string, userId: string) => {
  
  const quiz = await Quiz.findById(quizId);
  console.log(quiz);
  if (!quiz) throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");

  // Check if progress already exists
  let progress = await QuizProgress.findOne({ quizId, userId });

  if (!progress) {
    // Create new progress
    const initialLevels = quiz.levels.map((level, index) => ({
      levelNo: level.no,
      status: index === 0 ? "unlocked" : "locked", // Unlock Level 1
      score: 0,
      correctAnswers: 0,
    }));

    progress = await QuizProgress.create({
      quizId,
      userId,
      currentLevel: 1,
      levelProgress: initialLevels,
      isCompleted: false,
    });
  }

  return progress;
};

// 3. Submit Level Answers
const submitLevelAnswers = async (
    quizId: string,
    levelNo: number,
    userId: string,
    answers: { questionIndex: number; selectedOption: number }[],
    timeTaken: number // in seconds
) => {
  console.log(quizId);
  console.log(userId);
    const quiz = await Quiz.findById(quizId);
    if (!quiz) throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");

    const progress = await QuizProgress.findOne({ quizId, userId });
    if (!progress) throw new AppError(httpStatus.NOT_FOUND, "Progress not found");

    // Find the level in Quiz and Progress
    const quizLevel = quiz.levels.find((l) => l.no === levelNo);
    const progressLevel = progress.levelProgress.find((l) => l.levelNo === levelNo);

    if (!quizLevel || !progressLevel) {
        throw new AppError(httpStatus.NOT_FOUND, "Level not found");
    }

    if (progressLevel.status === "locked") {
        throw new AppError(httpStatus.FORBIDDEN, "This level is locked.");
    }

    if (progressLevel.status === "completed") {
        throw new AppError(httpStatus.BAD_REQUEST, "You have already completed this level.");
    }

    // Calculate Score
    let correctAnswers = 0;
    answers.forEach((ans) => {
        const correctIndex = quizLevel.questions[ans.questionIndex]?.correctAnswer;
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
        } else {
            // No next level, quiz is finished!
            progress.isCompleted = true;
        }
    }

    await progress.save();
    return progress;
};

// ---------------- ADD LEVEL IN QUIZ ----------------
const addLevelInQuiz = async (quizId: string, payload: any) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  // Validate required fields
  if (
    payload.no === undefined ||
    !payload.name ||
    payload.passingScore === undefined ||
    payload.duration === undefined
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Level number, name, passingScore, and duration are required"
    );
  }

  // Prevent duplicate level number
  const existingLevel = quiz.levels?.find(
    (l: any) => Number(l.no) === Number(payload.no)
  );
  if (existingLevel) {
    throw new AppError(
      httpStatus.CONFLICT,
      `Level number ${payload.no} already exists in this quiz`
    );
  }

  // Sanitize questions
  const questions = (payload.questions || []).map((q: any) => {
    if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Each question must have question text and at least 2 options"
      );
    }
    if (
      q.correctAnswer === undefined ||
      q.correctAnswer < 0 ||
      q.correctAnswer >= q.options.length
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid correctAnswer index for question"
      );
    }
    return {
      question: q.question.trim(),
      options: q.options.map((o: string) => o.trim()),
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
  quiz.levels.push(newLevel as any);

  // Sort levels by no ascending
  quiz.levels.sort((a: any, b: any) => Number(a.no) - Number(b.no));

  await quiz.save();

  return quiz;
};

// ---------------- UPDATE LEVEL ----------------
const updateLevel = async (quizId: string, levelNo: number, payload: any) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  const level = quiz.levels?.find((l: any) => Number(l.no) === Number(levelNo));
  if (!level) {
    throw new AppError(httpStatus.NOT_FOUND, "Level not found in this quiz");
  }

  // If level number is changing, ensure no duplicate
  if (payload.no !== undefined && Number(payload.no) !== Number(levelNo)) {
    const duplicate = quiz.levels?.find(
      (l: any) =>
        Number(l.no) === Number(payload.no) && Number(l.no) !== Number(levelNo)
    );
    if (duplicate) {
      throw new AppError(
        httpStatus.CONFLICT,
        `Level number ${payload.no} already exists`
      );
    }
    level.no = Number(payload.no);
  }

  if (payload.name !== undefined) level.name = payload.name.trim();
  if (payload.passingScore !== undefined)
    level.passingScore = Number(payload.passingScore);
  if (payload.duration !== undefined)
    level.duration = Number(payload.duration);

  if (payload.questions !== undefined) {
    const questions = payload.questions.map((q: any) => {
      if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Each question must have question text and at least 2 options"
        );
      }
      if (
        q.correctAnswer === undefined ||
        q.correctAnswer < 0 ||
        q.correctAnswer >= q.options.length
      ) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "Invalid correctAnswer index for question"
        );
      }
      return {
        question: q.question.trim(),
        options: q.options.map((o: string) => o.trim()),
        correctAnswer: Number(q.correctAnswer),
      };
    });
    level.questions = questions as any;
  }

  // Re-sort after possible level number change
  quiz.levels.sort((a: any, b: any) => Number(a.no) - Number(b.no));

  await quiz.save();

  return quiz;
};

export const QuizService = {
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
