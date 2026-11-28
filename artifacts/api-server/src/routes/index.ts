import { Router, type IRouter } from "express";
import healthRouter from "./health";
import instagramFeedRouter from "./instagram-feed";

const router: IRouter = Router();

router.use(healthRouter);
router.use(instagramFeedRouter);

export default router;
