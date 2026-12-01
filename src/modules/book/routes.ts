import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./controllers";

const router = Router();


router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("attendee", "organizer"),
  bookingController.createBooking
);


router.get( "/", authMiddleware.verifyToken, bookingController.getUserBookings
    
);     


router.patch( "/:id/cancel",authMiddleware.verifyToken,bookingController.cancelBooking    
);
 

 





export default router;