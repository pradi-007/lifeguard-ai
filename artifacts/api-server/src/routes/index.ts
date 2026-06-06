import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import contactsRouter from "./contacts";
import emergencyRouter from "./emergency";
import servicesRouter from "./services";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/contacts", contactsRouter);
router.use("/emergency", emergencyRouter);
router.use("/services", servicesRouter);
router.use("/admin", adminRouter);

export default router;
