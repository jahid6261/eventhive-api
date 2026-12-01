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
router.patch(  "/:id", authMiddleware.verifyToken , authMiddleware.authorizedRoles("organizer"),
  eventController.updateEvent
);


router.delete("/:id",authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.deleteEvent
);

  
 


export default router