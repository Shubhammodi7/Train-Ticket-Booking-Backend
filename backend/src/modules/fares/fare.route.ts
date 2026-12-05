import { Router } from "express";
import { FareController } from "./fare.controller";
import { tempAuth } from "../../common/middlewares/temp-auth.middleware";
import { requireAdmin } from "../../common/middlewares/temp-admin.middleware";
import { asyncHandler } from "../../common/utils/async-handler";

export function createFareRouter(c: FareController): Router {
  const router = Router();

  router.get("/", asyncHandler(c.list));
  router.get("/quote", asyncHandler(c.quote));
  router.get("/:code", asyncHandler(c.getOne));
  router.put("/:code", tempAuth, requireAdmin, asyncHandler(c.set));

  return router;
}
