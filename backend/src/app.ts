import express from "express";

import { router as userRouter } from "./modules/users/user.routes";
import { errorHandler } from "./common/middlewares/error.middleware";
import { createPassengerRouter } from "./modules/passengers/passenger.route";
import { container } from "./container";
import { createStationRouter } from "./modules/stations/station.route";
import { createTrainRouter } from "./modules/trains/train.route";
import { createClassRouter } from "./modules/classes/class.route";
import { createCoachRouter } from "./modules/coaches/coach.route";
import { createScheduleRouter } from "./modules/schedules/schedule.route";
import { createRunRouter } from "./modules/runs/run.route";
import { createFareRouter } from "./modules/fares/fare.route";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/users", userRouter);
app.use(
  "/api/passengers",
  createPassengerRouter(container.passengerController),
);
app.use("/api/stations", createStationRouter(container.stationController));
app.use("/api/trains", createTrainRouter(container.trainController));

app.use("/api/classes", createClassRouter(container.classController));

app.use(
  "/api/trains/:number/coaches",
  createCoachRouter(container.coachController),
);

app.use(
  "/api/trains/:number/schedule",
  createScheduleRouter(container.scheduleController),
);

app.use("/api/trains/:number/runs", createRunRouter(container.runController));

app.use("/api/fares", createFareRouter(container.fareController));

app.use(errorHandler);
