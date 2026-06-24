import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import quizRouter from "./quiz";
import scenariosRouter from "./scenarios";
import progressRouter from "./progress";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(quizRouter);
router.use(scenariosRouter);
router.use(progressRouter);

export default router;
