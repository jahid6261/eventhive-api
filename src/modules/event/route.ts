import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { eventController } from "./controllers";


const router= Router();

router.post("/",authMiddleware.verifyToken,
    authMiddleware.authorizedRoles("organizer"),
    eventController.createEvent
);


router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

export default router