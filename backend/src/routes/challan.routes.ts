import { Router } from "express";
import {
  getChallans,
  getChallan,
  createChallan,
  confirmChallan,
  cancelChallan,
} from "../controllers/challan.controller";
import { protect } from "../middleware/auth";

const router = Router();

router.use(protect);

router.route("/").get(getChallans).post(createChallan);
router.route("/:id").get(getChallan);
router.patch("/:id/confirm", confirmChallan);
router.patch("/:id/cancel", cancelChallan);

export default router;