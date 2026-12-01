import { Router } from "express";
import { RunController } from "./run.controller";
import { tempAuth } from "../../common/middlewares/temp-auth.middleware";
import { requireAdmin } from "../../common/middlewares/temp-admin.middleware";
import { asyncHandler } from "../../common/utils/async-handler";

export function createRunRouter(c: RunController): Router {
  const router = Router({ mergeParams: true });

  router.get("/", asyncHandler(c.list));
  router.get("/:date", asyncHandler(c.getOne));

  router.post("/generate", tempAuth, requireAdmin, asyncHandler(c.generate));
  router.patch(
    "/:date/status",
    tempAuth,
    requireAdmin,
    asyncHandler(c.updateStatus),
  );

  return router;
}
