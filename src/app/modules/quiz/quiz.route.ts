import express from "express";
import auth from "../../middlewares/auth";
import { QuizController } from "./quiz.controller";
import { UserRole } from "../auth/auth.constants";
const router = express.Router();

// Start a quiz (Creates the QuizProgress document)
router.post("/start/:quizId", auth(UserRole.user, UserRole.admin, UserRole.moderator), QuizController.startQuiz);

// Submit answers for a specific level
router.post("/submit/:quizId/level/:levelNo", auth(UserRole.user, UserRole.admin, UserRole.moderator), QuizController.submitLevelAnswers);


// Admin Routes
router.post("/add", auth(UserRole.admin), QuizController.addQuiz);
router.get("/all", auth(UserRole.admin, UserRole.moderator), QuizController.getAllQuizzes);
router.get("/admin", auth(UserRole.admin, UserRole.moderator), QuizController.getAllQuizzesForAdmin);
router.get("/active", QuizController.getActiveQuizzes);
router.patch("/update/:id", auth(UserRole.admin, UserRole.moderator), QuizController.updateQuiz);
router.delete("/delete/:id", auth(UserRole.admin, UserRole.moderator), QuizController.deleteQuiz);

router.get(
  "/levels/:quizId",
  auth(UserRole.admin, UserRole.moderator),
  QuizController.getLevelsByQuizId
);

// Add a level to a quiz
router.post(
  "/level/add/:quizId",
  auth(UserRole.admin, UserRole.moderator),
  QuizController.addLevelInQuiz
);

// Update a level in a quiz by level number
router.patch(
  "/level/update/:quizId/:levelNo",
  auth(UserRole.admin, UserRole.moderator),
  QuizController.updateLevel
);

router.get(
  "/:quizId/level/:levelNo", 
  auth(UserRole.user, UserRole.admin, UserRole.moderator),
  QuizController.getQuizQuestionsByLevelNo
);

router.get(
  "/admin/:quizId/level/:levelNo", 
  auth(UserRole.user, UserRole.admin, UserRole.moderator),
  QuizController.getQuizQuestionsByLevelNoForAdmin
);



// User Routes
router.get("/:id", QuizController.getSingleQuizById);

export const QuizRoutes = router;