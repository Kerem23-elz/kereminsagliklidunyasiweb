import { Router, type IRouter } from "express";
import healthRouter from "./health";
import instagramFeedRouter from "./instagram-feed";
import healthAssistantRouter from "./health-assistant";

const router: IRouter = Router();

router.use(healthRouter);
router.use(instagramFeedRouter);
router.use(healthAssistantRouter);

export default router;
