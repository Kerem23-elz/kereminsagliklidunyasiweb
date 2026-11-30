import { Router, type IRouter } from "express";
import healthRouter from "./health";
import instagramFeedRouter from "./instagram-feed";
import chatLogRouter from "./chat-log";
import authRouter from "./auth";
import userRouter from "./user";
import contactRouter from "./contact";
import adminRouter from "./admin";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(instagramFeedRouter);
router.use(chatLogRouter);
router.use(authRouter);
router.use(userRouter);
router.use(contactRouter);
router.use(adminRouter);
router.use(aiRouter);

export default router;
